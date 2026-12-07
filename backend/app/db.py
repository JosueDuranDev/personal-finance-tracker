"""Database access: connection pool, request dependency and SQL migrations."""

from collections.abc import Iterator
from pathlib import Path

import psycopg
from fastapi import Request
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

MIGRATIONS_DIR = Path(__file__).parent / "migrations"

# Arbitrary constant that identifies the migration lock inside PostgreSQL.
_MIGRATION_LOCK_ID = 727_001


def create_pool(database_url: str) -> ConnectionPool:
    """Create a pool whose connections return rows as dictionaries.

    Connections run in autocommit mode because every write in this application
    is a single SQL statement. Wrap multi-statement work in
    ``with conn.transaction():``.
    """
    return ConnectionPool(
        database_url,
        kwargs={"autocommit": True, "row_factory": dict_row},
        open=False,
    )


def get_connection(request: Request) -> Iterator[psycopg.Connection]:
    """FastAPI dependency that lends a pooled connection to one request."""
    with request.app.state.pool.connection() as conn:
        yield conn


def run_migrations(conn: psycopg.Connection) -> None:
    """Apply every pending ``*.sql`` file in ``migrations/``, in name order.

    The advisory lock stops two processes that start at the same time from
    applying the same migration twice.
    """
    with conn.transaction():
        conn.execute("SELECT pg_advisory_xact_lock(%(id)s)", {"id": _MIGRATION_LOCK_ID})
        conn.execute(
            "CREATE TABLE IF NOT EXISTS schema_migrations ("
            "name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())"
        )
        rows = conn.execute("SELECT name FROM schema_migrations").fetchall()
        applied = {row["name"] for row in rows}

        for path in sorted(MIGRATIONS_DIR.glob("*.sql")):
            if path.name in applied:
                continue
            conn.execute(path.read_text(encoding="utf-8"))
            conn.execute(
                "INSERT INTO schema_migrations (name) VALUES (%(name)s)",
                {"name": path.name},
            )
