from typing import Annotated

from fastapi import APIRouter, Query

from app.repositories import stats
from app.routers.dependencies import Connection, MonthParam
from app.schemas import CategoryTotal, MonthTotals, Summary

router = APIRouter(prefix="/api/stats", tags=["stats"])


@router.get("/summary", response_model=Summary)
def get_summary(conn: Connection, month: MonthParam):
    return stats.summary(conn, month)


@router.get("/by-category", response_model=list[CategoryTotal])
def get_expenses_by_category(conn: Connection, month: MonthParam):
    return stats.expenses_by_category(conn, month)


@router.get("/monthly", response_model=list[MonthTotals])
def get_monthly_totals(
    conn: Connection,
    month: MonthParam,
    months: Annotated[int, Query(ge=1, le=24)] = 6,
):
    return stats.monthly_totals(conn, month, months)
