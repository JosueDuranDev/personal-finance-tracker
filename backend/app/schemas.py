"""Request and response models.

Amounts use ``Decimal`` and are serialised as strings in JSON so that no
precision is lost on the way to the client.
"""

from datetime import date
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Kind = Literal["income", "expense"]
Amount = Annotated[Decimal, Field(gt=0, max_digits=12, decimal_places=2)]
CategoryName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]
Description = Annotated[str, StringConstraints(strip_whitespace=True, max_length=200)]
Color = Annotated[str, StringConstraints(pattern=r"^#[0-9a-fA-F]{6}$")]
Month = Annotated[str, StringConstraints(pattern=r"^(19|20|21)\d{2}-(0[1-9]|1[0-2])$")]


class InputModel(BaseModel):
    """Base for request bodies: unknown fields are rejected, not ignored."""

    model_config = ConfigDict(extra="forbid")


class CategoryCreate(InputModel):
    name: CategoryName
    kind: Kind
    color: Color = "#257de0"


class CategoryUpdate(InputModel):
    # `kind` is intentionally immutable: changing it would rewrite history.
    name: CategoryName
    color: Color


class Category(BaseModel):
    id: int
    name: str
    kind: Kind
    color: str


class TransactionInput(InputModel):
    category_id: int
    amount: Amount
    occurred_on: date
    description: Description = ""


class Transaction(BaseModel):
    id: int
    category_id: int
    category_name: str
    category_color: str
    kind: Kind
    amount: Decimal
    occurred_on: date
    description: str


class TransactionPage(BaseModel):
    items: list[Transaction]
    total: int


class BudgetInput(InputModel):
    category_id: int
    month: Month
    amount: Amount


class Budget(BaseModel):
    id: int
    category_id: int
    category_name: str
    category_color: str
    month: date
    amount: Decimal
    spent: Decimal


class Totals(BaseModel):
    income: Decimal
    expense: Decimal
    balance: Decimal


class Summary(Totals):
    previous: Totals
    # Percentage of income not spent; null when there is no income.
    savings_rate: float | None


class CategoryTotal(BaseModel):
    category_id: int
    name: str
    color: str
    total: Decimal


class MonthTotals(Totals):
    month: date
