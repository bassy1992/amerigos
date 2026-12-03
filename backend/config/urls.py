from django.contrib import admin
from django.urls import include, path

from storefront import views


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("storefront.urls")),
    path("", views.frontend_app, name="frontend"),
]
