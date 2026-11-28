import json

from django.contrib.auth.decorators import login_required
from django.http import JsonResponse, HttpResponseBadRequest
from django.shortcuts import render, get_object_or_404
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_protect

from .models import Game, GameCategory, GameSession, GameScore

GAME_TEMPLATES = {
    "recycling-sort": "games/play_recycling.html",
    "forest-guardian": "games/play_forest.html",
    "wildlife-explorer": "games/play_wildlife.html",
    "water-saver": "games/play_water.html",
    "energy-challenge": "games/play_energy.html",
    "climate-city": "games/play_climate_city.html",
    "emergency-kit": "games/play_emergency_kit.html",
    "eco-quiz": "games/play_quiz.html",
}


def game_list(request):
    categories = GameCategory.objects.prefetch_related("games").all()
    return render(request, "games/list.html", {"categories": categories})


def play(request, slug):
    game = get_object_or_404(Game, slug=slug, is_active=True)
    if request.user.is_authenticated:
        GameSession.objects.create(user=request.user, game=game)
    template = GAME_TEMPLATES.get(slug, "games/play_generic.html")
    best = None
    if request.user.is_authenticated:
        best = GameScore.objects.filter(user=request.user, game=game).order_by("-score").first()
    return render(request, template, {"game": game, "best": best})


@login_required
@require_POST
@csrf_protect
def complete_game(request, slug):
    """Server-side authoritative scoring endpoint. Never trusts raw XP from client."""
    game = get_object_or_404(Game, slug=slug, is_active=True)
    try:
        payload = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return HttpResponseBadRequest("invalid json")

    from apps.gamification.services import record_game_result
    return JsonResponse(record_game_result(request.user, game, payload))
