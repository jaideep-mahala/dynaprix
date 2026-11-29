import pandas as pd


def forecast_with_prophet(history: pd.DataFrame, horizon: int) -> pd.DataFrame:
    """Fit Prophet to a ds/y history frame and return future date predictions."""
    if horizon < 1:
        raise ValueError("horizon must be positive")
    if not {"ds", "y"}.issubset(history.columns):
        raise ValueError("history must contain ds and y columns")
    try:
        from prophet import Prophet
    except ImportError as exc:
        raise RuntimeError("Install the optional 'prophet' dependency to use this model") from exc
    model = Prophet()
    model.fit(history[["ds", "y"]])
    future = model.make_future_dataframe(periods=horizon)
    return model.predict(future).tail(horizon)[["ds", "yhat"]].reset_index(drop=True)
