import json

from django.contrib.auth.models import User
from django.test import TestCase
from django.urls import reverse

from apps.games.models import Game, GameCategory
from apps.gamification.models import Badge, Challenge
from apps.gamification.services import daily_challenge


class XPRulesTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="eko", password="pass12345")
        self.client.login(username="eko", password="pass12345")
        cat = GameCategory.objects.create(name="Sorting", slug="sorting")
        self.game = Game.objects.create(category=cat, slug="recycling-sort", title="Recycling",
                                        xp_reward=25, max_score=100)
        Badge.objects.create(slug="recycling-master", name="Recycling master")
        self.challenge = Challenge.objects.create(slug="play-recycling-sort", title="Play recycling",
                                                  kind="game", xp_reward=20)

    def _finish(self):
        return self.client.post(reverse("games:complete", args=[self.game.slug]),
                                data=json.dumps({"score": 80, "success": True}),
                                content_type="application/json").json()

    def test_game_xp_is_paid_once_per_day(self):
        first, second = self._finish(), self._finish()
        self.assertEqual(first["xp_awarded"], 25)
        self.assertEqual(second["xp_awarded"], 0)
        self.assertTrue(second["daily_cap_reached"])

    def test_winning_a_game_awards_its_badge_and_completes_matching_challenge(self):
        data = self._finish()
        self.assertIn("Recycling master", data["new_badges"])
        self.assertIn("Play recycling", data["completed_challenges"])

    def test_challenge_cannot_be_completed_without_the_activity(self):
        response = self.client.post(reverse("gamification:complete", args=[self.challenge.slug]))
        self.assertEqual(response.status_code, 409)
        self.user.profile.refresh_from_db()
        self.assertEqual(self.user.profile.xp, 0)

    def test_daily_challenge_is_stable_within_a_day(self):
        Challenge.objects.create(slug="b", title="B", kind="game")
        self.assertEqual(daily_challenge().pk, daily_challenge().pk)
