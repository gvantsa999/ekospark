from django.contrib.auth.models import User
from django.test import TestCase
from django.urls import reverse

from .models import Profile


class ProfileCreationTests(TestCase):
    def test_profile_created_on_user_creation(self):
        user = User.objects.create_user(username="tester", password="pass12345")
        self.assertTrue(Profile.objects.filter(user=user).exists())

    def test_add_xp_levels_up(self):
        user = User.objects.create_user(username="leveler", password="pass12345")
        profile = user.profile
        self.assertEqual(profile.level, 1)
        profile.add_xp(150)  # more than level 1's 100 XP requirement
        profile.refresh_from_db()
        self.assertGreaterEqual(profile.level, 2)


class SignupFlowTests(TestCase):
    def test_signup_creates_user_and_redirects_to_onboarding(self):
        response = self.client.post(reverse("accounts:signup"), {
            "username": "newexplorer",
            "password1": "SuperSecret123",
            "password2": "SuperSecret123",
        })
        self.assertEqual(response.status_code, 302)
        self.assertTrue(User.objects.filter(username="newexplorer").exists())

    def test_login_page_loads(self):
        response = self.client.get(reverse("accounts:login"))
        self.assertEqual(response.status_code, 200)
