import json

from django.contrib.auth.decorators import login_required
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseNotAllowed
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_GET, require_POST

from apps.games.models import Game, GameScore, GameSession
from apps.accounts.models import Profile
from apps.gamification.models import Challenge, UserChallenge
from apps.nature.models import NatureLocation
from apps.simulations.models import Simulation


def _game_json(g):
    return {
        "id": g.id, "slug": g.slug, "title": g.title, "subtitle": g.subtitle,
        "category": g.category.name, "difficulty": g.difficulty,
        "xp_reward": g.xp_reward, "max_score": g.max_score, "icon": g.icon,
    }


@require_GET
def games_list(request):
    games = Game.objects.filter(is_active=True).select_related("category")
    return JsonResponse({"results": [_game_json(g) for g in games]})


@require_GET
def games_detail(request, pk):
    g = get_object_or_404(Game, pk=pk, is_active=True)
    return JsonResponse(_game_json(g))


@login_required
@require_POST
@csrf_protect
def games_complete(request, pk):
    """Authoritative, server-validated score submission, never trusts raw client XP."""
    game = get_object_or_404(Game, pk=pk, is_active=True)
    try:
        payload = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return HttpResponseBadRequest("invalid json")

    from apps.gamification.services import record_game_result
    return JsonResponse(record_game_result(request.user, game, payload))


@login_required
@require_GET
def profile_detail(request):
    p = request.user.profile
    return JsonResponse({
        "username": request.user.username, "explorer_type": p.explorer_type,
        "avatar": p.avatar, "xp": p.xp, "level": p.level,
        "xp_for_next_level": p.xp_for_next_level(),
    })


@require_GET
def leaderboard(request):
    top = Profile.objects.select_related("user").order_by("-xp")[:20]
    return JsonResponse({"results": [
        {"username": p.user.username, "xp": p.xp, "level": p.level} for p in top
    ]})


@require_GET
def challenges_list(request):
    challenges = Challenge.objects.filter(is_active=True)
    return JsonResponse({"results": [
        {"id": c.id, "slug": c.slug, "title": c.title, "description": c.description,
         "xp_reward": c.xp_reward, "kind": c.kind} for c in challenges
    ]})


@login_required
@require_POST
@csrf_protect
def challenges_complete(request, pk):
    challenge = get_object_or_404(Challenge, pk=pk, is_active=True)
    from apps.gamification.services import complete_challenge
    status, xp = complete_challenge(request.user, challenge)
    code = 409 if status == "not_eligible" else 200
    return JsonResponse({"ok": status != "not_eligible", "status": status, "xp_awarded": xp,
                         "total_xp": request.user.profile.xp}, status=code)


@require_GET
def nature_list(request):
    locations = NatureLocation.objects.all()
    return JsonResponse({"results": [
        {"id": n.id, "slug": n.slug, "name": n.name, "region": n.region, "kind": n.kind, "icon": n.icon}
        for n in locations
    ]})


@require_GET
def simulations_list(request):
    sims = Simulation.objects.filter(is_active=True)
    return JsonResponse({"results": [
        {"id": s.id, "slug": s.slug, "title": s.title, "sim_type": s.sim_type, "icon": s.icon}
        for s in sims
    ]})
