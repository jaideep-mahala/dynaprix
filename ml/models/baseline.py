import pandas as pd


def seasonal_naive(series: pd.Series, horizon: int, season_length: int = 7) -> pd.Series:
    if horizon < 1 or season_length < 1:
        raise ValueError("horizon and season_length must be positive")
    if series.empty:
        raise ValueError("series must contain at least one observation")
    pattern = series.iloc[-min(season_length, len(series)) :].reset_index(drop=True)
    values = [pattern.iloc[index % len(pattern)] for index in range(horizon)]
    return pd.Series(values, name="prediction")
