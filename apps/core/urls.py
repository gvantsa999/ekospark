from django.urls import path
from . import views

app_name = "core"

urlpatterns = [
    path("", views.home, name="home"),
    path("explore/", views.explore, name="explore"),
    path("about/", views.about, name="about"),
    path("leaderboard/", views.leaderboard, name="leaderboard"),
    path("dashboard/", views.admin_dashboard, name="admin_dashboard"),
]
