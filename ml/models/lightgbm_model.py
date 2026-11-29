import pandas as pd


def forecast_with_lightgbm(
    history: pd.DataFrame, future_features: pd.DataFrame, features: list[str], target: str = "target"
) -> pd.Series:
    """Train a regressor and predict rows represented by the supplied future features."""
    if future_features.empty:
        raise ValueError("future_features must contain at least one row")
    if target not in history or not features:
        raise ValueError(f"history must contain {target!r} and at least one feature")
    if not set(features).issubset(history.columns) or not set(features).issubset(future_features.columns):
        raise ValueError("all requested features must exist in history and future_features")
    try:
        from lightgbm import LGBMRegressor
    except ImportError as exc:
        raise RuntimeError("Install the optional 'lightgbm' dependency to use this model") from exc
    if history[features + [target]].isna().any().any() or future_features[features].isna().any().any():
        raise ValueError("training features and target cannot contain missing values")
    model = LGBMRegressor(n_estimators=100, random_state=7, verbosity=-1)
    model.fit(history[features], history[target])
    return pd.Series(model.predict(future_features[features]), name="prediction")
