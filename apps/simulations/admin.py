from django.contrib import admin
from .models import Simulation, SimulationRun


@admin.register(Simulation)
class SimulationAdmin(admin.ModelAdmin):
    list_display = ("title", "sim_type", "is_active", "order")
    list_filter = ("sim_type", "is_active")
    search_fields = ("title", "summary")
    prepopulated_fields = {"slug": ("title",)}


@admin.register(SimulationRun)
class SimulationRunAdmin(admin.ModelAdmin):
    list_display = ("user", "simulation", "xp_awarded", "created_at")
    list_filter = ("simulation",)
    search_fields = ("user__username",)
    readonly_fields = ("created_at",)
