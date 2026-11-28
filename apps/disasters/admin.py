from django.contrib import admin
from .models import NaturalDisaster


@admin.register(NaturalDisaster)
class NaturalDisasterAdmin(admin.ModelAdmin):
    list_display = ("title", "kind")
    list_filter = ("kind",)
    search_fields = ("title", "what_is_it")
    prepopulated_fields = {"slug": ("title",)}
