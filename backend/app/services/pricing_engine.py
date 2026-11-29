from dataclasses import dataclass


@dataclass(frozen=True)
class PricingResult:
    price: float
    reason_code: str


def recommend_price(
    current_price: float,
    suggested_price: float,
    *,
    floor: float,
    ceiling: float,
    max_change_percent: float,
) -> PricingResult:
    """Apply absolute and per-update guardrails to a proposed price."""
    if current_price <= 0 or suggested_price < 0:
        raise ValueError("Prices must be non-negative and current_price must be positive")
    if floor < 0 or ceiling < floor:
        raise ValueError("Price bounds are invalid")
    if not 0 <= max_change_percent <= 100:
        raise ValueError("max_change_percent must be between 0 and 100")

    bounded = min(max(suggested_price, floor), ceiling)
    change_limit = current_price * max_change_percent / 100
    limited = min(max(bounded, current_price - change_limit), current_price + change_limit)
    limited = round(limited, 2)

    if limited != suggested_price:
        return PricingResult(price=limited, reason_code="GUARDRAIL_APPLIED")
    return PricingResult(price=limited, reason_code="MODEL_SUGGESTION")
