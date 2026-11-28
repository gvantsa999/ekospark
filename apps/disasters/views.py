from django.shortcuts import render, get_object_or_404
from .models import NaturalDisaster


def disaster_list(request):
    disasters = NaturalDisaster.objects.all()
    return render(request, "disasters/list.html", {"disasters": disasters})


def disaster_detail(request, slug):
    disaster = get_object_or_404(NaturalDisaster, slug=slug)
    return render(request, "disasters/detail.html", {"disaster": disaster})
