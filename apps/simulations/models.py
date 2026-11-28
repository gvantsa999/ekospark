from django.conf import settings
from django.db import models
from django.urls import reverse


class Simulation(models.Model):
    TYPE_CHOICES = [
        ("earthquake", "Earthquake"),
        ("flood", "Flood"),
        ("wildfire", "Wildfire"),
        ("landslide", "Landslide"),
        ("drought", "Drought"),
        ("climate", "Climate Change"),
    ]

    slug = models.SlugField(max_length=100, unique=True, db_index=True)
    sim_type = models.CharField(max_length=20, choices=TYPE_CHOICES, unique=True)
    title = models.CharField(max_length=150)
    summary = models.CharField(max_length=280, blank=True)
    description = models.TextField(blank=True)
    safety_tips = models.TextField(blank=True)
    icon = models.CharField(max_length=10, default="🌋")
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ["order", "title"]

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("simulations:run", args=[self.slug])


class SimulationRun(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="simulation_runs")
    simulation = models.ForeignKey(Simulation, on_delete=models.CASCADE, related_name="runs")
    parameters = models.JSONField(default=dict, blank=True)
    outcome_summary = models.CharField(max_length=280, blank=True)
    xp_awarded = models.PositiveIntegerField(default=10)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["user", "simulation"])]

    def __str__(self):
        return f"{self.user.username} ran {self.simulation.title}"
