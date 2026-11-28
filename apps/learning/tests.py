from django.contrib.auth.models import User
from django.test import TestCase
from django.urls import reverse

from .models import LearningTopic, Article, Quiz, Question, Answer


class LearningAccessTests(TestCase):
    def setUp(self):
        self.topic = LearningTopic.objects.create(slug="nature", title="Nature")
        self.article = Article.objects.create(
            topic=self.topic, slug="why-nature", title="Why Nature Matters",
        )
        self.quiz = Quiz.objects.create(topic=self.topic, slug="nature-quiz", title="Nature Quiz", xp_reward=20)
        self.question = Question.objects.create(quiz=self.quiz, text="Sample question?")
        self.correct = Answer.objects.create(question=self.question, text="Right", is_correct=True)
        Answer.objects.create(question=self.question, text="Wrong", is_correct=False)

    def test_learning_list_loads(self):
        response = self.client.get(reverse("learning:list"))
        self.assertEqual(response.status_code, 200)

    def test_article_detail_loads(self):
        response = self.client.get(reverse("learning:article", args=[self.article.slug]))
        self.assertEqual(response.status_code, 200)

    def test_quiz_detail_loads(self):
        response = self.client.get(reverse("learning:quiz", args=[self.quiz.slug]))
        self.assertEqual(response.status_code, 200)

    def test_quiz_submit_awards_partial_xp(self):
        import json
        User.objects.create_user(username="learner", password="pass12345")
        self.client.login(username="learner", password="pass12345")
        response = self.client.post(
            reverse("learning:quiz_submit", args=[self.quiz.slug]),
            data=json.dumps({"answers": {str(self.question.id): str(self.correct.id)}}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["correct"], 1)
        self.assertEqual(data["xp_awarded"], self.quiz.xp_reward)
