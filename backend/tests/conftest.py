"""Shared fixtures.

API tests need a throwaway PostgreSQL database. Point ``TEST_DATABASE_URL`` at
it; without that variable those tests are skipped. ALL DATA IN IT IS DELETED.
"""

import os

import pytest


@pytest.fixture
def client():
    url = os.getenv("TEST_DATABASE_URL")
    if not url:
        pytest.skip("TEST_DATABASE_URL is not set")

    # Imported here so that the unit tests run without the web dependencies.
    import psycopg
    from fastapi.testclient import TestClient

    from app.config import Settings
    from app.main import create_app

    with psycopg.connect(url, autocommit=True) as conn:
        conn.execute("DROP TABLE IF EXISTS budgets, transactions, categories, schema_migrations")

    app = create_app(Settings(database_url=url, allowed_hosts=["localhost"]))
    with TestClient(app, base_url="http://localhost") as test_client:
        yield test_client
