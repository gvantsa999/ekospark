from django.conf import settings
from django.db import models
from django.urls import reverse


class GameCategory(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)
    icon = models.CharField(max_length=10, default="🌿")
    description = models.CharField(max_length=280, blank=True)

    class Meta:
        verbose_name_plural = "Game categories"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Game(models.Model):
    DIFFICULTY_CHOICES = [("easy", "Easy"), ("medium", "Medium"), ("hard", "Hard")]

    category = models.ForeignKey(GameCategory, on_delete=models.CASCADE, related_name="games")
    slug = models.SlugField(max_length=100, unique=True, db_index=True)
    title = models.CharField(max_length=150)
    subtitle = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    instructions = models.TextField(blank=True)
    educational_note = models.TextField(blank=True)
    difficulty = models.CharField(max_length=10, choices=DIFFICULTY_CHOICES, default="easy")
    xp_reward = models.PositiveIntegerField(default=20)
    max_score = models.PositiveIntegerField(default=100)
    icon = models.CharField(max_length=10, default="🎮")
    is_active = models.BooleanField(default=True, db_index=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", "title"]

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("games:play", args=[self.slug])


class GameSession(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="game_sessions")
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name="sessions")
    started_at = models.DateTimeField(auto_now_add=True, db_index=True)
    finished_at = models.DateTimeField(null=True, blank=True)
    completed = models.BooleanField(default=False)

    class Meta:
        ordering = ["-started_at"]
        indexes = [models.Index(fields=["user", "game"])]

    def __str__(self):
        return f"{self.user.username} - {self.game.title} ({self.started_at:%Y-%m-%d})"


class GameScore(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="game_scores")
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name="scores")
    session = models.ForeignKey(GameSession, on_delete=models.SET_NULL, null=True, blank=True, related_name="score")
    score = models.PositiveIntegerField(default=0)
    xp_awarded = models.PositiveIntegerField(default=0)
    success = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-score", "-created_at"]
        indexes = [models.Index(fields=["game", "-score"])]

    def __str__(self):
        return f"{self.user.username}: {self.score} on {self.game.title}"
