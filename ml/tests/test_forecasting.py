from datetime import date

import pandas as pd
import pytest

from ml.backtest.metrics import bias, wape
from ml.backtest.rolling_origin import rolling_origin
from ml.features.build_features import build_features
from ml.models.baseline import seasonal_naive


def test_seasonal_naive_repeats_latest_week_pattern() -> None:
    predictions = seasonal_naive(pd.Series([1, 2, 3, 4]), horizon=6, season_length=2)
    assert predictions.tolist() == [3, 4, 3, 4, 3, 4]


def test_metrics_and_rolling_origin() -> None:
    assert wape([10, 20], [12, 18]) == pytest.approx(4 / 30)
    assert bias([10, 20], [12, 18]) == pytest.approx(0)
    assert list(rolling_origin([1, 2, 3, 4, 5], min_train_size=3, horizon=2)) == [([1, 2, 3], [4, 5])]


def test_feature_builder_checks_columns_and_computes_occupancy() -> None:
    features = build_features(
        pd.DataFrame([{"stay_date": date(2026, 1, 1), "rooms_total": 10, "rooms_booked": 5}])
    )
    assert features.loc[0, "occupancy"] == 0.5
    with pytest.raises(ValueError):
        build_features(pd.DataFrame([{"stay_date": date(2026, 1, 1)}]))
