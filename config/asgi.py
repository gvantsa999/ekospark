import os
from django.core.asgi import get_asgi_application

os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    "config.settings.prod" if os.environ.get("RENDER") else "config.settings.dev",
)
application = get_asgi_application()
