#!/usr/bin/env python3
"""Download real nature photographs from Unsplash into static/images/photos/.

Why a script: photos must come from a licensed source with proper credit, so you
fetch them with your own free Unsplash API key.

1. Create a free app at https://unsplash.com/developers and copy the "Access Key".
2. Windows PowerShell:   $env:UNSPLASH_ACCESS_KEY="your-key"
   macOS/Linux:          export UNSPLASH_ACCESS_KEY=your-key
3. Run:  python tools/fetch_photos.py          (add --force to replace existing files)

Credits are written to static/images/photos/CREDITS.md. Keep that file and show
credits on the site (the About page is a good place). Free demo keys allow
50 requests per hour, which is enough for one full run.
"""
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "static" / "images" / "photos"
API = "https://api.unsplash.com"

# key (see static/images/photos/README.md) -> search query
QUERIES = {
    "hero-forest": "misty green forest",
    "hero-mountains": "Caucasus mountains Georgia",
    "forest": "forest trees sunlight",
    "river": "mountain river",
    "waterfall": "waterfall forest",
    "lake": "mountain lake",
    "wildlife": "deer wildlife forest",
    "flowers": "wildflowers meadow",
    "tree-planting": "planting tree seedling",
    "recycling": "recycling sorting bins",
    "renewable": "wind turbines solar panels",
    "climate": "melting glacier",
    "earthquake": "earthquake damage",
    "flood": "flood water street",
    "wildfire": "forest wildfire",
    "landslide": "landslide mountain road",
    "drought": "drought cracked earth",
    "storm": "storm clouds",
    "preparedness": "emergency backpack supplies",
    "map": "Georgia Caucasus valley",
    "about": "volunteers planting trees",
}


def get(url, key, binary=False):
    req = urllib.request.Request(url, headers={"Authorization": f"Client-ID {key}", "Accept-Version": "v1"})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read()
    return data if binary else json.loads(data)


def main():
    key = os.environ.get("UNSPLASH_ACCESS_KEY")
    if not key:
        sys.exit("Set UNSPLASH_ACCESS_KEY first (see the top of this file).")
    force = "--force" in sys.argv
    OUT.mkdir(parents=True, exist_ok=True)
    credits = []
    for name, query in QUERIES.items():
        target = OUT / f"{name}.jpg"
        if target.exists() and not force:
            print(f"skip   {name} (exists)")
            continue
        try:
            q = urllib.parse.urlencode({"query": query, "orientation": "landscape", "per_page": 1, "content_filter": "high"})
            results = get(f"{API}/search/photos?{q}", key).get("results", [])
            if not results:
                print(f"none   {name}: no result for '{query}'")
                continue
            photo = results[0]
            get(photo["links"]["download_location"], key)  # required by Unsplash API guidelines
            raw = photo["urls"]["raw"]
            sep = "&" if "?" in raw else "?"
            target.write_bytes(get(f"{raw}{sep}w=1600&q=80&fm=jpg&fit=max", key, binary=True))
            credits.append(f"- {name}: photo by {photo['user']['name']} on Unsplash, {photo['links']['html']}")
            print(f"ok     {name}")
        except urllib.error.HTTPError as exc:
            if exc.code == 401:
                sys.exit("Unsplash rejected the key (401). Use the real 'Access Key' from your Unsplash app page, not a placeholder.")
            if exc.code in (403, 429):
                sys.exit("Unsplash rate limit reached (50 requests/hour on free keys). Wait an hour and run again; finished photos are skipped.")
            print(f"error  {name}: {exc}")
        except Exception as exc:  # keep going; one failure should not stop the run
            print(f"error  {name}: {exc}")
    if credits:
        with open(OUT / "CREDITS.md", "a", encoding="utf-8") as f:
            f.write("\n".join(credits) + "\n")
        print("Credits appended to", OUT / "CREDITS.md")


if __name__ == "__main__":
    main()
