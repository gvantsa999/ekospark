FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DJANGO_SETTINGS_MODULE=config.settings.prod

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt requirements-postgres.txt ./
RUN pip install --no-cache-dir -r requirements.txt -r requirements-postgres.txt

COPY . .

# A throwaway key is needed only so settings can load during the build; the real SECRET_KEY comes from the environment at runtime.
RUN SECRET_KEY=build-only-collectstatic-key python manage.py collectstatic --noinput

# Startup script is generated here (not copied) so Windows line endings can never break it.
RUN printf '%s\n' \
  '#!/bin/sh' \
  'set -e' \
  'python manage.py migrate --noinput' \
  'python manage.py shell -c "import sys; from apps.games.models import Game; sys.exit(0 if Game.objects.exists() else 1)" || python manage.py seed_data' \
  'if [ -n "$DJANGO_SUPERUSER_USERNAME" ] && [ -n "$DJANGO_SUPERUSER_PASSWORD" ]; then python manage.py createsuperuser --noinput || true; fi' \
  'exec gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2' \
  > /app/start.sh && chmod +x /app/start.sh

EXPOSE 8000

CMD ["/app/start.sh"]
