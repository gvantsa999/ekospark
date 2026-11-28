from django.urls import path
from . import views

app_name = "accounts"

urlpatterns = [
    path("login/", views.EcoLoginView.as_view(), name="login"),
    path("logout/", views.EcoLogoutView.as_view(), name="logout"),
    path("signup/", views.signup, name="signup"),
    path("onboarding/", views.onboarding, name="onboarding"),
    path("profile/", views.profile_view, name="profile"),
]
