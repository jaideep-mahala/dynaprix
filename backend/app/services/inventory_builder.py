from collections import Counter
from datetime import date, timedelta
from typing import Iterable, TypedDict


class BookingPeriod(TypedDict):
    arrival_date: date
    departure_date: date
    status: str


def build_nightly_inventory(
    bookings: Iterable[BookingPeriod], start_date: date, end_date: date, rooms_total: int
) -> list[dict[str, date | int]]:
    """Count active stays per night in the half-open interval [start_date, end_date)."""
    if end_date < start_date:
        raise ValueError("end_date must be on or after start_date")
    if rooms_total < 0:
        raise ValueError("rooms_total cannot be negative")

    occupancy: Counter[date] = Counter()
    for booking in bookings:
        if booking["status"].lower() in {"cancelled", "canceled", "no_show"}:
            continue
        current = max(booking["arrival_date"], start_date)
        stop = min(booking["departure_date"], end_date)
        while current < stop:
            occupancy[current] += 1
            current += timedelta(days=1)

    rows = []
    current = start_date
    while current < end_date:
        rows.append(
            {
                "stay_date": current,
                "rooms_total": rooms_total,
                "rooms_booked": occupancy[current],
            }
        )
        current += timedelta(days=1)
    return rows
