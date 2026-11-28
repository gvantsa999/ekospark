from django.urls import path
from . import views

app_name = "gamification"

urlpatterns = [
    path("", views.challenge_list, name="list"),
    path("<slug:slug>/complete/", views.complete_challenge, name="complete"),
]
