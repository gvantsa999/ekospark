from django.test import TestCase
from django.urls import reverse


class HomePageTests(TestCase):
    def test_home_page_loads(self):
        response = self.client.get(reverse("core:home"))
        self.assertEqual(response.status_code, 200)

    def test_explore_page_loads(self):
        response = self.client.get(reverse("core:explore"))
        self.assertEqual(response.status_code, 200)

    def test_leaderboard_page_loads(self):
        response = self.client.get(reverse("core:leaderboard"))
        self.assertEqual(response.status_code, 200)

    def test_about_page_loads(self):
        response = self.client.get(reverse("core:about"))
        self.assertEqual(response.status_code, 200)


class UrlResolutionTests(TestCase):
    def test_key_urls_resolve(self):
        for name in [
            "core:home", "games:list", "simulations:list", "learning:list",
            "nature:list", "disasters:list", "gamification:list",
            "accounts:login", "accounts:signup",
        ]:
            response = self.client.get(reverse(name))
            self.assertIn(response.status_code, (200, 302))
