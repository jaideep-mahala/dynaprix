import pandas as pd


def build_features(inventory: pd.DataFrame) -> pd.DataFrame:
    required = {"stay_date", "rooms_total", "rooms_booked"}
    missing = required.difference(inventory.columns)
    if missing:
        raise ValueError(f"Missing inventory columns: {', '.join(sorted(missing))}")
    result = inventory.copy()
    result["stay_date"] = pd.to_datetime(result["stay_date"])
    result = result.sort_values("stay_date").reset_index(drop=True)
    result["occupancy"] = (result["rooms_booked"] / result["rooms_total"].clip(lower=1)).clip(0, 1)
    result["day_of_week"] = result["stay_date"].dt.dayofweek
    result["month"] = result["stay_date"].dt.month
    result["days_to_weekend"] = (4 - result["day_of_week"]) % 7
    result["pickup_7d"] = result["rooms_booked"].diff(7).fillna(0)
    return result
