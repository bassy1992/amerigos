from django.core.exceptions import ValidationError
from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=80, unique=True)
    image = models.URLField(max_length=500, blank=True)
    image_upload = models.ImageField(
        upload_to="categories/",
        blank=True,
        help_text="Uploaded to DigitalOcean Spaces when configured.",
    )
    active = models.BooleanField(default=True)
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["position", "name"]
        verbose_name = "shop department"
        verbose_name_plural = "shop departments"

    def __str__(self):
        return self.name

    @property
    def display_image_url(self):
        if self.image_upload:
            return self.image_upload.url
        return self.image


class Product(models.Model):
    name = models.CharField(max_length=240)
    price = models.DecimalField(max_digits=9, decimal_places=2)
    old_price = models.DecimalField(max_digits=9, decimal_places=2)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products",
        verbose_name="shop department",
    )
    image = models.URLField(
        max_length=500,
        blank=True,
        help_text="Use an image URL, or upload an image below.",
    )
    image_upload = models.ImageField(
        upload_to="products/",
        blank=True,
        help_text="Uploaded to DigitalOcean Spaces in production.",
    )
    badge = models.CharField(max_length=40)
    rating = models.DecimalField(max_digits=2, decimal_places=1)
    review_count = models.PositiveIntegerField()
    description = models.TextField()
    active = models.BooleanField(default=True)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return self.name

    def clean(self):
        super().clean()
        if not self.image and not self.image_upload:
            raise ValidationError(
                {"image": "Provide an image URL or upload a product image."}
            )

    @property
    def display_image_url(self):
        if self.image_upload:
            return self.image_upload.url
        return self.image


class Cart(models.Model):
    session_key = models.CharField(max_length=40, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveSmallIntegerField()

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["cart", "product"], name="unique_cart_product"),
            models.CheckConstraint(condition=models.Q(quantity__gte=1), name="cart_item_quantity_positive"),
        ]


class Favorite(models.Model):
    session_key = models.CharField(max_length=40)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["session_key", "product"], name="unique_session_favorite"),
        ]


class Order(models.Model):
    class Status(models.TextChoices):
        RECEIVED = "received", "Received"

    class ShippingSpeed(models.TextChoices):
        STANDARD = "standard", "Standard"
        EXPRESS = "express", "Express"

    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.RECEIVED
    )
    payment_status = models.CharField(max_length=20, default="not_processed")
    shipping_speed = models.CharField(
        max_length=10, choices=ShippingSpeed.choices, blank=True
    )
    first_name = models.CharField(max_length=80)
    last_name = models.CharField(max_length=80)
    email = models.EmailField()
    phone_number = models.CharField(max_length=30, blank=True, default="")
    street = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=2, blank=True)
    zip_code = models.CharField(max_length=5, blank=True)
    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    shipping = models.DecimalField(max_digits=12, decimal_places=2)
    tax = models.DecimalField(max_digits=12, decimal_places=2)
    total = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return f"Order {self.order_number}"

    @property
    def order_number(self):
        return f"AS-{self.pk:06d}"

    @property
    def customer_name(self):
        return f"{self.first_name} {self.last_name}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(
        Product, on_delete=models.SET_NULL, null=True, blank=True
    )
    product_name = models.CharField(max_length=240)
    product_image = models.URLField(max_length=500)
    unit_price = models.DecimalField(max_digits=9, decimal_places=2)
    quantity = models.PositiveSmallIntegerField()
    line_total = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return f"{self.product_name} x {self.quantity}"
