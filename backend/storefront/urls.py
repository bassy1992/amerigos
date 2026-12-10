from django.urls import path

from storefront import views


urlpatterns = [
    path("health/", views.health, name="health"),
    path("csrf/", views.csrf_token, name="csrf-token"),
    path("categories/", views.categories, name="categories"),
    path("products/", views.products, name="products"),
    path("products/<int:product_id>/", views.product_detail, name="product-detail"),
    path("cart/", views.cart, name="cart"),
    path("cart/items/", views.add_cart_item, name="add-cart-item"),
    path("cart/items/<int:product_id>/", views.cart_item, name="cart-item"),
    path("favorites/", views.favorites, name="favorites"),
    path("favorites/<int:product_id>/", views.favorite, name="favorite"),
    path("delivery-preference/", views.delivery_preference, name="delivery-preference"),
    path("checkout/", views.checkout, name="checkout"),
]
