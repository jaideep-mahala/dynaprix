import numpy as np


def wape(actual: list[float] | np.ndarray, predicted: list[float] | np.ndarray) -> float:
    actual_values = np.asarray(actual, dtype=float)
    predicted_values = np.asarray(predicted, dtype=float)
    if actual_values.shape != predicted_values.shape:
        raise ValueError("actual and predicted must have the same shape")
    denominator = np.abs(actual_values).sum()
    if denominator == 0:
        raise ValueError("WAPE is undefined when all actual values are zero")
    return float(np.abs(actual_values - predicted_values).sum() / denominator)


def bias(actual: list[float] | np.ndarray, predicted: list[float] | np.ndarray) -> float:
    actual_values = np.asarray(actual, dtype=float)
    predicted_values = np.asarray(predicted, dtype=float)
    if actual_values.shape != predicted_values.shape:
        raise ValueError("actual and predicted must have the same shape")
    return float((predicted_values - actual_values).sum() / max(np.abs(actual_values).sum(), 1e-12))
