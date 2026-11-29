from datetime import date, timedelta
import random

import pandas as pd


def generate_bookings(
    start_date: date, days: int = 365, rooms: int = 40, seed: int = 7
) -> pd.DataFrame:
    """Create reproducible synthetic daily demand for demos and tests."""
    if days < 1 or rooms < 1:
        raise ValueError("days and rooms must be positive")
    rng = random.Random(seed)
    records = []
    for offset in range(days):
        stay_date = start_date + timedelta(days=offset)
        weekend_factor = 1.2 if stay_date.weekday() >= 4 else 1.0
        seasonal_factor = 1.0 + 0.2 * (stay_date.month in {10, 11, 12})
        rooms_booked = min(rooms, max(0, round(rooms * 0.55 * weekend_factor * seasonal_factor + rng.gauss(0, 3))))
        records.append({"stay_date": stay_date, "rooms_total": rooms, "rooms_booked": rooms_booked})
    return pd.DataFrame.from_records(records)
