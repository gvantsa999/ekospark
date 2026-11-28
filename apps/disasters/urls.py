from django.urls import path
from . import views

app_name = "disasters"

urlpatterns = [
    path("", views.disaster_list, name="list"),
    path("<slug:slug>/", views.disaster_detail, name="detail"),
]
