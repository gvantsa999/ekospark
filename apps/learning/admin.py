from django.contrib import admin
from django.utils.html import format_html
from .models import LearningTopic, Article, Quiz, Question, Answer, ArticleProgress


@admin.register(LearningTopic)
class LearningTopicAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "order")
    search_fields = ("title",)


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ("thumbnail", "title", "topic", "author", "published", "featured", "reading_minutes", "created_at")
    list_filter = ("topic", "published", "featured")
    list_editable = ("published", "featured")
    search_fields = ("title", "summary", "body")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("image_preview", "created_at", "updated_at")
    actions = ["make_published", "make_unpublished", "make_featured", "make_unfeatured"]
    fieldsets = (
        (None, {"fields": ("topic", "title", "slug", "author")}),
        ("კონტენტი", {"fields": ("summary", "body", "reading_minutes")}),
        ("ფოტო", {"fields": ("cover_image", "image_preview")}),
        ("სტატუსი", {"fields": ("published", "featured", "created_at", "updated_at")}),
    )

    @admin.display(description="ფოტო")
    def thumbnail(self, obj):
        if obj.cover_image:
            return format_html('<img src="{}" style="height:40px;width:60px;object-fit:cover;border-radius:6px;">', obj.cover_image.url)
        return "-"

    @admin.display(description="გადახედვა")
    def image_preview(self, obj):
        if obj.cover_image:
            return format_html('<img src="{}" style="max-height:220px;border-radius:8px;">', obj.cover_image.url)
        return "ფოტო არ არის ატვირთული"

    @admin.action(description="მონიშნულის გამოქვეყნება")
    def make_published(self, request, queryset):
        queryset.update(published=True)

    @admin.action(description="მონიშნულის მალვა (Unpublish)")
    def make_unpublished(self, request, queryset):
        queryset.update(published=False)

    @admin.action(description="მონიშნულის გამორჩევა (Feature)")
    def make_featured(self, request, queryset):
        queryset.update(featured=True)

    @admin.action(description="გამორჩევის მოხსნა")
    def make_unfeatured(self, request, queryset):
        queryset.update(featured=False)

    def save_model(self, request, obj, form, change):
        if not obj.author_id and not change:
            obj.author = request.user
        super().save_model(request, obj, form, change)


class AnswerInline(admin.TabularInline):
    model = Answer
    extra = 2


class QuestionInline(admin.StackedInline):
    model = Question
    extra = 1


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ("title", "topic", "xp_reward")
    prepopulated_fields = {"slug": ("title",)}
    inlines = [QuestionInline]


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ("text", "quiz", "order")
    inlines = [AnswerInline]


@admin.register(Answer)
class AnswerAdmin(admin.ModelAdmin):
    list_display = ("text", "question", "is_correct")
    list_filter = ("is_correct",)


@admin.register(ArticleProgress)
class ArticleProgressAdmin(admin.ModelAdmin):
    list_display = ("user", "article", "completed_at")
    readonly_fields = ("completed_at",)
