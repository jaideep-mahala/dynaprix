from datetime import date

from pydantic import BaseModel, ConfigDict


class RecommendationRead(BaseModel):
    id: int
    property_id: int
    room_type_id: int
    stay_date: date
    current_price: float
    recommended_price: float
    reason_code: str
    status: str

    model_config = ConfigDict(from_attributes=True)
