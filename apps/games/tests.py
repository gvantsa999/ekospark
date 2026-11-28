import json

from django.contrib.auth.models import User
from django.test import TestCase
from django.urls import reverse

from .models import GameCategory, Game, GameScore


class GameModelTests(TestCase):
    def setUp(self):
        self.category = GameCategory.objects.create(name="Sorting", slug="sorting")
        self.game = Game.objects.create(
            category=self.category, slug="recycling-sort", title="Recycling Sort",
            xp_reward=25, max_score=100,
        )

    def test_game_list_page_loads(self):
        response = self.client.get(reverse("games:list"))
        self.assertEqual(response.status_code, 200)

    def test_play_page_loads_for_anonymous_user(self):
        response = self.client.get(reverse("games:play", args=[self.game.slug]))
        self.assertEqual(response.status_code, 200)

    def test_complete_game_requires_login(self):
        response = self.client.post(
            reverse("games:complete", args=[self.game.slug]),
            data=json.dumps({"score": 999}), content_type="application/json",
        )
        self.assertEqual(response.status_code, 302)  # redirected to login

    def test_complete_game_clamps_score_server_side(self):
        User.objects.create_user(username="scorer", password="pass12345")
        self.client.login(username="scorer", password="pass12345")
        response = self.client.post(
            reverse("games:complete", args=[self.game.slug]),
            data=json.dumps({"score": 99999, "success": True}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["score"], self.game.max_score)  # clamped, never trusts raw client value
        score_obj = GameScore.objects.get(game=self.game)
        self.assertEqual(score_obj.score, self.game.max_score)
