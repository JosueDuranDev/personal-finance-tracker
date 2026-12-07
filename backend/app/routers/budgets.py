from fastapi import APIRouter, Response, status

from app.repositories import budgets
from app.routers.dependencies import Connection, MonthParam
from app.schemas import Budget, BudgetInput

router = APIRouter(prefix="/api/budgets", tags=["budgets"])


@router.get("", response_model=list[Budget])
def list_budgets(conn: Connection, month: MonthParam):
    return budgets.list_for_month(conn, month)


@router.put("", response_model=Budget)
def save_budget(data: BudgetInput, conn: Connection):
    return budgets.upsert(conn, data)


@router.delete("/{budget_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_budget(budget_id: int, conn: Connection):
    budgets.delete(conn, budget_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
