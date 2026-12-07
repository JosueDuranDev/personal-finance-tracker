from typing import Annotated

from fastapi import APIRouter, Query, Response, status

from app.csv_export import transactions_to_csv
from app.repositories import transactions
from app.routers.dependencies import Connection, TransactionFilters
from app.schemas import Transaction, TransactionInput, TransactionPage

router = APIRouter(prefix="/api/transactions", tags=["transactions"])


@router.get("", response_model=TransactionPage)
def list_transactions(
    conn: Connection,
    filters: TransactionFilters,
    limit: Annotated[int, Query(ge=1, le=200)] = 50,
    offset: Annotated[int, Query(ge=0)] = 0,
):
    return transactions.list_page(conn, filters, limit, offset)


@router.get("/export.csv", response_class=Response)
def export_transactions(conn: Connection, filters: TransactionFilters):
    """Download all transactions that match the filters."""
    return Response(
        content=transactions_to_csv(transactions.list_all(conn, filters)),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="movimientos.csv"'},
    )


@router.post("", response_model=Transaction, status_code=status.HTTP_201_CREATED)
def create_transaction(data: TransactionInput, conn: Connection):
    return transactions.create(conn, data)


@router.put("/{transaction_id}", response_model=Transaction)
def update_transaction(transaction_id: int, data: TransactionInput, conn: Connection):
    return transactions.update(conn, transaction_id, data)


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(transaction_id: int, conn: Connection):
    transactions.delete(conn, transaction_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
