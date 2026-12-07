"""Fast tests that need no database."""

from datetime import date
from decimal import Decimal

import pytest
from pydantic import ValidationError

from app.csv_export import transactions_to_csv
from app.months import add_months, parse_month
from app.schemas import TransactionInput


@pytest.mark.parametrize(
    ("start", "offset", "expected"),
    [
        (date(2026, 1, 1), -1, date(2025, 12, 1)),
        (date(2026, 12, 1), 1, date(2027, 1, 1)),
        (date(2026, 3, 1), -15, date(2024, 12, 1)),
    ],
)
def test_add_months_crosses_years(start, offset, expected):
    assert add_months(start, offset) == expected


def test_parse_month():
    assert parse_month("2026-02") == date(2026, 2, 1)


@pytest.mark.parametrize("amount", ["0", "-5", "1.001", "10000000000", "NaN"])
def test_invalid_amounts_are_rejected(amount):
    with pytest.raises(ValidationError):
        TransactionInput(category_id=1, amount=amount, occurred_on="2026-01-01")


def test_csv_escapes_formulas_and_keeps_two_decimals():
    content = transactions_to_csv(
        [
            {
                "occurred_on": date(2026, 1, 5),
                "kind": "expense",
                "category_name": "Alimentación",
                "amount": Decimal("12.5"),
                "description": '=HYPERLINK("http://example.com")',
            }
        ]
    )

    assert content.startswith("﻿fecha,tipo,categoria,importe,descripcion")
    assert "2026-01-05,gasto,Alimentación,12.50," in content
    assert "\"'=HYPERLINK" in content
