from django.conf import settings
from django.contrib import admin
from django.conf.urls.static import static
from django.urls import include, path

from storefront import views


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("storefront.urls")),
    path("", views.frontend_app, name="frontend"),
]

if settings.DEBUG and settings.MEDIA_URL.startswith("/"):
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
