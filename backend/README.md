# Amerigoshops demo API

A Django API for the storefront demo. It provides the sample product catalog,
anonymous session carts and favorites, a session-only delivery preference, and a
demo checkout that stores an order and item/price snapshot in the backend.
Checkout does not charge a payment method or schedule fulfillment. Use sample
customer details only; order records remain in the database until an admin
deletes them.

## Run locally

From this directory:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

For local DigitalOcean Spaces uploads, enter the four `DO_SPACES_*` values in
`backend\.env` (create the file if it does not exist). Django loads this file
for local development; it is ignored by Git and excluded from the Docker
image. On Railway, configure the same values in the service's **Variables**
settings instead.

The initial migrations populate the sample catalog. The API is available under
`http://127.0.0.1:8000/api/`.

The Jazzmin-themed Django admin is available at `http://127.0.0.1:8000/admin/`.
Its dashboard summarizes the demo catalog, carts, favorites, and registered
orders. Products can be managed directly, while cart/favorite session records
and orders are read-only. Create an administrator account locally with
`python manage.py createsuperuser`.

In **Storefront → Shop departments**, create a department and optionally enter
an image URL or upload an image. Add products on the department page or under
**Storefront → Products**; products can also use an image URL or uploaded
image. Uploaded product and department images use the configured default
storage (DigitalOcean Spaces when its credentials are configured). Keep
departments and products **Active** to show them in the storefront. The
frontend reads active departments and products from the API; refresh after
saving.

Run the frontend in a second terminal with `cd ..\frontend` and `pnpm dev`.
Vite proxies `/api/` requests to `http://127.0.0.1:8000`; set `DJANGO_API_URL`
before starting Vite to use a different backend address.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health/` | Health check |
| GET | `/api/csrf/` | Obtain a CSRF token for browser requests |
| GET | `/api/products/?q=&category=&ordering=` | Catalog search and filtering |
| GET | `/api/products/{id}/` | Product detail |
| GET, DELETE | `/api/cart/` | Read or clear the current session cart |
| POST | `/api/cart/items/` | Add `{ "product_id": 1, "quantity": 1 }` |
| PATCH, DELETE | `/api/cart/items/{product_id}/` | Set quantity or remove an item |
| GET, POST | `/api/favorites/` | Read or add `{ "product_id": 1 }` |
| DELETE | `/api/favorites/{product_id}/` | Remove a favorite |
| GET, PUT | `/api/delivery-preference/` | Read or set `{ "method": "Shipping", "zip": "95829" }` |
| POST | `/api/checkout/` | Validate the cart and store a demo order |

Cart and favorites are scoped to the anonymous Django session cookie. The
delivery-preference endpoint remains available for API clients, but the
storefront does not use it. Checkout requires `acknowledged` and customer
fields `first_name`, `last_name`, `email`, and `phone_number`. The server
calculates totals from the current cart, applies illustrative 8.25% tax with no
shipping charge, creates an order with immutable item/price snapshots, then
clears the cart. New demo orders do not collect address or shipping-speed
details. The response includes an order number; `charged` is always false and
payment details are neither requested nor processed. Customer contact details,
including phone numbers, in demo orders are persistent and visible to admins,
so use sample information only. Expired sessions and their associated
cart/favorite rows can be cleared periodically with
`python manage.py purge_expired_shopping_data`.

Unsafe HTTP methods require Django CSRF protection. When calling the API from a
separate development origin, proxy `/api/` through the frontend dev server or
configure a same-origin reverse proxy; first GET `/api/csrf/`, then send the
returned token in the `X-CSRFToken` header. Do not disable CSRF protection.

## Tests

```powershell
python manage.py test
```

Before deployment, use a unique secret key, set `DJANGO_DEBUG=false`, configure
a production database and HTTPS, and allow only the application's public/custom
hosts.

## Deploy to Railway

This repository is prepared as a single Railway web service: the root
`Dockerfile` builds the Vite frontend, configures Django static files, and runs
the app with Gunicorn. Select the repository root as the service's root
directory so the Docker build can access both `frontend/` and `backend/`.

1. Add a PostgreSQL service to the Railway project.
2. Set these variables on the web service:
   - `DJANGO_SECRET_KEY`: a newly generated, private Django secret (50+
     characters); do not commit it.
   - `DJANGO_DEBUG=false`.
   - `DATABASE_URL=${{Postgres.DATABASE_URL}}` (replace `Postgres` if the
     database service has a different name).
   - Railway's `RAILWAY_PUBLIC_DOMAIN` is added to Django's allowed hosts and
     CSRF trusted origins automatically. For a custom domain, also add it to
     `DJANGO_ALLOWED_HOSTS` and its HTTPS origin to
     `DJANGO_CSRF_TRUSTED_ORIGINS`.
   - To upload product images, create a DigitalOcean Space and add
     `DO_SPACES_BUCKET`, `DO_SPACES_REGION`, `DO_SPACES_ACCESS_KEY_ID`, and
     `DO_SPACES_SECRET_ACCESS_KEY`. Grant public read access to uploaded
     objects. Keep the access key and secret private; do not commit them.
     Until all four variables are configured, production allows image URLs
     but disables file uploads so they are not lost on redeploy.
3. Generate a public domain and set the service health check path to
   `/api/health/`.
4. Deploy. The container runs migrations before starting Gunicorn; `collectstatic`
   runs during the image build. The Django root serves the frontend, and `/api/`
   and `/admin/` remain on the same origin. WhiteNoise serves built frontend
   bundles under `/static/frontend/` and Vite public assets (such as `/images/`)
   at their root-relative URLs.
5. Create an admin account from a Railway service shell with
   `python manage.py createsuperuser`.

The local SQLite database is excluded from the Docker image. Railway PostgreSQL
is required in production so registered orders persist across deployments.
