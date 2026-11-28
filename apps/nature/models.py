from django.conf import settings
from django.db import models
from django.urls import reverse
from django.utils import timezone


class NatureLocation(models.Model):
    KIND_CHOICES = [
        ("mountain", "Mountain"),
        ("forest", "Forest"),
        ("river", "River"),
        ("lake", "Lake"),
        ("sea", "Sea"),
        ("national_park", "National Park"),
        ("protected_area", "Protected Area"),
        ("wildlife", "Wildlife"),
    ]

    slug = models.SlugField(max_length=150, unique=True, db_index=True)
    name = models.CharField(max_length=200)
    region = models.CharField(max_length=120, blank=True, db_index=True)
    kind = models.CharField(max_length=20, choices=KIND_CHOICES, default="forest", db_index=True)
    description = models.TextField(blank=True)
    ecosystem = models.CharField(max_length=280, blank=True)
    wildlife = models.CharField(max_length=280, blank=True)
    importance = models.TextField(blank=True)
    icon = models.CharField(max_length=10, default="🏞️")
    image = models.ImageField(upload_to="nature/", blank=True, null=True,
                               help_text="სასურველია საქართველოს ბუნების რეალური ფოტო.")
    image_credit = models.CharField(max_length=200, blank=True,
                                     help_text="ფოტოს წყარო/ავტორი, საჭიროების შემთხვევაში.")
    is_featured = models.BooleanField(default=False, db_index=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.region})"

    def get_absolute_url(self):
        return reverse("nature:detail", args=[self.slug])


class LocationVisit(models.Model):
    """Records that a signed-in user opened a location page (feeds badges and challenges)."""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="location_visits")
    location = models.ForeignKey(NatureLocation, on_delete=models.CASCADE, related_name="visits")
    visited_at = models.DateTimeField(default=timezone.now, db_index=True)

    class Meta:
        unique_together = ("user", "location")

    def __str__(self):
        return f"{self.user.username} visited {self.location.name}"
