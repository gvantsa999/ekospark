from django.contrib.admin.views.decorators import staff_member_required
from django.contrib.auth import get_user_model
from django.db.models import Count, Sum
from django.shortcuts import render
from django.utils import timezone

from apps.games.models import Game, GameCategory, GameScore
from apps.simulations.models import Simulation
from apps.nature.models import NatureLocation
from apps.disasters.models import NaturalDisaster
from apps.learning.models import Article, Question
from apps.gamification.models import Challenge, UserChallenge
from apps.accounts.models import Profile
from apps.gamification.services import daily_challenge as pick_daily_challenge
from .content import today_pick


def home(request):
    games = Game.objects.filter(is_active=True).select_related("category")[:6]
    sims = Simulation.objects.filter(is_active=True)[:6]
    featured_qs = NatureLocation.objects.filter(is_featured=True)
    hero_location = featured_qs.exclude(image="").exclude(image__isnull=True).first()
    featured_nature = featured_qs[:4]
    latest_articles = Article.objects.filter(published=True).select_related("topic")[:3]
    disasters = NaturalDisaster.objects.all()[:4]
    daily_challenge = None
    challenge_done = False
    challenge = pick_daily_challenge()
    if challenge:
        daily_challenge = challenge
        if request.user.is_authenticated:
            today = timezone.localdate()
            challenge_done = UserChallenge.objects.filter(
                user=request.user, challenge=challenge, assigned_date=today, completed=True
            ).exists()
    eco_tip, eco_fact = today_pick()
    return render(request, "core/home.html", {
        "eco_tip": eco_tip,
        "eco_fact": eco_fact,
        "games": games,
        "sims": sims,
        "featured_nature": featured_nature,
        "latest_articles": latest_articles,
        "disasters": disasters,
        "hero_location": hero_location,
        "daily_challenge": daily_challenge,
        "challenge_done": challenge_done,
        "categories": GameCategory.objects.all(),
    })


def about(request):
    return render(request, "core/about.html")


def explore(request):
    return render(request, "core/explore.html")


def leaderboard(request):
    top_profiles = Profile.objects.select_related("user").order_by("-xp")[:20]
    return render(request, "core/leaderboard.html", {"top_profiles": top_profiles})


@staff_member_required
def admin_dashboard(request):
    User = get_user_model()

    total_xp = Profile.objects.aggregate(total=Sum("xp"))["total"] or 0
    popular_games = (
        GameScore.objects.values("game__title")
        .annotate(plays=Count("id"))
        .order_by("-plays")[:5]
    )
    recent_users = User.objects.order_by("-date_joined")[:6]
    recent_scores = GameScore.objects.select_related("user", "game").order_by("-created_at")[:8]

    total_user_challenges = UserChallenge.objects.count()
    completed_user_challenges = UserChallenge.objects.filter(completed=True).count()
    challenge_completion_rate = round(
        (completed_user_challenges / total_user_challenges) * 100
    ) if total_user_challenges else 0

    stats = {
        "total_users": User.objects.count(),
        "active_users": User.objects.filter(is_active=True).count(),
        "games": Game.objects.count(),
        "articles": Article.objects.count(),
        "published_articles": Article.objects.filter(published=True).count(),
        "nature_locations": NatureLocation.objects.count(),
        "disasters": NaturalDisaster.objects.count(),
        "quiz_questions": Question.objects.count(),
        "completed_games": GameScore.objects.filter(success=True).count(),
        "total_xp": total_xp,
        "challenge_completion_rate": challenge_completion_rate,
    }
    return render(request, "core/admin_dashboard.html", {
        "stats": stats,
        "popular_games": popular_games,
        "recent_users": recent_users,
        "recent_scores": recent_scores,
    })
