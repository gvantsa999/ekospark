import json

from django.contrib.auth.decorators import login_required
from django.http import JsonResponse, HttpResponseBadRequest
from django.shortcuts import render, get_object_or_404
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_protect

from .models import Simulation, SimulationRun

SIM_TEMPLATES = {
    "earthquake": "simulations/run_earthquake.html",
    "flood": "simulations/run_flood.html",
    "wildfire": "simulations/run_wildfire.html",
    "landslide": "simulations/run_landslide.html",
    "drought": "simulations/run_drought.html",
    "climate": "simulations/run_climate.html",
}


def sim_list(request):
    sims = Simulation.objects.filter(is_active=True)
    return render(request, "simulations/list.html", {"sims": sims})


def run(request, slug):
    sim = get_object_or_404(Simulation, slug=slug, is_active=True)
    template = SIM_TEMPLATES.get(sim.sim_type, "simulations/run_generic.html")
    return render(request, template, {"sim": sim})


@login_required
@require_POST
@csrf_protect
def log_run(request, slug):
    sim = get_object_or_404(Simulation, slug=slug, is_active=True)
    try:
        payload = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return HttpResponseBadRequest("invalid json")

    params = payload.get("parameters", {})
    if not isinstance(params, dict):
        params = {}
    summary = str(payload.get("outcome_summary", ""))[:280]

    from django.utils import timezone
    from apps.gamification.services import SIMULATION_XP, award_badges, auto_complete_challenges
    already = SimulationRun.objects.filter(
        user=request.user, simulation=sim, created_at__date=timezone.localdate(), xp_awarded__gt=0
    ).exists()
    xp = 0 if already else SIMULATION_XP
    SimulationRun.objects.create(
        user=request.user, simulation=sim, parameters=params,
        outcome_summary=summary, xp_awarded=xp,
    )
    if xp:
        request.user.profile.add_xp(xp)
    return JsonResponse({
        "ok": True, "xp_awarded": xp, "daily_cap_reached": already,
        "total_xp": request.user.profile.xp, "new_badges": award_badges(request.user),
        "completed_challenges": auto_complete_challenges(request.user),
    })
