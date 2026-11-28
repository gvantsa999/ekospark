#!/usr/bin/env bash
# Render build step: `bash build.sh`
set -o errexit
pip install -r requirements.txt -r requirements-postgres.txt
python manage.py collectstatic --no-input
python manage.py migrate --no-input
python manage.py seed_data
# Optional: create an admin on first deploy by setting DJANGO_SUPERUSER_USERNAME / _EMAIL / _PASSWORD
if [ -n "$DJANGO_SUPERUSER_USERNAME" ] && [ -n "$DJANGO_SUPERUSER_PASSWORD" ]; then
  python manage.py createsuperuser --no-input || true
fi
