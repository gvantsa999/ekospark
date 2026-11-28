from django.test import TestCase
from django.urls import reverse


class PreparednessPagesTests(TestCase):
    def test_pages_load(self):
        for name in ["preparedness:hub", "preparedness:evacuation", "preparedness:family", "preparedness:map"]:
            self.assertEqual(self.client.get(reverse(name)).status_code, 200, name)

    def test_footer_credit_is_on_every_page(self):
        credit = "განხორციელებულია „კლიმატის ელჩების“ მიერ გარემოსდაცვითი ინფორმაციისა და განათლების ცენტრის მხარდაჭერით."
        for name in ["core:home", "core:about", "games:list", "preparedness:map", "disasters:list"]:
            self.assertContains(self.client.get(reverse(name)), credit, msg_prefix=name)

    def test_map_states_it_is_educational_and_not_live(self):
        self.assertContains(self.client.get(reverse("preparedness:map")), "რეალურ დროში გაფრთხილებებს")
