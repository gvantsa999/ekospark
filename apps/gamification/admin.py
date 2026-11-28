from django.contrib import admin
from .models import Badge, UserBadge, Challenge, UserChallenge, Achievement, UserAchievement, UserProgress


@admin.register(Badge)
class BadgeAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "icon")
    search_fields = ("name",)


@admin.register(UserBadge)
class UserBadgeAdmin(admin.ModelAdmin):
    list_display = ("user", "badge", "earned_at")
    list_filter = ("badge",)
    readonly_fields = ("earned_at",)


@admin.register(Challenge)
class ChallengeAdmin(admin.ModelAdmin):
    list_display = ("title", "kind", "xp_reward", "is_daily", "is_active")
    list_filter = ("kind", "is_daily", "is_active")
    prepopulated_fields = {"slug": ("title",)}


@admin.register(UserChallenge)
class UserChallengeAdmin(admin.ModelAdmin):
    list_display = ("user", "challenge", "assigned_date", "completed")
    list_filter = ("completed", "assigned_date")


@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ("name", "xp_threshold")


@admin.register(UserAchievement)
class UserAchievementAdmin(admin.ModelAdmin):
    list_display = ("user", "achievement", "earned_at")
    readonly_fields = ("earned_at",)


@admin.register(UserProgress)
class UserProgressAdmin(admin.ModelAdmin):
    list_display = ("user", "games_played", "simulations_run", "articles_read", "quizzes_completed", "locations_discovered")
    readonly_fields = ("updated_at",)
