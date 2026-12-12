import os
from pathlib import Path

import dj_database_url
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def environment_flag(name, default):
    value = os.environ.get(name)
    if value is None:
        return default
    normalized = value.lower()
    if normalized in {"1", "true", "yes", "on"}:
        return True
    if normalized in {"0", "false", "no", "off"}:
        return False
    raise ImproperlyConfigured(f"{name} must be a boolean value.")


RAILWAY_ENVIRONMENT_NAME = os.environ.get("RAILWAY_ENVIRONMENT_NAME")
DEBUG = environment_flag(
    "DJANGO_DEBUG", default=not bool(RAILWAY_ENVIRONMENT_NAME)
)
SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY")
if not SECRET_KEY:
    if DEBUG:
        SECRET_KEY = "local-development-key-change-before-deploy"
    else:
        raise ImproperlyConfigured("DJANGO_SECRET_KEY must be set when DEBUG is false.")

default_allowed_hosts = (
    "localhost,127.0.0.1,testserver" if DEBUG else "localhost,127.0.0.1"
)
ALLOWED_HOSTS = [
    host.strip()
    for host in os.environ.get("DJANGO_ALLOWED_HOSTS", default_allowed_hosts).split(",")
    if host.strip()
]
RAILWAY_PUBLIC_DOMAIN = os.environ.get("RAILWAY_PUBLIC_DOMAIN")
RAILWAY_PRIVATE_DOMAIN = os.environ.get("RAILWAY_PRIVATE_DOMAIN")
railway_public_domains = [RAILWAY_PUBLIC_DOMAIN] if RAILWAY_PUBLIC_DOMAIN else []
if not DEBUG and "amerigos-production.up.railway.app" not in railway_public_domains:
    railway_public_domains.append("amerigos-production.up.railway.app")

for railway_host in (*railway_public_domains, RAILWAY_PRIVATE_DOMAIN):
    if railway_host and railway_host not in ALLOWED_HOSTS:
        ALLOWED_HOSTS.append(railway_host)

CSRF_TRUSTED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("DJANGO_CSRF_TRUSTED_ORIGINS", "").split(",")
    if origin.strip()
]
for railway_domain in railway_public_domains:
    railway_origin = f"https://{railway_domain}"
    if railway_origin not in CSRF_TRUSTED_ORIGINS:
        CSRF_TRUSTED_ORIGINS.append(railway_origin)

INSTALLED_APPS = [
    "jazzmin",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.messages",
    "django.contrib.sessions",
    "django.contrib.staticfiles",
    "storefront",
]

MIDDLEWARE = ["django.middleware.security.SecurityMiddleware"]
if not DEBUG:
    MIDDLEWARE.append("whitenoise.middleware.WhiteNoiseMiddleware")
MIDDLEWARE.extend([
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
])

ROOT_URLCONF = "config.urls"
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
                "storefront.context_processors.admin_dashboard",
            ],
        },
    },
]
WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

DATABASE_URL = os.environ.get("DATABASE_URL")
if DATABASE_URL:
    DATABASES = {
        "default": dj_database_url.config(
            default=DATABASE_URL,
            conn_max_age=600,
            ssl_require=not DEBUG,
        )
    }
elif DEBUG:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",
        }
    }
else:
    raise ImproperlyConfigured("DATABASE_URL must be set when DEBUG is false.")

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STATICFILES_DIRS = [BASE_DIR / "static"] if (BASE_DIR / "static").is_dir() else []
WHITENOISE_ROOT = BASE_DIR / "static" / "frontend"
MEDIA_ROOT = BASE_DIR / "media"

DO_SPACES_BUCKET = (
    os.environ.get("DO_SPACES_BUCKET", "").strip()
    or os.environ.get("DO_SPACES_BUCKET_NAME", "").strip()
)
DO_SPACES_REGION = os.environ.get("DO_SPACES_REGION", "").strip()
DO_SPACES_ACCESS_KEY_ID = os.environ.get("DO_SPACES_ACCESS_KEY_ID", "").strip()
DO_SPACES_SECRET_ACCESS_KEY = os.environ.get("DO_SPACES_SECRET_ACCESS_KEY", "").strip()
spaces_values = (
    DO_SPACES_BUCKET,
    DO_SPACES_REGION,
    DO_SPACES_ACCESS_KEY_ID,
    DO_SPACES_SECRET_ACCESS_KEY,
)
if any(spaces_values) and not all(spaces_values):
    raise ImproperlyConfigured(
        "Set all DO_SPACES_BUCKET, DO_SPACES_REGION, "
        "DO_SPACES_ACCESS_KEY_ID, and DO_SPACES_SECRET_ACCESS_KEY values."
    )
DO_SPACES_ENABLED = all(spaces_values)

default_storage_backend = "django.core.files.storage.FileSystemStorage"
MEDIA_URL = "/media/"
if DO_SPACES_ENABLED:
    AWS_ACCESS_KEY_ID = DO_SPACES_ACCESS_KEY_ID
    AWS_SECRET_ACCESS_KEY = DO_SPACES_SECRET_ACCESS_KEY
    AWS_STORAGE_BUCKET_NAME = DO_SPACES_BUCKET
    AWS_S3_REGION_NAME = DO_SPACES_REGION
    AWS_S3_ENDPOINT_URL = f"https://{DO_SPACES_REGION}.digitaloceanspaces.com"
    AWS_S3_CUSTOM_DOMAIN = f"{DO_SPACES_BUCKET}.{DO_SPACES_REGION}.digitaloceanspaces.com"
    AWS_S3_SIGNATURE_VERSION = "s3v4"
    AWS_S3_FILE_OVERWRITE = False
    AWS_DEFAULT_ACL = "public-read"
    AWS_QUERYSTRING_AUTH = False
    default_storage_backend = "storages.backends.s3.S3Storage"
    MEDIA_URL = f"https://{AWS_S3_CUSTOM_DOMAIN}/"

STORAGES = {
    "default": {"BACKEND": default_storage_backend},
    "staticfiles": {
        "BACKEND": (
            "django.contrib.staticfiles.storage.StaticFilesStorage"
            if DEBUG
            else "whitenoise.storage.CompressedManifestStaticFilesStorage"
        )
    },
}

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = environment_flag("DJANGO_SECURE_SSL_REDIRECT", default=not DEBUG)
SECURE_REDIRECT_EXEMPT = [r"^api/health/$"]
SECURE_HSTS_SECONDS = int(
    os.environ.get("DJANGO_SECURE_HSTS_SECONDS", "31536000" if not DEBUG else "0")
)
SESSION_COOKIE_SECURE = not DEBUG
CSRF_COOKIE_SECURE = not DEBUG
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
SESSION_EXPIRE_AT_BROWSER_CLOSE = True
CSRF_COOKIE_SAMESITE = "Lax"

JAZZMIN_SETTINGS = {
    "site_title": "Amerigoshops Admin",
    "site_header": "Amerigoshops",
    "site_brand": "Amerigoshops",
    "welcome_sign": "Storefront management",
    "copyright": "Amerigoshops",
    "site_logo": "storefront/img/admin-mark.svg",
    "site_icon": "storefront/img/admin-mark.svg",
    "search_model": ["storefront.Product"],
    "order_with_respect_to": ["storefront", "auth"],
    "icons": {
        "auth": "fas fa-users-cog",
        "auth.user": "fas fa-user",
        "auth.group": "fas fa-users",
        "storefront.product": "fas fa-box-open",
        "storefront.cart": "fas fa-shopping-cart",
        "storefront.cartitem": "fas fa-list",
        "storefront.favorite": "fas fa-heart",
        "storefront.order": "fas fa-receipt",
    },
    "show_sidebar": True,
    "navigation_expanded": True,
    "show_recent_actions": True,
    "related_modal_active": True,
    "changeform_format": "horizontal_tabs",
    "show_ui_builder": False,
}

JAZZMIN_UI_TWEAKS = {
    "theme": "flatly",
    "dark_mode_theme": "darkly",
    "accent": "accent-warning",
    "navbar": "navbar-white navbar-light",
    "navbar_fixed": True,
    "sidebar": "sidebar-dark-primary",
    "sidebar_fixed": True,
    "sidebar_nav_flat_style": True,
    "button_classes": {
        "primary": "btn-primary",
        "secondary": "btn-secondary",
        "info": "btn-info",
        "warning": "btn-warning",
        "danger": "btn-danger",
        "success": "btn-success",
    },
}

SESSION_ENGINE = "django.contrib.sessions.backends.db"
