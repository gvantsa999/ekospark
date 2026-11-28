from django.conf import settings
from django.db import models
from django.urls import reverse
from django.utils import timezone


class Badge(models.Model):
    slug = models.SlugField(max_length=100, unique=True)
    name = models.CharField(max_length=150)
    description = models.CharField(max_length=280, blank=True)
    icon = models.CharField(max_length=10, default="🏅")

    def __str__(self):
        return self.name


class UserBadge(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="badges")
    badge = models.ForeignKey(Badge, on_delete=models.CASCADE, related_name="user_badges")
    earned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "badge")
        ordering = ["-earned_at"]

    def __str__(self):
        return f"{self.user.username} earned {self.badge.name}"


class Challenge(models.Model):
    KIND_CHOICES = [
        ("game", "Play a game"),
        ("simulation", "Run a simulation"),
        ("quiz", "Answer a quiz"),
        ("nature", "Discover a nature location"),
        ("learning", "Read an article"),
        ("xp", "Earn total XP"),
    ]

    slug = models.SlugField(max_length=100, unique=True, db_index=True)
    title = models.CharField(max_length=200)
    description = models.CharField(max_length=280, blank=True)
    kind = models.CharField(max_length=20, choices=KIND_CHOICES, default="game")
    xp_reward = models.PositiveIntegerField(default=25)
    icon = models.CharField(max_length=10, default="🎯")
    is_daily = models.BooleanField(default=True, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ["title"]

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("gamification:list")


class UserChallenge(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="challenges")
    challenge = models.ForeignKey(Challenge, on_delete=models.CASCADE, related_name="user_challenges")
    completed = models.BooleanField(default=False, db_index=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    assigned_date = models.DateField(default=timezone.now, db_index=True)

    class Meta:
        unique_together = ("user", "challenge", "assigned_date")
        ordering = ["-assigned_date"]

    def __str__(self):
        return f"{self.user.username} - {self.challenge.title}"


class Achievement(models.Model):
    slug = models.SlugField(max_length=100, unique=True)
    name = models.CharField(max_length=150)
    description = models.CharField(max_length=280, blank=True)
    icon = models.CharField(max_length=10, default="🌟")
    xp_threshold = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["xp_threshold"]

    def __str__(self):
        return self.name


class UserAchievement(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="achievements")
    achievement = models.ForeignKey(Achievement, on_delete=models.CASCADE, related_name="user_achievements")
    earned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "achievement")

    def __str__(self):
        return f"{self.user.username} - {self.achievement.name}"


class UserProgress(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="progress")
    games_played = models.PositiveIntegerField(default=0)
    simulations_run = models.PositiveIntegerField(default=0)
    articles_read = models.PositiveIntegerField(default=0)
    quizzes_completed = models.PositiveIntegerField(default=0)
    locations_discovered = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Progress for {self.user.username}"
