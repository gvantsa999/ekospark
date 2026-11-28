from django.test import TestCase
from django.urls import reverse

from .models import NaturalDisaster


class DisasterAccessTests(TestCase):
    def setUp(self):
        self.disaster = NaturalDisaster.objects.create(slug="earthquake", kind="earthquake", title="Earthquake")

    def test_disaster_list_loads(self):
        response = self.client.get(reverse("disasters:list"))
        self.assertEqual(response.status_code, 200)

    def test_disaster_detail_loads(self):
        response = self.client.get(reverse("disasters:detail", args=[self.disaster.slug]))
        self.assertEqual(response.status_code, 200)
