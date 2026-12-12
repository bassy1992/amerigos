from django.conf import settings
from django.contrib import admin
from django.utils.html import format_html

from storefront.models import (
    Cart,
    CartItem,
    Category,
    Favorite,
    Order,
    OrderItem,
    Product,
)


class ProductInline(admin.TabularInline):
    model = Product
    extra = 1
    fields = (
        "name",
        "price",
        "old_price",
        "image",
        "image_upload",
        "badge",
        "rating",
        "review_count",
        "description",
        "active",
    )
    show_change_link = True

    def get_readonly_fields(self, request, obj=None):
        readonly_fields = super().get_readonly_fields(request, obj)
        if not settings.DEBUG and not settings.DO_SPACES_ENABLED:
            return (*readonly_fields, "image_upload")
        return readonly_fields


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = (
        "image_preview",
        "name",
        "slug",
        "active",
        "position",
        "product_count",
    )
    list_editable = ("active", "position")
    list_filter = ("active",)
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}
    inlines = (ProductInline,)
    ordering = ("position", "name")

    @admin.display(description="Products")
    def product_count(self, category):
        return category.products.count()

    def get_readonly_fields(self, request, obj=None):
        readonly_fields = super().get_readonly_fields(request, obj)
        if not settings.DEBUG and not settings.DO_SPACES_ENABLED:
            return (*readonly_fields, "image_upload")
        return readonly_fields

    @admin.display(description="Preview")
    def image_preview(self, category):
        image_url = category.display_image_url
        if not image_url:
            return "No image"
        return format_html(
            '<img src="{}" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:10px;">',
            image_url,
        )


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("image_preview", "name", "category", "price", "old_price", "rating", "active")
    list_display_links = ("name",)
    list_editable = ("active",)
    list_filter = ("category", "active", "badge")
    search_fields = ("name", "category__name", "description")
    ordering = ("id",)
    list_per_page = 25

    def get_readonly_fields(self, request, obj=None):
        readonly_fields = super().get_readonly_fields(request, obj)
        if not settings.DEBUG and not settings.DO_SPACES_ENABLED:
            return (*readonly_fields, "image_upload")
        return readonly_fields

    @admin.display(description="Preview")
    def image_preview(self, product):
        image_url = product.display_image_url
        if not image_url:
            return "No image"
        return format_html(
            '<img src="{}" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:10px;">',
            image_url,
        )


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ("id", "created_at", "updated_at")
    list_display_links = None
    readonly_fields = ("id", "created_at", "updated_at")
    fields = readonly_fields

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = ("id", "cart", "product", "quantity")
    list_display_links = None
    readonly_fields = ("id", "cart", "product", "quantity")
    fields = readonly_fields

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ("id", "product")
    list_display_links = None
    readonly_fields = ("id", "product")
    fields = readonly_fields

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    readonly_fields = (
        "product_name",
        "product_image",
        "unit_price",
        "quantity",
        "line_total",
    )

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "order_number",
        "created_at",
        "customer_name",
        "total",
        "status",
        "payment_status",
    )
    list_filter = ("status", "payment_status", "shipping_speed", "created_at")
    search_fields = ("first_name", "last_name", "email", "phone_number")
    date_hierarchy = "created_at"
    readonly_fields = (
        "order_number",
        "created_at",
        "status",
        "payment_status",
        "shipping_speed",
        "first_name",
        "last_name",
        "email",
        "phone_number",
        "street",
        "city",
        "state",
        "zip_code",
        "subtotal",
        "shipping",
        "tax",
        "total",
    )
    fields = readonly_fields
    inlines = (OrderItemInline,)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


admin.site.site_header = "Amerigoshops administration"
admin.site.site_title = "Amerigoshops admin"
admin.site.index_title = "Storefront management"
admin.site.index_template = "admin/storefront_index.html"
