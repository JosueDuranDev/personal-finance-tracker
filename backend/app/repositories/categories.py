"""Queries for categories."""

import psycopg

from app.errors import ConflictError, NotFoundError
from app.schemas import CategoryCreate, CategoryUpdate

_DUPLICATE = "Ya existe una categoría con ese nombre y tipo."
_MISSING = "La categoría no existe."


def list_all(conn: psycopg.Connection) -> list[dict]:
    return conn.execute(
        "SELECT id, name, kind, color FROM categories ORDER BY kind, lower(name)"
    ).fetchall()


def get(conn: psycopg.Connection, category_id: int) -> dict:
    row = conn.execute(
        "SELECT id, name, kind, color FROM categories WHERE id = %(id)s",
        {"id": category_id},
    ).fetchone()
    if row is None:
        raise NotFoundError(_MISSING)
    return row


def create(conn: psycopg.Connection, data: CategoryCreate) -> dict:
    try:
        return conn.execute(
            "INSERT INTO categories (name, kind, color) "
            "VALUES (%(name)s, %(kind)s, %(color)s) "
            "RETURNING id, name, kind, color",
            data.model_dump(),
        ).fetchone()
    except psycopg.errors.UniqueViolation as exc:
        raise ConflictError(_DUPLICATE) from exc


def update(conn: psycopg.Connection, category_id: int, data: CategoryUpdate) -> dict:
    try:
        row = conn.execute(
            "UPDATE categories SET name = %(name)s, color = %(color)s "
            "WHERE id = %(id)s RETURNING id, name, kind, color",
            {**data.model_dump(), "id": category_id},
        ).fetchone()
    except psycopg.errors.UniqueViolation as exc:
        raise ConflictError(_DUPLICATE) from exc
    if row is None:
        raise NotFoundError(_MISSING)
    return row


def delete(conn: psycopg.Connection, category_id: int) -> None:
    """Delete a category and its budgets, unless it still has transactions."""
    try:
        cursor = conn.execute("DELETE FROM categories WHERE id = %(id)s", {"id": category_id})
    except (psycopg.errors.ForeignKeyViolation, psycopg.errors.RestrictViolation) as exc:
        raise ConflictError("No se puede borrar: la categoría tiene movimientos.") from exc
    if cursor.rowcount == 0:
        raise NotFoundError(_MISSING)
