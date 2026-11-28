from django.contrib import admin
from django.utils.html import format_html
from .models import NatureLocation


@admin.register(NatureLocation)
class NatureLocationAdmin(admin.ModelAdmin):
    list_display = ("thumbnail", "name", "region", "kind", "is_featured")
    list_filter = ("kind", "region", "is_featured")
    list_editable = ("is_featured",)
    search_fields = ("name", "region", "description")
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = ("image_preview",)
    fieldsets = (
        (None, {"fields": ("name", "slug", "region", "kind", "icon", "is_featured")}),
        ("ფოტო", {"fields": ("image", "image_preview", "image_credit")}),
        ("აღწერა", {"fields": ("description", "ecosystem", "wildlife", "importance")}),
    )

    @admin.display(description="ფოტო")
    def thumbnail(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="height:40px;width:60px;object-fit:cover;border-radius:6px;">', obj.image.url)
        return obj.icon

    @admin.display(description="გადახედვა")
    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="max-height:220px;border-radius:8px;">', obj.image.url)
        return "ფოტო არ არის ატვირთული"
