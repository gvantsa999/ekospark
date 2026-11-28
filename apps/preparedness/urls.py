from django.urls import path

from . import views

app_name = "preparedness"

urlpatterns = [
    path("preparedness/", views.hub, name="hub"),
    path("preparedness/evacuation-plan/", views.evacuation_plan, name="evacuation"),
    path("preparedness/family-plan/", views.family_plan, name="family"),
    path("georgia-map/", views.hazard_map, name="map"),
]
