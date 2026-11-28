"""Server-side rules for XP, daily caps, badges and challenge verification.

All XP logic lives here so the HTML views and the JSON API cannot drift apart.
Nothing in this module trusts the client: challenges are only completed when
the database shows the matching activity happened today.
"""
from django.utils import timezone

from .models import Badge, Challenge, UserBadge, UserChallenge

# badge slug -> slug of the game that must have been won at least once
GAME_BADGES = {
    "recycling-master": "recycling-sort",
    "water-guardian": "water-saver",
    "forest-protector": "forest-guardian",
    "climate-hero": "climate-city",
    "preparedness-expert": "emergency-kit",
    "wildlife-friend": "wildlife-explorer",
}
NATURE_BADGE_VISITS = 3
CHAMPION_LEVEL = 5

ARTICLE_READ_XP = 5
SIMULATION_XP = 10


def total_xp(profile):
    """Lifetime XP. Profile.xp resets on level-up; level n needs n*100 XP."""
    lvl = profile.level
    return 50 * lvl * (lvl - 1) + profile.xp


def grant_badge(user, slug):
    badge = Badge.objects.filter(slug=slug).first()
    if not badge:
        return None
    _, created = UserBadge.objects.get_or_create(user=user, badge=badge)
    return badge.name if created else None


def award_badges(user):
    """Grant every badge the user now qualifies for. Returns new badge names."""
    from apps.games.models import GameScore
    from apps.nature.models import LocationVisit

    earned = set(UserBadge.objects.filter(user=user).values_list("badge__slug", flat=True))
    wins = set(GameScore.objects.filter(user=user, success=True).values_list("game__slug", flat=True))
    new = []
    for badge_slug, game_slug in GAME_BADGES.items():
        if badge_slug not in earned and game_slug in wins:
            new.append(grant_badge(user, badge_slug))
    if "nature-explorer" not in earned and LocationVisit.objects.filter(user=user).count() >= NATURE_BADGE_VISITS:
        new.append(grant_badge(user, "nature-explorer"))
    if "eco-champion" not in earned and user.profile.level >= CHAMPION_LEVEL:
        new.append(grant_badge(user, "eco-champion"))
    return [n for n in new if n]


def record_game_result(user, game, payload):
    """Store a finished game. XP is paid once per game per day."""
    from apps.games.models import GameScore, GameSession

    try:
        raw_score = int(payload.get("score", 0))
    except (TypeError, ValueError):
        raw_score = 0
    score = max(0, min(raw_score, game.max_score))
    success = bool(payload.get("success", score > 0))

    today = timezone.localdate()
    already_paid = GameScore.objects.filter(
        user=user, game=game, created_at__date=today, xp_awarded__gt=0
    ).exists()
    if already_paid:
        xp_awarded = 0
    else:
        xp_awarded = game.xp_reward if success else max(5, game.xp_reward // 4)

    session = None
    session_id = payload.get("session_id")
    if session_id:
        session = GameSession.objects.filter(id=session_id, user=user, game=game).first()
        if session:
            session.completed = True
            session.finished_at = timezone.now()
            session.save(update_fields=["completed", "finished_at"])

    GameScore.objects.create(user=user, game=game, session=session,
                             score=score, xp_awarded=xp_awarded, success=success)
    if xp_awarded:
        user.profile.add_xp(xp_awarded)
    return {
        "ok": True, "score": score, "xp_awarded": xp_awarded,
        "daily_cap_reached": already_paid,
        "total_xp": user.profile.xp, "level": user.profile.level,
        "new_badges": award_badges(user),
        "completed_challenges": auto_complete_challenges(user),
    }


def _done_today(user, challenge):
    """Has the user really done what this challenge asks, today?"""
    from apps.games.models import GameScore
    from apps.learning.models import ArticleProgress, QuizAttempt
    from apps.nature.models import LocationVisit
    from apps.simulations.models import SimulationRun

    today = timezone.localdate()
    slug, kind = challenge.slug, challenge.kind
    wins = GameScore.objects.filter(user=user, success=True, created_at__date=today)
    runs = SimulationRun.objects.filter(user=user, created_at__date=today)

    specific = {
        "play-recycling-sort": lambda: wins.filter(game__slug="recycling-sort").exists(),
        "finish-water-saver": lambda: wins.filter(game__slug="water-saver").exists(),
        "learn-earthquake-safety": lambda: runs.filter(simulation__slug="earthquake").exists(),
        "discover-national-park": lambda: LocationVisit.objects.filter(
            user=user, location__kind="national_park", visited_at__date=today).exists(),
        "earn-100-xp": lambda: total_xp(user.profile) >= 100,
        "complete-eco-quiz": lambda: wins.filter(game__slug="eco-quiz").exists()
        or QuizAttempt.objects.filter(user=user, created_at__date=today).exists(),
    }
    if slug in specific:
        return specific[slug]()
    generic = {
        "game": lambda: wins.exists(),
        "simulation": lambda: runs.exists(),
        "quiz": lambda: QuizAttempt.objects.filter(user=user, created_at__date=today).exists(),
        "learning": lambda: ArticleProgress.objects.filter(user=user, completed_at__date=today).exists(),
        "nature": lambda: LocationVisit.objects.filter(user=user, visited_at__date=today).exists(),
        "xp": lambda: False,
    }
    return generic.get(kind, lambda: False)()


def complete_challenge(user, challenge):
    """Returns (status, xp). status: completed | already | not_eligible."""
    today = timezone.localdate()
    existing = UserChallenge.objects.filter(user=user, challenge=challenge, assigned_date=today).first()
    if existing and existing.completed:
        return "already", 0
    if not _done_today(user, challenge):
        return "not_eligible", 0
    uc = existing or UserChallenge.objects.create(user=user, challenge=challenge, assigned_date=today)
    uc.completed = True
    uc.completed_at = timezone.now()
    uc.save(update_fields=["completed", "completed_at"])
    user.profile.add_xp(challenge.xp_reward)
    return "completed", challenge.xp_reward


def auto_complete_challenges(user):
    """Complete every active challenge whose activity is already done today."""
    names = []
    for challenge in Challenge.objects.filter(is_active=True):
        status, _ = complete_challenge(user, challenge)
        if status == "completed":
            names.append(challenge.title)
    return names


def daily_challenge():
    """One challenge per calendar day, the same for every visitor."""
    pool = list(Challenge.objects.filter(is_active=True, is_daily=True).order_by("id"))
    if not pool:
        return None
    return pool[timezone.localdate().toordinal() % len(pool)]
