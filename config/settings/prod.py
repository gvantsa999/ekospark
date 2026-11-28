import os
import dj_database_url
from .base import *  # noqa

DEBUG = False

# Hostnames: Render provides RENDER_EXTERNAL_HOSTNAME automatically.
_render_host = os.environ.get("RENDER_EXTERNAL_HOSTNAME")
if _render_host and _render_host not in ALLOWED_HOSTS:
    ALLOWED_HOSTS.append(_render_host)
CSRF_TRUSTED_ORIGINS = [o.strip() for o in os.environ.get("CSRF_TRUSTED_ORIGINS", "").split(",") if o.strip()]
if _render_host:
    CSRF_TRUSTED_ORIGINS.append(f"https://{_render_host}")
# The platform terminates HTTPS and forwards plain HTTP; without this the SSL redirect loops.
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

# A missing manifest entry should never take a page down.
WHITENOISE_MANIFEST_STRICT = False

# Without this, production 500 errors leave no trace in the host's log viewer.
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "root": {"handlers": ["console"], "level": "WARNING"},
    "loggers": {"django.request": {"handlers": ["console"], "level": "ERROR", "propagate": False}},
}

# Cache-busting manifest storage, safe here because the Docker image and
# deployment docs always run `collectstatic` before the server starts.
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"},
}

from django.core.exceptions import ImproperlyConfigured  # noqa: E402

if SECRET_KEY.startswith("insecure") or SECRET_KEY in ("change-me-in-production", "change-me-to-a-random-secret-key"):
    raise ImproperlyConfigured("Set a real SECRET_KEY environment variable before running in production.")

DATABASE_URL = os.environ.get("DATABASE_URL")
if DATABASE_URL:
    DATABASES = {"default": dj_database_url.parse(DATABASE_URL, conn_max_age=600)}

# Set SECURE_SSL_REDIRECT=False when testing the production image over plain http://localhost.
SECURE_SSL_REDIRECT = os.environ.get("SECURE_SSL_REDIRECT", "True") == "True"
SESSION_COOKIE_SECURE = SECURE_SSL_REDIRECT
CSRF_COOKIE_SECURE = SECURE_SSL_REDIRECT
SECURE_HSTS_SECONDS = 31536000 if SECURE_SSL_REDIRECT else 0
SECURE_HSTS_INCLUDE_SUBDOMAINS = SECURE_SSL_REDIRECT
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "DENY"
