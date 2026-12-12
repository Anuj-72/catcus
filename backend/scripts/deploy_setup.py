"""Deployment-time database setup, run by the backend build hook.

Applies Django migrations before the new deployment serves traffic, under a
PostgreSQL advisory lock so two concurrent builds cannot migrate at once. The
demo account is seeded only when SEED_DEMO is set to a truthy value.
"""

import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]

# Arbitrary but fixed. Every build of this project competes for the same lock.
MIGRATION_LOCK_ID = 0x63617463  # "catc"

SEED_TRUTHY = {"1", "true", "yes", "on"}


def _database_url() -> str:
    """Prefer the unpooled URL: migrations run DDL and take a lock."""
    for name in ("DATABASE_URL_UNPOOLED", "DATABASE_URL"):
        if url := os.environ.get(name):
            return url
    raise RuntimeError("DATABASE_URL is not set")


def _is_unconfigured_preview() -> bool:
    """True for a Vercel preview that has no credentials of its own.

    Preview deployments do not inherit the project's Production environment
    variables, and backend/.env is not present in the build image. There is
    nothing to migrate, so failing the build would block every pull request.
    """
    if os.environ.get("VERCEL_ENV", "").strip().lower() != "preview":
        return False
    database_configured = bool(
        os.environ.get("DATABASE_URL_UNPOOLED") or os.environ.get("DATABASE_URL")
    )
    secret_configured = bool(os.environ.get("DJANGO_SECRET_KEY"))
    return not (database_configured and secret_configured)


def main() -> None:
    if _is_unconfigured_preview():
        print(
            "Preview deployment without database/secret credentials; skipping "
            "database setup. To migrate in previews, add Preview-scoped "
            "DATABASE_URL, DATABASE_URL_UNPOOLED and DJANGO_SECRET_KEY pointing "
            "at a non-production database."
        )
        return

    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    os.environ["DATABASE_URL"] = _database_url()

    import django

    django.setup()

    from django.core.management import call_command
    from django.db import connection

    with connection.cursor() as cursor:
        cursor.execute("SELECT pg_advisory_lock(%s)", [MIGRATION_LOCK_ID])
    try:
        call_command("migrate", interactive=False)
        if os.environ.get("SEED_DEMO", "").strip().lower() in SEED_TRUTHY:
            call_command("seed_demo")
    finally:
        with connection.cursor() as cursor:
            cursor.execute("SELECT pg_advisory_unlock(%s)", [MIGRATION_LOCK_ID])

    print("Database setup complete.")


if __name__ == "__main__":
    main()
