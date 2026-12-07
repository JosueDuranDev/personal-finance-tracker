"""Small helpers for working with calendar months."""

from datetime import date

# Query-string format for a month, for example "2026-03".
MONTH_PATTERN = r"^(19|20|21)\d{2}-(0[1-9]|1[0-2])$"


def parse_month(value: str) -> date:
    """Turn ``"YYYY-MM"`` into the first day of that month."""
    return date.fromisoformat(f"{value}-01")


def add_months(month: date, offset: int) -> date:
    """Return the first day of the month ``offset`` months away from ``month``."""
    years, zero_based_month = divmod(month.month - 1 + offset, 12)
    return date(month.year + years, zero_based_month + 1, 1)
