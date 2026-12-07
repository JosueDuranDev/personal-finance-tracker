"""Dependencies shared by several routers."""

from datetime import date
from typing import Annotated

import psycopg
from fastapi import Depends, Query

from app.db import get_connection
from app.errors import InvalidDataError
from app.months import MONTH_PATTERN, parse_month
from app.repositories.transactions import Filters
from app.schemas import Kind

Connection = Annotated[psycopg.Connection, Depends(get_connection)]


def month_parameter(
    month: Annotated[str, Query(pattern=MONTH_PATTERN, examples=["2026-03"])],
) -> date:
    return parse_month(month)


MonthParam = Annotated[date, Depends(month_parameter)]


def transaction_filters(
    date_from: date | None = None,
    date_to: date | None = None,
    category_id: int | None = None,
    kind: Kind | None = None,
) -> Filters:
    if date_from and date_to and date_from > date_to:
        raise InvalidDataError("La fecha inicial es posterior a la final.")
    return Filters(date_from, date_to, category_id, kind)


TransactionFilters = Annotated[Filters, Depends(transaction_filters)]
