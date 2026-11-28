from django.db import models
from django.urls import reverse


class NaturalDisaster(models.Model):
    KIND_CHOICES = [
        ("earthquake", "Earthquake"),
        ("flood", "Flood"),
        ("wildfire", "Wildfire"),
        ("landslide", "Landslide"),
        ("drought", "Drought"),
    ]

    slug = models.SlugField(max_length=100, unique=True, db_index=True)
    kind = models.CharField(max_length=20, choices=KIND_CHOICES, unique=True)
    title = models.CharField(max_length=150)
    what_is_it = models.TextField(blank=True)
    why_it_happens = models.TextField(blank=True)
    warning_signs = models.TextField(blank=True)
    what_to_do = models.TextField(blank=True)
    what_not_to_do = models.TextField(blank=True)
    preparedness = models.TextField(blank=True)
    icon = models.CharField(max_length=10, default="⚠️")

    class Meta:
        ordering = ["title"]

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("disasters:detail", args=[self.slug])
