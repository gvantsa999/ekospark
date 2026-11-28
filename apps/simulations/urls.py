from django.urls import path
from . import views

app_name = "simulations"

urlpatterns = [
    path("", views.sim_list, name="list"),
    path("<slug:slug>/", views.run, name="run"),
    path("<slug:slug>/log/", views.log_run, name="log"),
]
