from django.db.models import Count, Q, Sum

from storefront.models import Cart, CartItem, Favorite, Order, Product


def admin_dashboard(request):
    if request.path != "/admin/" or not request.user.is_authenticated:
        return {}

    product_counts = Product.objects.aggregate(
        total=Count("id"),
        active=Count("id", filter=Q(active=True)),
    )
    cart_item_count = CartItem.objects.aggregate(total=Sum("quantity"))["total"] or 0

    return {
        "storefront_dashboard": {
            "product_count": product_counts["total"],
            "active_product_count": product_counts["active"],
            "cart_count": Cart.objects.count(),
            "cart_item_count": cart_item_count,
            "favorite_count": Favorite.objects.count(),
            "order_count": Order.objects.count(),
        }
    }
