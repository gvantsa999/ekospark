from django.shortcuts import render, get_object_or_404
from django.utils import timezone

from .models import LocationVisit, NatureLocation


def location_list(request):
    locations = NatureLocation.objects.all()
    kind = request.GET.get("kind")
    if kind:
        locations = locations.filter(kind=kind)
    return render(request, "nature/list.html", {
        "locations": locations, "kinds": NatureLocation.KIND_CHOICES, "active_kind": kind,
    })


def location_detail(request, slug):
    location = get_object_or_404(NatureLocation, slug=slug)
    if request.user.is_authenticated:
        visit, created = LocationVisit.objects.get_or_create(user=request.user, location=location)
        if not created:
            visit.visited_at = timezone.now()
            visit.save(update_fields=["visited_at"])
        from apps.gamification.services import award_badges, auto_complete_challenges
        award_badges(request.user)
        auto_complete_challenges(request.user)
    return render(request, "nature/detail.html", {"location": location})
