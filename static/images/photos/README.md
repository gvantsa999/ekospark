# Photo slots

Add real photographs here. Name each file after its key (`.jpg`, `.webp` or `.png`).
Until a file exists, the page shows a green fallback, so nothing breaks.

| Key | Used for |
|---|---|
| hero-forest | home hero (an uploaded featured NatureLocation photo overrides it) |
| hero-mountains | nature and explore page headers, home photo band |
| forest, river, waterfall, lake, wildlife, flowers | home gallery, game and learning headers |
| earthquake, flood, wildfire, landslide, drought | one photo per disaster (cards and detail page) |
| storm | disasters list header |
| preparedness | preparedness tool headers |
| map | hazard map header |
| about | about page header |
| tree-planting, recycling, renewable, climate | add where you want them: `{% include "components/photo_band.html" with key="recycling" ... %}` |

Tips: about 1600 px wide, under 300 KB each (WebP is best). Use only photos you have
the right to use (your own, Unsplash/Pexels with their license terms, or credited
Georgian photographers) and note the credit for each in `CREDITS.md`.
Photos of real Georgian places can also be uploaded per location in the admin (`NatureLocation.image`).
