from django.shortcuts import render

from apps.disasters.models import NaturalDisaster

from .content import REGIONS, SAFETY_BASICS


def hub(request):
    return render(request, "preparedness/hub.html")


def evacuation_plan(request):
    return render(request, "preparedness/evacuation.html")


def family_plan(request):
    return render(request, "preparedness/family.html")


def hazard_map(request):
    regions = []
    for r in REGIONS:
        col, row, cs, rs = r["grid"]
        regions.append({**r, "style": f"grid-column:{col} / span {cs};grid-row:{row} / span {rs};"})
    # json_script payload for the page script (no grid info needed there)
    payload = {r["slug"]: {"name": r["name"], "about": r["about"], "events": r["events"]} for r in REGIONS}
    return render(request, "preparedness/map.html", {
        "regions": regions, "payload": payload, "basics": SAFETY_BASICS,
        "disasters": NaturalDisaster.objects.all(),
    })
