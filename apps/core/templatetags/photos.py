"""Photo slots. Drop a file named <key>.jpg/.webp/.png into static/images/photos/
and it appears everywhere that key is used; until then pages show a green fallback."""
from django import template
from django.conf import settings
from django.contrib.staticfiles import finders
from django.templatetags.static import static

register = template.Library()
EXTS = ("webp", "jpg", "jpeg", "png")
_cache = {}

# key -> (Georgian caption / alt text, emoji shown while the photo is missing)
CATALOG = {
    "hero-forest": ("მწვანე ტყე ნისლიან დილას", "🌲"),
    "hero-mountains": ("კავკასიონის მთები", "🏔️"),
    "forest": ("ტყის ეკოსისტემა", "🌳"),
    "river": ("მთის მდინარე", "🏞️"),
    "waterfall": ("ჩანჩქერი", "💧"),
    "lake": ("მთის ტბა", "🌅"),
    "wildlife": ("ველური ბუნება", "🦌"),
    "flowers": ("ველის ყვავილები", "🌼"),
    "tree-planting": ("ხეების დარგვა", "🌱"),
    "recycling": ("ნარჩენების დახარისხება", "♻️"),
    "renewable": ("განახლებადი ენერგია", "☀️"),
    "climate": ("კლიმატის ცვლილების გავლენა", "🌡️"),
    "earthquake": ("მიწისძვრის შედეგები", "🏚️"),
    "flood": ("წყალდიდობა", "🌊"),
    "wildfire": ("ტყის ხანძარი", "🔥"),
    "landslide": ("მეწყერი", "⛰️"),
    "drought": ("გვალვა", "🏜️"),
    "storm": ("ძლიერი ქარიშხალი", "⛈️"),
    "preparedness": ("საევაკუაციო ჩანთის მომზადება", "🎒"),
    "map": ("საქართველოს რელიეფი", "🗺️"),
    "about": ("ახალგაზრდები ბუნებაში", "🌍"),
}


def _find(key):
    for ext in EXTS:
        rel = f"images/photos/{key}.{ext}"
        if finders.find(rel):
            return static(rel)
    return ""


@register.simple_tag
def photo(key):
    """URL of the photo for `key`, or "" if the file has not been added yet."""
    if settings.DEBUG:
        return _find(key)
    if key not in _cache:
        _cache[key] = _find(key)
    return _cache[key]


@register.simple_tag
def gallery(*keys):
    items = []
    for key in keys:
        caption, emoji = CATALOG.get(key, (key, "🌿"))
        items.append({"key": key, "url": _find(key) if settings.DEBUG else photo(key), "caption": caption, "emoji": emoji})
    return items


GAME_PHOTOS = {
    "recycling-sort": "recycling", "forest-guardian": "forest", "wildlife-explorer": "wildlife",
    "water-saver": "waterfall", "energy-challenge": "renewable", "climate-city": "climate",
    "emergency-kit": "preparedness", "eco-quiz": "flowers",
}
SIM_PHOTOS = {"earthquake": "earthquake", "flood": "flood", "wildfire": "wildfire",
              "landslide": "landslide", "drought": "drought", "climate": "climate"}


@register.simple_tag
def game_photo(slug):
    return photo(GAME_PHOTOS.get(slug, "forest"))


@register.simple_tag
def sim_photo(slug):
    return photo(SIM_PHOTOS.get(slug, "storm"))


@register.simple_tag
def game_key(slug):
    return GAME_PHOTOS.get(slug, "forest")


@register.simple_tag
def sim_key(slug):
    return SIM_PHOTOS.get(slug, "storm")


ARTICLE_PHOTOS = {
    "why-georgian-nature-is-special": "georgia-nature", "forests-of-georgia": "georgia-forest",
    "why-protect-forests": "old-forest", "rivers-of-georgia": "georgia-river",
    "saving-water-daily": "water-drops", "black-sea-ecosystem": "black-sea",
    "georgian-wildlife": "wildlife-bear", "protecting-biodiversity": "butterfly",
    "climate-change-simply": "climate", "waste-recycling": "recycling",
    "saving-energy": "renewable", "preparing-for-disasters": "preparedness",
}
TOPIC_PHOTOS = {"georgian-nature": "georgia-nature", "forests": "forest", "rivers-water": "river",
                "biodiversity": "wildlife", "climate": "climate", "recycling": "recycling",
                "energy": "renewable", "disasters": "storm", "conservation": "tree-planting"}


@register.simple_tag
def article_key(article):
    return ARTICLE_PHOTOS.get(article.slug) or TOPIC_PHOTOS.get(article.topic.slug, "forest")
