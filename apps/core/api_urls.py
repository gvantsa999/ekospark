from django.urls import path
from . import api_views as v

urlpatterns = [
    path("games/", v.games_list, name="api_games_list"),
    path("games/<int:pk>/", v.games_detail, name="api_games_detail"),
    path("games/<int:pk>/complete/", v.games_complete, name="api_games_complete"),
    path("profile/", v.profile_detail, name="api_profile"),
    path("leaderboard/", v.leaderboard, name="api_leaderboard"),
    path("challenges/", v.challenges_list, name="api_challenges_list"),
    path("challenges/<int:pk>/complete/", v.challenges_complete, name="api_challenges_complete"),
    path("nature/", v.nature_list, name="api_nature_list"),
    path("simulations/", v.simulations_list, name="api_simulations_list"),
]
