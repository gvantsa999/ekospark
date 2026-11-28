from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", include("apps.core.urls")),
    path("accounts/", include("apps.accounts.urls")),
    path("games/", include("apps.games.urls")),
    path("simulations/", include("apps.simulations.urls")),
    path("learn/", include("apps.learning.urls")),
    path("nature/", include("apps.nature.urls")),
    path("disasters/", include("apps.disasters.urls")),
    path("challenges/", include("apps.gamification.urls")),
    path("api/", include("apps.core.api_urls")),
    path("", include("apps.preparedness.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
