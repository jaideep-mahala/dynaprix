import pytest

from backend.app.services.pricing_engine import recommend_price


def test_floor_and_ceiling_are_applied() -> None:
    floor_result = recommend_price(100, 50, floor=80, ceiling=200, max_change_percent=100)
    ceiling_result = recommend_price(100, 250, floor=80, ceiling=200, max_change_percent=100)
    assert floor_result.price == 80
    assert ceiling_result.price == 200
    assert floor_result.reason_code == "GUARDRAIL_APPLIED"


def test_change_cap_is_applied_after_absolute_bounds() -> None:
    result = recommend_price(100, 180, floor=50, ceiling=200, max_change_percent=20)
    assert result.price == 120


def test_invalid_guardrails_fail_explicitly() -> None:
    with pytest.raises(ValueError):
        recommend_price(100, 110, floor=120, ceiling=80, max_change_percent=10)
