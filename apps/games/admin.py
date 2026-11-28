from django.contrib import admin
from .models import GameCategory, Game, GameSession, GameScore


@admin.register(GameCategory)
class GameCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "icon")
    prepopulated_fields = {"slug": ("name",)}
    search_fields = ("name",)


@admin.register(Game)
class GameAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "difficulty", "xp_reward", "is_active", "order")
    list_filter = ("category", "difficulty", "is_active")
    search_fields = ("title", "description")
    prepopulated_fields = {"slug": ("title",)}
    ordering = ("order", "title")
    fieldsets = (
        (None, {"fields": ("category", "title", "slug", "subtitle", "icon")}),
        ("Content", {"fields": ("description", "instructions", "educational_note")}),
        ("Gameplay", {"fields": ("difficulty", "xp_reward", "max_score", "is_active", "order")}),
    )


@admin.register(GameSession)
class GameSessionAdmin(admin.ModelAdmin):
    list_display = ("user", "game", "started_at", "finished_at", "completed")
    list_filter = ("completed", "game")
    search_fields = ("user__username",)
    readonly_fields = ("started_at",)


@admin.register(GameScore)
class GameScoreAdmin(admin.ModelAdmin):
    list_display = ("user", "game", "score", "xp_awarded", "success", "created_at")
    list_filter = ("game", "success")
    search_fields = ("user__username",)
    readonly_fields = ("created_at",)
    ordering = ("-created_at",)
