from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.contrib.auth.views import LoginView, LogoutView
from django.shortcuts import render, redirect
from django.urls import reverse_lazy

from apps.games.models import GameScore
from apps.gamification.models import UserBadge, UserChallenge
from .forms import SignUpForm, OnboardingForm


class EcoLoginView(LoginView):
    template_name = "accounts/login.html"


class EcoLogoutView(LogoutView):
    next_page = "core:home"


def signup(request):
    if request.method == "POST":
        form = SignUpForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            return redirect("accounts:onboarding")
    else:
        form = SignUpForm()
    return render(request, "accounts/signup.html", {"form": form})


@login_required
def onboarding(request):
    profile = request.user.profile
    if request.method == "POST":
        form = OnboardingForm(request.POST, instance=profile)
        if form.is_valid():
            profile = form.save(commit=False)
            profile.onboarded = True
            profile.save()
            return redirect("core:home")
    else:
        form = OnboardingForm(instance=profile)
    return render(request, "accounts/onboarding.html", {"form": form})


@login_required
def profile_view(request):
    profile = request.user.profile
    scores = GameScore.objects.filter(user=request.user).select_related("game").order_by("-created_at")[:10]
    badges = UserBadge.objects.filter(user=request.user).select_related("badge")
    challenges = UserChallenge.objects.filter(user=request.user, completed=True).select_related("challenge")
    return render(request, "accounts/profile.html", {
        "profile": profile, "scores": scores, "badges": badges, "challenges": challenges,
    })
