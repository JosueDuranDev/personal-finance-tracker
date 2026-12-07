"""Build the CSV export."""

import csv
import io

HEADER = ["fecha", "tipo", "categoria", "importe", "descripcion"]
_KIND_LABELS = {"income": "ingreso", "expense": "gasto"}

# Spreadsheet programs may run a cell that starts with one of these as a formula.
_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def _safe_text(value: str) -> str:
    """Neutralise CSV formula injection by prefixing risky text with a quote."""
    return f"'{value}" if value.startswith(_FORMULA_PREFIXES) else value


def transactions_to_csv(transactions: list[dict]) -> str:
    """Serialise transactions as CSV.

    The text starts with a byte order mark so Excel detects UTF-8 and shows
    accented characters correctly.
    """
    buffer = io.StringIO()
    buffer.write("﻿")
    writer = csv.writer(buffer)
    writer.writerow(HEADER)
    for item in transactions:
        writer.writerow(
            [
                item["occurred_on"].isoformat(),
                _KIND_LABELS[item["kind"]],
                _safe_text(item["category_name"]),
                f"{item['amount']:.2f}",
                _safe_text(item["description"]),
            ]
        )
    return buffer.getvalue()
