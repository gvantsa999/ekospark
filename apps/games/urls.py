from django.urls import path
from . import views

app_name = "games"

urlpatterns = [
    path("", views.game_list, name="list"),
    path("<slug:slug>/", views.play, name="play"),
    path("<slug:slug>/complete/", views.complete_game, name="complete"),
]
