# EcoGeorgia 🌿

An educational environmental & natural-disaster exploration platform for Georgia —
games, interactive simulations, articles, quizzes, and gamified XP/badges/challenges,
built with Django + vanilla JS.

## Requirements

- Python 3.11+
- pip
- (Production) PostgreSQL, Docker & Docker Compose

## Local setup (SQLite)

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt   # PostgreSQL driver is only in requirements-postgres.txt

cp .env.example .env             # then edit SECRET_KEY etc.

python manage.py makemigrations
python manage.py migrate
python manage.py seed_data       # loads default Georgian content — safe to re-run
python manage.py createsuperuser

python manage.py runserver
```

Visit http://127.0.0.1:8000/ — the homepage, games, simulations, learning, nature
and disasters pages are already populated by `seed_data`, so nothing looks empty
on a fresh install.

Admin panel: http://127.0.0.1:8000/admin/

## Running tests

```bash
python manage.py test
```

Tests live inside each app (`apps/<app>/tests.py`) and cover: profile
auto-creation on signup, XP/leveling, key URL resolution, homepage/game/
simulation/nature/disaster/learning page access, server-side score clamping
(client-submitted scores are never trusted as-is), and challenge XP idempotency.

## Project structure

```
config/                  settings (base/dev/prod), urls, wsgi/asgi
apps/
  core/                  homepage, nav, JSON API, seed_data command
  accounts/               Profile, onboarding, auth
  games/                  GameCategory, Game, GameSession, GameScore
  simulations/            Simulation, SimulationRun
  learning/               LearningTopic, Article, Quiz, Question, Answer
  nature/                 NatureLocation
  disasters/              NaturalDisaster
  gamification/           Badge, Challenge, Achievement, UserProgress
templates/                Django templates (base + per-app)
static/
  css/app.css             design system (design tokens, cards, HUD, forms)
  js/                     navigation.js, animations.js, gamification.js, main.js
  js/games/                one module per mini-game
  js/simulations/          one module per simulation
```

## Seed data

`python manage.py seed_data` populates (idempotently, via `update_or_create`):

- 6 game categories + all 8 games (Recycling Sort, Forest Guardian, Wildlife
  Explorer, Water Saver, Energy Challenge, Climate City, Emergency Kit, Eco Quiz)
- All 6 simulations (Earthquake, Flood, Wildfire, Landslide, Drought, Climate)
- 9 learning topics, 12 articles, 2 quizzes with 20 total questions/answers
- 15 Nature locations across mountain/forest/river/lake/sea/national park/
  protected area categories
- 5 natural disaster guides (earthquake, flood, wildfire, landslide, drought)
- 8 badges and 7 daily challenges

Running it again will update existing rows in place rather than duplicating them.

## API

JSON endpoints (see `apps/core/api_urls.py` / `api_views.py`):

```
GET  /api/games/
GET  /api/games/<id>/
POST /api/games/<id>/complete/          (auth required, score clamped server-side)
GET  /api/profile/                      (auth required)
GET  /api/leaderboard/
GET  /api/challenges/
POST /api/challenges/<id>/complete/     (auth required)
GET  /api/nature/
GET  /api/simulations/
```

## Docker / production

```bash
docker compose up --build
```

This starts PostgreSQL + the Django app, runs migrations and `seed_data`
automatically, and serves via Gunicorn + Whitenoise on port 8000. Set a real
`SECRET_KEY` via an environment variable or `.env` before deploying.

## Security notes

- CSRF protection is on by default; the base template embeds a hidden
  `{% csrf_token %}` so the cookie is always available for the JS `fetch`
  calls used by games/simulations/challenges.
- Game/quiz/challenge XP is always computed and clamped **server-side**
  (`apps/games/views.py::complete_game`, `apps/core/api_views.py::games_complete`)
  — a modified client payload cannot award more XP or a higher score than a
  game's configured maximum.
- No secrets are hardcoded; `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, and
  `DATABASE_URL` all come from the environment (`.env` locally).

## What changed in this revision (EKOSPARK)

- **Brand and design:** EKOSPARK name, slogan, green palette (`static/css/app.css`), Playfair Display + Noto Sans Georgian, glass cards, cinematic photo heroes, photo bands and gallery.
- **Footer credit:** the exact required Georgian sentence is in `templates/components/footer.html` and covered by a test.
- **Photo slots:** `apps/core/templatetags/photos.py`. Drop files into `static/images/photos/` (see the README there). Missing photos fall back to a green gradient.
- **New app `apps/preparedness`:** preparedness hub, evacuation-plan editor (canvas, PNG export, print to PDF), family emergency plan (localStorage, TXT export, print), and an educational Georgia regions map (`/georgia-map/`). Run `python manage.py makemigrations` (the repo ships no migrations) then `migrate`.
- **Fixes:** XP paid once per game/quiz/simulation per day; challenges are verified against real activity and complete automatically; badges are awarded automatically; the daily challenge is the same all day; `QuizAttempt` and `LocationVisit` models; production refuses a default `SECRET_KEY`; `SECURE_SSL_REDIRECT` is configurable so Docker works on http://localhost; `STORAGES` replaces the deprecated setting.

## Getting real photographs

By default `static/js/photos.js` fills every empty photo slot with a real, openly licensed photo from Wikimedia Commons (no API key; needs internet; cached in the browser). Change what is searched in the `QUERIES` list at the top of that file. A local file in `static/images/photos/` always wins over the automatic photo.

Optional: for hand-picked quality, use the Unsplash script below.


Run `python tools/fetch_photos.py` (needs a free Unsplash API key, see the top of the script). It downloads one landscape photo per slot into `static/images/photos/` and writes `CREDITS.md`. Review the photos, replace any you do not like with your own file of the same name, and credit photographers on the site.

## Deploying on Render

1. Push the project to GitHub (`.venv`, `db.sqlite3` and `media/` are git-ignored; keep it that way).
2. In Render choose New, Blueprint, pick the repo. `render.yaml` creates the web service and a PostgreSQL database, and `build.sh` installs packages, runs `collectstatic`, migrations and `seed_data`.
3. Optional first admin: add env vars `DJANGO_SUPERUSER_USERNAME`, `DJANGO_SUPERUSER_EMAIL`, `DJANGO_SUPERUSER_PASSWORD` before the first deploy.
4. Creating the service by hand instead? Build command `bash build.sh`, start command `gunicorn config.wsgi:application`, and set env vars `SECRET_KEY` (long random), `DATABASE_URL` (the database Internal URL), `DJANGO_SETTINGS_MODULE=config.settings.prod`, `PYTHON_VERSION=3.12.7`.
5. If the repository contains a `Dockerfile`, Render may build it instead of using `build.sh`. That is fine: the Dockerfile now runs `collectstatic` at build time and `migrate` (plus first-time seeding) every time the container starts.
6. If a page shows the "დროებითი შეფერხება" screen, open the service Logs in Render: the real error is now printed there.
7. Free instances have an ephemeral disk: photos uploaded through the admin disappear on redeploy (use a media service for production), and free databases can expire, so check Render's current free-tier terms.

## Known limitations

- Hazard map is a schematic region selector, not a geographic map, and its historical events must be checked against official sources before publishing.
- The evacuation planner is pointer/touch based and has no keyboard-only drawing mode.
- No photographs are bundled (they must be licensed and credited); use the fetch script or add your own.
- Social media links are not included because no account URLs were provided.
- Content is still the original seed data: far fewer articles than the full EKOSPARK brief.
