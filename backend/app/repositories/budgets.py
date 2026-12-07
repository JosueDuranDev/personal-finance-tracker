"""Queries for monthly budgets."""

from datetime import date

import psycopg

from app.errors import InvalidDataError, NotFoundError
from app.months import add_months, parse_month
from app.repositories import categories
from app.schemas import BudgetInput


def list_for_month(conn: psycopg.Connection, month: date) -> list[dict]:
    """Return the month's budgets together with the amount already spent."""
    return conn.execute(
        """
        SELECT b.id, b.category_id, c.name AS category_name, c.color AS category_color,
               b.month, b.amount, COALESCE(sum(t.amount), 0) AS spent
        FROM budgets AS b
        JOIN categories AS c ON c.id = b.category_id
        LEFT JOIN transactions AS t
               ON t.category_id = b.category_id
              AND t.occurred_on >= b.month
              AND t.occurred_on < %(next_month)s
        WHERE b.month = %(month)s
        GROUP BY b.id, c.id
        ORDER BY lower(c.name)
        """,
        {"month": month, "next_month": add_months(month, 1)},
    ).fetchall()


def upsert(conn: psycopg.Connection, data: BudgetInput) -> dict:
    """Create the budget for a category and month, or replace its amount."""
    if categories.get(conn, data.category_id)["kind"] != "expense":
        raise InvalidDataError("Solo las categorías de gasto admiten presupuesto.")

    month = parse_month(data.month)
    conn.execute(
        "INSERT INTO budgets (category_id, month, amount) "
        "VALUES (%(category_id)s, %(month)s, %(amount)s) "
        "ON CONFLICT (category_id, month) DO UPDATE SET amount = EXCLUDED.amount",
        {"category_id": data.category_id, "month": month, "amount": data.amount},
    )
    return next(
        row for row in list_for_month(conn, month) if row["category_id"] == data.category_id
    )


def delete(conn: psycopg.Connection, budget_id: int) -> None:
    cursor = conn.execute("DELETE FROM budgets WHERE id = %(id)s", {"id": budget_id})
    if cursor.rowcount == 0:
        raise NotFoundError("El presupuesto no existe.")
