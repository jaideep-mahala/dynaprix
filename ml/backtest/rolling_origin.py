from collections.abc import Callable, Iterator
from typing import TypeVar

T = TypeVar("T")


def rolling_origin(
    values: list[T], min_train_size: int, horizon: int, step: int = 1
) -> Iterator[tuple[list[T], list[T]]]:
    if min_train_size < 1 or horizon < 1 or step < 1:
        raise ValueError("min_train_size, horizon, and step must be positive")
    origin = min_train_size
    while origin + horizon <= len(values):
        yield values[:origin], values[origin : origin + horizon]
        origin += step
