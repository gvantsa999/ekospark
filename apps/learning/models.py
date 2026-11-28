from django.conf import settings
from django.db import models
from django.urls import reverse


class LearningTopic(models.Model):
    slug = models.SlugField(max_length=100, unique=True, db_index=True)
    title = models.CharField(max_length=150)
    icon = models.CharField(max_length=10, default="📘")
    description = models.CharField(max_length=280, blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "title"]

    def __str__(self):
        return self.title


class Article(models.Model):
    topic = models.ForeignKey(LearningTopic, on_delete=models.CASCADE, related_name="articles",
                               help_text="სტატიის კატეგორია/თემა.")
    slug = models.SlugField(max_length=150, unique=True, db_index=True)
    title = models.CharField(max_length=200)
    summary = models.CharField(max_length=280, blank=True)
    body = models.TextField(blank=True)
    cover_image = models.ImageField(upload_to="articles/", blank=True, null=True)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
                                related_name="articles")
    reading_minutes = models.PositiveSmallIntegerField(default=3)
    published = models.BooleanField(default=True, db_index=True)
    featured = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-featured", "-created_at", "title"]

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("learning:article", args=[self.slug])


class Quiz(models.Model):
    topic = models.ForeignKey(LearningTopic, on_delete=models.CASCADE, related_name="quizzes")
    slug = models.SlugField(max_length=150, unique=True, db_index=True)
    title = models.CharField(max_length=200)
    xp_reward = models.PositiveIntegerField(default=15)

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("learning:quiz", args=[self.slug])


class Question(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name="questions")
    text = models.CharField(max_length=300)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.text[:60]


class Answer(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="answers")
    text = models.CharField(max_length=200)
    is_correct = models.BooleanField(default=False)

    def __str__(self):
        return self.text


class ArticleProgress(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="article_progress")
    article = models.ForeignKey(Article, on_delete=models.CASCADE, related_name="progress")
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "article")

    def __str__(self):
        return f"{self.user.username} read {self.article.title}"


class QuizAttempt(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="quiz_attempts")
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name="attempts")
    correct = models.PositiveIntegerField(default=0)
    total = models.PositiveIntegerField(default=0)
    xp_awarded = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.username}: {self.correct}/{self.total} on {self.quiz.title}"
