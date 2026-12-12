import json
import re
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import models, transaction
from django.http import FileResponse, Http404, JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_http_methods

from storefront.models import (
    Cart,
    CartItem,
    Category,
    Favorite,
    Order,
    OrderItem,
    Product,
)


TAX_RATE = Decimal("0.0825")
MAX_ITEM_QUANTITY = 99


def error(message, status=400):
    return JsonResponse({"error": message}, status=status)


def read_json(request):
    try:
        payload = json.loads(request.body or b"{}")
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None
    return payload if isinstance(payload, dict) else None


def json_object(request):
    payload = read_json(request)
    if payload is None:
        return None, error("Request body must be a JSON object.")
    return payload, None


def validate_order_customer(payload):
    limits = {
        "first_name": 80,
        "last_name": 80,
        "email": 254,
        "phone_number": 30,
    }
    customer = {}
    for field, maximum in limits.items():
        value = payload.get(field)
        if not isinstance(value, str) or not value.strip() or len(value.strip()) > maximum:
            return None, error(f"{field} is required and must be at most {maximum} characters.")
        customer[field] = value.strip()

    try:
        validate_email(customer["email"])
    except ValidationError:
        return None, error("email must be a valid email address.")
    phone = customer["phone_number"]
    if re.fullmatch(r"\+?[0-9 ().-]+", phone) is None:
        return None, error("phone_number must contain only digits and common phone-number punctuation.")
    digit_count = len(re.sub(r"\D", "", phone))
    if not 7 <= digit_count <= 15:
        return None, error("phone_number must contain between 7 and 15 digits.")
    return customer, None


def serialize_product(product):
    return {
        "id": product.id,
        "name": product.name,
        "price": str(product.price),
        "old": str(product.old_price),
        "category": product.category.name,
        "image": product.display_image_url,
        "badge": product.badge,
        "rating": str(product.rating),
        "reviews": f"{product.review_count:,}",
        "description": product.description,
    }


def ensure_session_key(request):
    if request.session.session_key is None:
        request.session.create()
    return request.session.session_key


def get_cart(request, create=False):
    session_key = request.session.session_key
    if session_key is None:
        if not create:
            return None
        session_key = ensure_session_key(request)
    if create:
        cart, _ = Cart.objects.get_or_create(session_key=session_key)
        return cart
    return Cart.objects.filter(session_key=session_key).first()


def serialize_cart(cart):
    if cart is None:
        return {
            "items": [],
            "count": 0,
            "subtotal": "0.00",
        }
    items = list(
        CartItem.objects.filter(cart=cart, product__active=True)
        .select_related("product")
        .order_by("product_id")
    )
    subtotal = sum(
        (item.product.price * item.quantity for item in items), Decimal("0.00")
    )
    return {
        "items": [
            {
                "product": serialize_product(item.product),
                "quantity": item.quantity,
                "line_total": str(item.product.price * item.quantity),
            }
            for item in items
        ],
        "count": sum(item.quantity for item in items),
        "subtotal": str(subtotal),
    }


def touch_cart(cart):
    cart.save(update_fields=["updated_at"])


@require_http_methods(["GET"])
def health(request):
    return JsonResponse({"status": "ok"})


@require_http_methods(["GET"])
def frontend_app(request):
    index_path = Path(settings.BASE_DIR) / "static" / "frontend" / "index.html"
    if not index_path.is_file():
        raise Http404("The production frontend build is not present.")
    return FileResponse(index_path.open("rb"), content_type="text/html")


@ensure_csrf_cookie
@require_http_methods(["GET"])
def csrf_token(request):
    return JsonResponse({"csrfToken": get_token(request)})


@require_http_methods(["GET"])
def categories(request):
    results = [
        {
            "id": category.id,
            "name": category.name,
            "slug": category.slug,
            "image": category.display_image_url,
            "product_count": category.products.filter(active=True).count(),
        }
        for category in Category.objects.filter(active=True).prefetch_related("products")
    ]
    return JsonResponse({"results": results})


@require_http_methods(["GET"])
def products(request):
    queryset = Product.objects.filter(active=True)
    search = request.GET.get("q", "").strip()
    category = request.GET.get("category", "").strip()
    ordering = request.GET.get("ordering", "featured")

    if search:
        queryset = queryset.filter(name__icontains=search)
    if category:
        queryset = queryset.filter(category__active=True).filter(
            models.Q(category__name__iexact=category)
            | models.Q(category__slug__iexact=category)
        )

    if ordering == "price_asc":
        queryset = queryset.order_by("price", "id")
    elif ordering == "price_desc":
        queryset = queryset.order_by("-price", "id")
    elif ordering != "featured":
        return error("ordering must be featured, price_asc, or price_desc.")

    return JsonResponse({"results": [serialize_product(p) for p in queryset]})


@require_http_methods(["GET"])
def product_detail(request, product_id):
    product = Product.objects.filter(active=True, id=product_id).first()
    if product is None:
        return error("Product not found.", status=404)
    return JsonResponse(serialize_product(product))


@require_http_methods(["GET", "DELETE"])
def cart(request):
    current_cart = get_cart(request)
    if request.method == "DELETE":
        if current_cart:
            current_cart.items.all().delete()
            touch_cart(current_cart)
        return JsonResponse(serialize_cart(current_cart))
    return JsonResponse(serialize_cart(current_cart))


@require_http_methods(["POST"])
@transaction.atomic
def add_cart_item(request):
    payload, invalid = json_object(request)
    if invalid:
        return invalid

    product_id = payload.get("product_id")
    quantity = payload.get("quantity", 1)
    if not isinstance(product_id, int) or isinstance(product_id, bool):
        return error("product_id must be an integer.")
    if not isinstance(quantity, int) or isinstance(quantity, bool) or not 1 <= quantity <= MAX_ITEM_QUANTITY:
        return error(f"quantity must be an integer from 1 to {MAX_ITEM_QUANTITY}.")

    product = Product.objects.filter(active=True, id=product_id).first()
    if product is None:
        return error("Product not found.", status=404)

    current_cart = get_cart(request, create=True)
    item, created = CartItem.objects.get_or_create(
        cart=current_cart, product=product, defaults={"quantity": quantity}
    )
    if not created:
        if item.quantity + quantity > MAX_ITEM_QUANTITY:
            return error(f"Cart quantity cannot exceed {MAX_ITEM_QUANTITY}.")
        item.quantity += quantity
        item.save(update_fields=["quantity"])
    touch_cart(current_cart)
    return JsonResponse(serialize_cart(current_cart), status=201)


@require_http_methods(["PATCH", "DELETE"])
def cart_item(request, product_id):
    current_cart = get_cart(request)
    item = (
        CartItem.objects.filter(cart=current_cart, product_id=product_id).first()
        if current_cart
        else None
    )
    if request.method == "DELETE":
        if item:
            item.delete()
            touch_cart(current_cart)
        return JsonResponse(serialize_cart(current_cart))

    payload, invalid = json_object(request)
    if invalid:
        return invalid
    quantity = payload.get("quantity")
    if not isinstance(quantity, int) or isinstance(quantity, bool) or not 0 <= quantity <= MAX_ITEM_QUANTITY:
        return error(f"quantity must be an integer from 0 to {MAX_ITEM_QUANTITY}.")
    if item is None:
        return error("Cart item not found.", status=404)
    if quantity == 0:
        item.delete()
    else:
        item.quantity = quantity
        item.save(update_fields=["quantity"])
    touch_cart(current_cart)
    return JsonResponse(serialize_cart(current_cart))


@require_http_methods(["GET", "POST"])
def favorites(request):
    session_key = request.session.session_key
    if request.method == "GET":
        if session_key is None:
            return JsonResponse({"results": []})
        saved = Product.objects.filter(
            active=True, favorite__session_key=session_key
        ).order_by("id")
        return JsonResponse({"results": [serialize_product(p) for p in saved]})

    payload, invalid = json_object(request)
    if invalid:
        return invalid
    product_id = payload.get("product_id")
    if not isinstance(product_id, int) or isinstance(product_id, bool):
        return error("product_id must be an integer.")
    product = Product.objects.filter(active=True, id=product_id).first()
    if product is None:
        return error("Product not found.", status=404)
    session_key = ensure_session_key(request)
    Favorite.objects.get_or_create(session_key=session_key, product=product)
    return JsonResponse({"results": [
        serialize_product(p)
        for p in Product.objects.filter(active=True, favorite__session_key=session_key).order_by("id")
    ]}, status=201)


@require_http_methods(["DELETE"])
def favorite(request, product_id):
    session_key = request.session.session_key
    if session_key is None:
        return JsonResponse({"results": []})
    Favorite.objects.filter(session_key=session_key, product_id=product_id).delete()
    return JsonResponse({"results": [
        serialize_product(p)
        for p in Product.objects.filter(active=True, favorite__session_key=session_key).order_by("id")
    ]})


@require_http_methods(["GET", "PUT"])
def delivery_preference(request):
    if request.method == "GET":
        return JsonResponse(request.session.get(
            "delivery_preference", {"method": "Shipping", "zip": "95829"}
        ))

    payload, invalid = json_object(request)
    if invalid:
        return invalid
    method = payload.get("method")
    zip_code = payload.get("zip")
    if method not in {"Shipping", "Pickup", "Delivery"}:
        return error("method must be Shipping, Pickup, or Delivery.")
    if not isinstance(zip_code, str) or re.fullmatch(r"\d{5}", zip_code) is None:
        return error("zip must contain exactly five digits.")
    request.session["delivery_preference"] = {"method": method, "zip": zip_code}
    return JsonResponse(request.session["delivery_preference"])


@require_http_methods(["POST"])
@transaction.atomic
def checkout(request):
    payload, invalid = json_object(request)
    if invalid:
        return invalid
    if payload.get("acknowledged") is not True:
        return error("Confirm the demo order details before continuing.")
    customer, invalid = validate_order_customer(payload)
    if invalid:
        return invalid
    current_cart = get_cart(request)
    if current_cart is None:
        return error("Your cart is empty.")
    cart_items = list(
        CartItem.objects.filter(cart=current_cart, product__active=True)
        .select_related("product")
        .order_by("product_id")
    )
    count = sum(item.quantity for item in cart_items)
    if count == 0:
        return error("Your cart is empty.")

    subtotal = sum(
        (item.product.price * item.quantity for item in cart_items), Decimal("0.00")
    )
    shipping = Decimal("0.00")
    tax = (subtotal * TAX_RATE).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    total = subtotal + shipping + tax

    order = Order.objects.create(
        shipping_speed="",
        street="",
        city="",
        state="",
        zip_code="",
        subtotal=subtotal,
        shipping=shipping,
        tax=tax,
        total=total,
        **customer,
    )
    OrderItem.objects.bulk_create(
        [
            OrderItem(
                order=order,
                product=item.product,
                product_name=item.product.name,
                product_image=item.product.display_image_url,
                unit_price=item.product.price,
                quantity=item.quantity,
                line_total=item.product.price * item.quantity,
            )
            for item in cart_items
        ]
    )
    current_cart.items.all().delete()
    touch_cart(current_cart)
    return JsonResponse({
        "demo": True,
        "order_placed": True,
        "order_recorded": True,
        "order_id": order.pk,
        "order_number": order.order_number,
        "status": order.status,
        "payment_status": order.payment_status,
        "charged": False,
        "count": count,
        "subtotal": str(subtotal),
        "tax": str(tax),
        "total": str(total),
        "message": "Demo order recorded. No payment was taken.",
    }, status=201)
