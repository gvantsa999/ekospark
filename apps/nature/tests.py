from django.test import TestCase
from django.urls import reverse

from .models import NatureLocation


class NatureAccessTests(TestCase):
    def setUp(self):
        self.loc = NatureLocation.objects.create(
            slug="black-sea", name="Black Sea", kind="sea",
        )

    def test_nature_list_loads(self):
        response = self.client.get(reverse("nature:list"))
        self.assertEqual(response.status_code, 200)

    def test_nature_detail_loads(self):
        response = self.client.get(reverse("nature:detail", args=[self.loc.slug]))
        self.assertEqual(response.status_code, 200)

    def test_nature_filter_by_kind(self):
        response = self.client.get(reverse("nature:list") + "?kind=sea")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Black Sea")
