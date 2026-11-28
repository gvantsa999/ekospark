import json

from django.contrib.auth.decorators import login_required
from django.db.models import Prefetch, Q
from django.http import JsonResponse, HttpResponseBadRequest
from django.shortcuts import render, get_object_or_404
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_protect

from django.utils import timezone

from .models import LearningTopic, Article, Quiz, ArticleProgress, QuizAttempt


def topic_list(request):
    published_articles = Article.objects.filter(published=True).select_related("author")
    topics = LearningTopic.objects.prefetch_related(
        Prefetch("articles", queryset=published_articles), "quizzes",
    )
    featured_articles = published_articles.filter(featured=True)[:3]
    return render(request, "learning/list.html", {"topics": topics, "featured_articles": featured_articles})


def article_detail(request, slug):
    qs = Article.objects.select_related("topic", "author")
    if not (request.user.is_authenticated and request.user.is_staff):
        qs = qs.filter(published=True)
    article = get_object_or_404(qs, slug=slug)
    if request.user.is_authenticated:
        _, first_read = ArticleProgress.objects.get_or_create(user=request.user, article=article)
        if first_read:
            from apps.gamification.services import ARTICLE_READ_XP, auto_complete_challenges
            request.user.profile.add_xp(ARTICLE_READ_XP)
            auto_complete_challenges(request.user)
    return render(request, "learning/article.html", {"article": article})


def quiz_detail(request, slug):
    quiz = get_object_or_404(Quiz.objects.prefetch_related("questions__answers"), slug=slug)
    return render(request, "learning/quiz.html", {"quiz": quiz})


@login_required
@require_POST
@csrf_protect
def quiz_submit(request, slug):
    quiz = get_object_or_404(Quiz.objects.prefetch_related("questions__answers"), slug=slug)
    try:
        payload = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return HttpResponseBadRequest("invalid json")

    answers = payload.get("answers", {})  # {question_id: answer_id}
    total = quiz.questions.count()
    correct = 0
    for question in quiz.questions.all():
        chosen_id = answers.get(str(question.id))
        if chosen_id is None:
            continue
        correct_answer = question.answers.filter(is_correct=True).first()
        if correct_answer and str(correct_answer.id) == str(chosen_id):
            correct += 1

    ratio = correct / total if total else 0
    xp_awarded = round(quiz.xp_reward * ratio)
    already = QuizAttempt.objects.filter(
        user=request.user, quiz=quiz, created_at__date=timezone.localdate(), xp_awarded__gt=0
    ).exists()
    if already:
        xp_awarded = 0  # one paid attempt per quiz per day
    QuizAttempt.objects.create(user=request.user, quiz=quiz, correct=correct, total=total, xp_awarded=xp_awarded)
    if xp_awarded:
        request.user.profile.add_xp(xp_awarded)
    from apps.gamification.services import auto_complete_challenges
    return JsonResponse({
        "ok": True, "correct": correct, "total": total, "xp_awarded": xp_awarded,
        "daily_cap_reached": already, "completed_challenges": auto_complete_challenges(request.user),
    })
