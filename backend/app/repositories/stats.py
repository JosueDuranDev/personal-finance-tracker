"""Aggregated figures for the dashboard."""

from datetime import date
from decimal import Decimal

import psycopg

from app.months import add_months


def monthly_totals(conn: psycopg.Connection, end: date, months: int) -> list[dict]:
    """Income, expense and balance for ``months`` months ending at ``end``.

    Months without transactions are included with zeros, so charts have no gaps.
    """
    start = add_months(end, 1 - months)
    rows = conn.execute(
        """
        SELECT date_trunc('month', t.occurred_on)::date AS month,
               COALESCE(sum(t.amount) FILTER (WHERE c.kind = 'income'), 0) AS income,
               COALESCE(sum(t.amount) FILTER (WHERE c.kind = 'expense'), 0) AS expense
        FROM transactions AS t
        JOIN categories AS c ON c.id = t.category_id
        WHERE t.occurred_on >= %(start)s AND t.occurred_on < %(stop)s
        GROUP BY 1
        """,
        {"start": start, "stop": add_months(end, 1)},
    ).fetchall()
    by_month = {row["month"]: row for row in rows}

    result = []
    for offset in range(months):
        month = add_months(start, offset)
        row = by_month.get(month, {})
        income = row.get("income", Decimal(0))
        expense = row.get("expense", Decimal(0))
        result.append(
            {"month": month, "income": income, "expense": expense, "balance": income - expense}
        )
    return result


def summary(conn: psycopg.Connection, month: date) -> dict:
    """Totals for ``month``, compared with the month before it."""
    previous, current = monthly_totals(conn, month, 2)
    savings_rate = None
    if current["income"] > 0:
        savings_rate = round(float(current["balance"] / current["income"]) * 100, 1)
    return {**current, "previous": previous, "savings_rate": savings_rate}


def expenses_by_category(conn: psycopg.Connection, month: date) -> list[dict]:
    return conn.execute(
        """
        SELECT c.id AS category_id, c.name, c.color, sum(t.amount) AS total
        FROM transactions AS t
        JOIN categories AS c ON c.id = t.category_id
        WHERE c.kind = 'expense'
          AND t.occurred_on >= %(start)s AND t.occurred_on < %(stop)s
        GROUP BY c.id
        ORDER BY total DESC, lower(c.name)
        """,
        {"start": month, "stop": add_months(month, 1)},
    ).fetchall()
