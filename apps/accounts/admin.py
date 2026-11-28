from django.contrib import admin
from .models import Profile


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "user_email", "user_active", "explorer_type", "avatar", "xp", "level",
                     "games_completed", "badges_count", "achievements_count", "onboarded", "created_at")
    list_filter = ("explorer_type", "avatar", "onboarded", "user__is_active")
    search_fields = ("user__username", "user__email")
    ordering = ("-xp",)
    readonly_fields = ("created_at", "updated_at", "games_completed", "badges_count", "achievements_count",
                        "challenge_progress")

    @admin.display(description="ელ. ფოსტა")
    def user_email(self, obj):
        return obj.user.email

    @admin.display(description="აქტიური", boolean=True)
    def user_active(self, obj):
        return obj.user.is_active

    @admin.display(description="დასრულებული თამაშები")
    def games_completed(self, obj):
        return obj.user.game_scores.filter(success=True).count()

    @admin.display(description="ბეჯები")
    def badges_count(self, obj):
        return obj.user.badges.count()

    @admin.display(description="მიღწევები")
    def achievements_count(self, obj):
        return obj.user.achievements.count()

    @admin.display(description="გამოწვევების პროგრესი")
    def challenge_progress(self, obj):
        total = obj.user.challenges.count()
        done = obj.user.challenges.filter(completed=True).count()
        return f"{done}/{total}"
