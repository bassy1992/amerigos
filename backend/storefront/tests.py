import json
from io import BytesIO
from decimal import Decimal
from tempfile import TemporaryDirectory
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.files.storage import FileSystemStorage
from django.test import Client, TestCase, override_settings
from django.urls import reverse
from PIL import Image

from storefront.models import CartItem, Category, Order, OrderItem, Product


def local_image_storage(field, location):
    return patch.object(field, "storage", FileSystemStorage(location=location))


class StorefrontApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.category, _ = Category.objects.get_or_create(
            name="Home",
            defaults={"slug": "home"},
        )
        cls.product = Product.objects.create(
            name="Sample lamp",
            price=Decimal("16.88"),
            old_price=Decimal("24.88"),
            category=cls.category,
            image="https://example.com/lamp.jpg",
            badge="Price drop",
            rating=Decimal("4.6"),
            review_count=956,
            description="A demo lamp.",
        )
        cls.cheaper_product = Product.objects.create(
            name="Sample vase",
            price=Decimal("9.99"),
            old_price=Decimal("14.99"),
            category=cls.category,
            image="https://example.com/vase.jpg",
            badge="Special buy",
            rating=Decimal("4.2"),
            review_count=20,
            description="A demo vase.",
        )

    def post_json(self, url, payload):
        return self.client.post(
            url, data=json.dumps(payload), content_type="application/json"
        )

    def checkout_payload(self, **overrides):
        payload = {
            "acknowledged": True,
            "first_name": "Alex",
            "last_name": "Shopper",
            "email": "alex@example.com",
            "phone_number": "+1 202 555 0143",
        }
        payload.update(overrides)
        return payload

    def test_product_list_supports_search_category_and_price_ordering(self):
        response = self.client.get("/api/products/?q=Sample&category=home&ordering=price_asc")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [item["id"] for item in response.json()["results"]],
            [self.cheaper_product.id, self.product.id],
        )
        self.assertEqual(response.json()["results"][0]["price"], "9.99")

    def test_category_list_returns_active_database_categories(self):
        Category.objects.create(name="Kitchen Finds", slug="kitchen-finds", position=1)
        Category.objects.create(
            name="Hidden department",
            slug="hidden-department",
            active=False,
        )

        response = self.client.get("/api/categories/")

        self.assertEqual(response.status_code, 200)
        names = [item["name"] for item in response.json()["results"]]
        self.assertIn("Kitchen Finds", names)
        self.assertNotIn("Hidden department", names)
        self.assertEqual(
            names,
            list(
                Category.objects.filter(active=True)
                .values_list("name", flat=True)
            ),
        )

    def test_initial_migration_seeds_frontend_catalog(self):
        response = self.client.get("/api/products/")

        self.assertEqual(response.status_code, 200)
        seeded_products = [
            item for item in response.json()["results"] if item["id"] in range(1, 7)
        ]
        self.assertEqual(len(seeded_products), 6)
        self.assertEqual(seeded_products[0]["name"], "Beautiful 6 qt. Touchscreen Air Fryer, Sage Green by Drew Barrymore")

    def test_admin_requires_authentication_and_lists_catalog_for_staff(self):
        response = self.client.get("/admin/")
        self.assertEqual(response.status_code, 302)
        self.assertIn("/admin/login/", response.url)
        login_page = self.client.get(response.url)
        self.assertContains(login_page, "Amerigoshops Admin")
        self.assertContains(login_page, "/static/jazzmin/css/main.css")

        admin_user = get_user_model().objects.create_superuser(
            username="store-admin",
            email="store-admin@example.com",
            password="test-password-for-admin",
        )
        self.client.force_login(admin_user)
        dashboard = self.client.get("/admin/")
        self.assertEqual(dashboard.status_code, 200)
        self.assertContains(dashboard, "Storefront overview")
        self.assertEqual(
            dashboard.context["storefront_dashboard"]["product_count"],
            Product.objects.count(),
        )
        self.assertEqual(
            dashboard.context["storefront_dashboard"]["order_count"],
            Order.objects.count(),
        )

        response = self.client.get("/admin/storefront/product/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, self.product.name)
        self.assertContains(response, "Amerigoshops")

    def test_admin_uploaded_product_image_is_returned_by_catalog_api(self):
        admin_user = get_user_model().objects.create_superuser(
            username="image-admin",
            email="image-admin@example.com",
            password="test-password-for-image-admin",
        )
        self.client.force_login(admin_user)

        image_buffer = BytesIO()
        Image.new("RGB", (2, 2), color="blue").save(image_buffer, format="PNG")
        image_upload = SimpleUploadedFile(
            "uploaded-product.png",
            image_buffer.getvalue(),
            content_type="image/png",
        )

        with TemporaryDirectory() as media_root, override_settings(
            MEDIA_ROOT=media_root,
            MEDIA_URL="/media/",
            DO_SPACES_ENABLED=True,
        ), local_image_storage(
            Product._meta.get_field("image_upload"),
            media_root,
        ):
            response = self.client.post(
                reverse("admin:storefront_product_add"),
                {
                    "name": "Uploaded product",
                    "price": "19.99",
                    "old_price": "25.00",
                    "category": self.category.id,
                    "image": "",
                    "image_upload": image_upload,
                    "badge": "New",
                    "rating": "4.5",
                    "review_count": "10",
                    "description": "Added through Django admin.",
                    "active": "on",
                },
            )
            self.assertEqual(
                response.status_code,
                302,
                (
                    response.context["adminform"].form.errors.as_json()
                    if response.context
                    else ""
                ),
            )

            product = Product.objects.get(name="Uploaded product")
            api_response = self.client.get("/api/products/")
            uploaded_product = next(
                item
                for item in api_response.json()["results"]
                if item["id"] == product.id
            )

            self.assertEqual(uploaded_product["image"], product.image_upload.url)
            self.assertTrue(uploaded_product["image"].startswith("/media/products/"))

    def test_admin_uploaded_department_image_is_returned_by_categories_api(self):
        admin_user = get_user_model().objects.create_superuser(
            username="department-image-admin",
            email="department-image-admin@example.com",
            password="test-password-for-department-image-admin",
        )
        self.client.force_login(admin_user)

        image_buffer = BytesIO()
        Image.new("RGB", (2, 2), color="green").save(image_buffer, format="PNG")
        image_upload = SimpleUploadedFile(
            "uploaded-department.png",
            image_buffer.getvalue(),
            content_type="image/png",
        )

        with TemporaryDirectory() as media_root, override_settings(
            MEDIA_ROOT=media_root,
            MEDIA_URL="/media/",
            DO_SPACES_ENABLED=True,
        ), local_image_storage(
            Category._meta.get_field("image_upload"),
            media_root,
        ):
            response = self.client.post(
                reverse("admin:storefront_category_add"),
                {
                    "name": "Office",
                    "slug": "office",
                    "image": "",
                    "image_upload": image_upload,
                    "active": "on",
                    "position": 0,
                    "products-TOTAL_FORMS": "0",
                    "products-INITIAL_FORMS": "0",
                    "products-MIN_NUM_FORMS": "0",
                    "products-MAX_NUM_FORMS": "1000",
                },
            )
            self.assertEqual(
                response.status_code,
                302,
                (
                    response.context["adminform"].form.errors.as_json()
                    if response.context
                    else ""
                ),
            )

            department_model = Category.objects.get(slug="office")
            api_response = self.client.get("/api/categories/")
            department = next(
                item
                for item in api_response.json()["results"]
                if item["id"] == department_model.id
            )

            self.assertEqual(department["image"], department_model.image_upload.url)
            self.assertTrue(department["image"].startswith("/media/categories/"))

    def test_invalid_ordering_returns_a_client_error(self):
        response = self.client.get("/api/products/?ordering=random")

        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json())

    def test_browser_mutations_require_a_csrf_token(self):
        client = Client(enforce_csrf_checks=True)
        denied = client.post(
            "/api/cart/items/",
            data=json.dumps({"product_id": self.product.id, "quantity": 1}),
            content_type="application/json",
        )
        self.assertEqual(denied.status_code, 403)

        token = client.get("/api/csrf/").json()["csrfToken"]
        allowed = client.post(
            "/api/cart/items/",
            data=json.dumps({"product_id": self.product.id, "quantity": 1}),
            content_type="application/json",
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(allowed.status_code, 201)

    def test_cart_is_session_scoped_and_rejects_bad_quantities(self):
        response = self.post_json(
            "/api/cart/items/", {"product_id": self.product.id, "quantity": 2}
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["count"], 2)

        invalid = self.post_json(
            "/api/cart/items/", {"product_id": self.product.id, "quantity": 0}
        )
        self.assertEqual(invalid.status_code, 400)
        self.assertEqual(self.client.get("/api/cart/").json()["count"], 2)

        another_session = self.client_class()
        self.assertEqual(another_session.get("/api/cart/").json()["count"], 0)

    def test_cart_item_can_be_removed_by_setting_quantity_to_zero(self):
        self.post_json("/api/cart/items/", {"product_id": self.product.id, "quantity": 1})

        response = self.client.patch(
            f"/api/cart/items/{self.product.id}/",
            data=json.dumps({"quantity": 0}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["count"], 0)
        self.assertFalse(CartItem.objects.exists())

    def test_favorites_are_idempotent_and_session_scoped(self):
        self.post_json("/api/favorites/", {"product_id": self.product.id})
        response = self.post_json("/api/favorites/", {"product_id": self.product.id})

        self.assertEqual(response.status_code, 201)
        self.assertEqual(len(response.json()["results"]), 1)
        self.assertEqual(self.client_class().get("/api/favorites/").json()["results"], [])

    def test_delivery_preference_is_validated_and_saved_to_session(self):
        response = self.client.put(
            "/api/delivery-preference/",
            data=json.dumps({"method": "Pickup", "zip": "90210"}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"method": "Pickup", "zip": "90210"})
        invalid = self.client.put(
            "/api/delivery-preference/",
            data=json.dumps({"method": "Drone", "zip": "bad"}),
            content_type="application/json",
        )
        self.assertEqual(invalid.status_code, 400)

    def test_checkout_records_order_snapshot_and_clears_the_cart(self):
        self.post_json("/api/cart/items/", {"product_id": self.product.id, "quantity": 1})

        response = self.post_json(
            "/api/checkout/", self.checkout_payload()
        )

        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.json()["order_placed"])
        self.assertTrue(response.json()["order_recorded"])
        self.assertEqual(response.json()["order_number"], "AS-000001")
        self.assertEqual(response.json()["status"], Order.Status.RECEIVED)
        self.assertEqual(response.json()["payment_status"], "not_processed")
        self.assertFalse(response.json()["charged"])
        self.assertEqual(response.json()["total"], "18.27")
        order = Order.objects.get(pk=response.json()["order_id"])
        self.assertEqual(order.customer_name, "Alex Shopper")
        self.assertEqual(order.phone_number, "+1 202 555 0143")
        self.assertEqual(order.street, "")
        self.assertEqual(order.zip_code, "")
        self.assertEqual(order.shipping_speed, "")
        self.assertEqual(order.shipping, Decimal("0.00"))
        self.assertEqual(order.items.count(), 1)
        order_item = order.items.get()
        self.assertEqual(order_item.product_name, "Sample lamp")
        self.assertEqual(order_item.unit_price, Decimal("16.88"))
        self.assertEqual(order_item.quantity, 1)
        self.assertEqual(order_item.line_total, Decimal("16.88"))

        self.product.name = "Updated lamp"
        self.product.price = Decimal("99.99")
        self.product.save(update_fields=["name", "price"])
        order_item.refresh_from_db()
        self.assertEqual(order_item.product_name, "Sample lamp")
        self.assertEqual(order_item.unit_price, Decimal("16.88"))
        self.assertEqual(self.client.get("/api/cart/").json()["count"], 0)

        admin_user = get_user_model().objects.create_superuser(
            username="orders-admin",
            email="orders-admin@example.com",
            password="test-password-for-orders",
        )
        self.client.force_login(admin_user)
        order_list = self.client.get("/admin/storefront/order/")
        self.assertContains(order_list, order.order_number)
        order_detail = self.client.get(
            f"/admin/storefront/order/{order.pk}/change/"
        )
        self.assertEqual(order_detail.status_code, 200)
        self.assertContains(order_detail, "Sample lamp")

    def test_checkout_has_no_shipping_fee(self):
        self.post_json("/api/cart/items/", {"product_id": 1, "quantity": 1})
        response = self.post_json("/api/checkout/", self.checkout_payload())
        self.assertEqual(response.json()["tax"], "4.87")
        self.assertEqual(response.json()["total"], "63.87")

    def test_checkout_requires_acknowledgement_and_nonempty_cart(self):
        not_acknowledged = self.post_json("/api/checkout/", {"acknowledged": False})
        self.assertEqual(not_acknowledged.status_code, 400)

        self.post_json("/api/cart/items/", {"product_id": self.product.id, "quantity": 1})
        response = self.post_json("/api/checkout/", self.checkout_payload())
        self.assertEqual(response.status_code, 201)

    def test_checkout_validates_customer_details_without_clearing_cart(self):
        self.post_json("/api/cart/items/", {"product_id": self.product.id, "quantity": 1})

        invalid_email = self.post_json(
            "/api/checkout/", self.checkout_payload(email="not-an-email")
        )

        self.assertEqual(invalid_email.status_code, 400)
        self.assertIn("email", invalid_email.json()["error"])
        self.assertEqual(Order.objects.count(), 0)
        self.assertEqual(self.client.get("/api/cart/").json()["count"], 1)

    def test_checkout_rejects_invalid_phone_number_without_clearing_cart(self):
        self.post_json("/api/cart/items/", {"product_id": self.product.id, "quantity": 1})

        invalid_phone = self.post_json(
            "/api/checkout/", self.checkout_payload(phone_number="not a phone")
        )

        self.assertEqual(invalid_phone.status_code, 400)
        self.assertIn("phone_number", invalid_phone.json()["error"])
        self.assertEqual(Order.objects.count(), 0)
        self.assertEqual(self.client.get("/api/cart/").json()["count"], 1)
