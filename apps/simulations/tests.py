from django.test import TestCase
from django.urls import reverse

from .models import Simulation


class SimulationAccessTests(TestCase):
    def setUp(self):
        self.sim = Simulation.objects.create(
            slug="flood", sim_type="flood", title="Flood",
        )

    def test_simulation_list_loads(self):
        response = self.client.get(reverse("simulations:list"))
        self.assertEqual(response.status_code, 200)

    def test_simulation_run_page_loads(self):
        response = self.client.get(reverse("simulations:run", args=[self.sim.slug]))
        self.assertEqual(response.status_code, 200)
