from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.shortcuts import render, get_object_or_404
from django.utils import timezone
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_POST

from .models import Challenge, UserChallenge
from .services import complete_challenge


def challenge_list(request):
    challenges = Challenge.objects.filter(is_active=True)
    user_map = {}
    if request.user.is_authenticated:
        today = timezone.localdate()
        for uc in UserChallenge.objects.filter(user=request.user, assigned_date=today):
            user_map[uc.challenge_id] = uc
    return render(request, "gamification/list.html", {"challenges": challenges, "user_map": user_map})


@login_required
@require_POST
@csrf_protect
def complete_challenge(request, slug):
    challenge = get_object_or_404(Challenge, slug=slug, is_active=True)
    status, xp = complete_challenge(request.user, challenge)
    code = 409 if status == "not_eligible" else 200
    return JsonResponse({"ok": status != "not_eligible", "status": status, "xp_awarded": xp,
                         "total_xp": request.user.profile.xp}, status=code)
