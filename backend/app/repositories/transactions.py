"""Queries for income and expense transactions."""

from dataclasses import asdict, dataclass
from datetime import date

import psycopg

from app.errors import InvalidDataError, NotFoundError
from app.schemas import Kind, TransactionInput

_MISSING = "El movimiento no existe."
_BAD_CATEGORY = "La categoría indicada no existe."

_SELECT = """
    SELECT t.id, t.category_id, c.name AS category_name, c.color AS category_color,
           c.kind, t.amount, t.occurred_on, t.description
    FROM transactions AS t
    JOIN categories AS c ON c.id = t.category_id
"""

# A filter that is NULL is ignored. The explicit casts let PostgreSQL infer the
# parameter types even when the value is NULL.
_WHERE = """
    WHERE (%(date_from)s::date IS NULL OR t.occurred_on >= %(date_from)s::date)
      AND (%(date_to)s::date IS NULL OR t.occurred_on <= %(date_to)s::date)
      AND (%(category_id)s::integer IS NULL OR t.category_id = %(category_id)s::integer)
      AND (%(kind)s::text IS NULL OR c.kind = %(kind)s::text)
"""

_ORDER = " ORDER BY t.occurred_on DESC, t.id DESC"


@dataclass(frozen=True)
class Filters:
    date_from: date | None = None
    date_to: date | None = None
    category_id: int | None = None
    kind: Kind | None = None


def list_page(conn: psycopg.Connection, filters: Filters, limit: int, offset: int) -> dict:
    """Return one page of matching transactions plus the total match count."""
    params = asdict(filters)
    total = conn.execute(
        "SELECT count(*) AS total FROM transactions AS t "
        "JOIN categories AS c ON c.id = t.category_id" + _WHERE,
        params,
    ).fetchone()["total"]
    items = conn.execute(
        _SELECT + _WHERE + _ORDER + " LIMIT %(limit)s OFFSET %(offset)s",
        {**params, "limit": limit, "offset": offset},
    ).fetchall()
    return {"items": items, "total": total}


def list_all(conn: psycopg.Connection, filters: Filters) -> list[dict]:
    """Return every matching transaction (used by the CSV export)."""
    return conn.execute(_SELECT + _WHERE + _ORDER, asdict(filters)).fetchall()


def get(conn: psycopg.Connection, transaction_id: int) -> dict:
    row = conn.execute(_SELECT + " WHERE t.id = %(id)s", {"id": transaction_id}).fetchone()
    if row is None:
        raise NotFoundError(_MISSING)
    return row


def create(conn: psycopg.Connection, data: TransactionInput) -> dict:
    try:
        row = conn.execute(
            "INSERT INTO transactions (category_id, amount, occurred_on, description) "
            "VALUES (%(category_id)s, %(amount)s, %(occurred_on)s, %(description)s) "
            "RETURNING id",
            data.model_dump(),
        ).fetchone()
    except psycopg.errors.ForeignKeyViolation as exc:
        raise InvalidDataError(_BAD_CATEGORY) from exc
    return get(conn, row["id"])


def update(conn: psycopg.Connection, transaction_id: int, data: TransactionInput) -> dict:
    try:
        row = conn.execute(
            "UPDATE transactions SET category_id = %(category_id)s, amount = %(amount)s, "
            "occurred_on = %(occurred_on)s, description = %(description)s "
            "WHERE id = %(id)s RETURNING id",
            {**data.model_dump(), "id": transaction_id},
        ).fetchone()
    except psycopg.errors.ForeignKeyViolation as exc:
        raise InvalidDataError(_BAD_CATEGORY) from exc
    if row is None:
        raise NotFoundError(_MISSING)
    return get(conn, transaction_id)


def delete(conn: psycopg.Connection, transaction_id: int) -> None:
    cursor = conn.execute("DELETE FROM transactions WHERE id = %(id)s", {"id": transaction_id})
    if cursor.rowcount == 0:
        raise NotFoundError(_MISSING)
