from django.conf import settings
from django.db import models
from django.urls import reverse


class Profile(models.Model):
    EXPLORER_CHOICES = [
        ("nature", "Nature Explorer"),
        ("climate", "Climate Hero"),
        ("adventure", "Adventure Learner"),
        ("disaster", "Disaster Ready"),
    ]
    AVATAR_CHOICES = [
        ("fox", "Fox"),
        ("bear", "Bear"),
        ("eagle", "Eagle"),
        ("trout", "Trout"),
        ("wolf", "Wolf"),
    ]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    explorer_type = models.CharField(max_length=20, choices=EXPLORER_CHOICES, blank=True)
    avatar = models.CharField(max_length=20, choices=AVATAR_CHOICES, default="fox")
    xp = models.PositiveIntegerField(default=0, db_index=True)
    level = models.PositiveIntegerField(default=1, db_index=True)
    bio = models.CharField(max_length=280, blank=True)
    onboarded = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-xp"]

    def __str__(self):
        return f"{self.user.username} profile (Lv.{self.level})"

    def get_absolute_url(self):
        return reverse("accounts:profile")

    def xp_for_next_level(self):
        return self.level * 100

    def add_xp(self, amount: int):
        """Server-side authoritative XP + level progression."""
        amount = max(0, int(amount))
        self.xp += amount
        while self.xp >= self.xp_for_next_level():
            self.xp -= self.xp_for_next_level()
            self.level += 1
        self.save(update_fields=["xp", "level", "updated_at"])
