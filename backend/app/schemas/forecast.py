from datetime import date

from pydantic import BaseModel, ConfigDict


class ForecastRead(BaseModel):
    id: int
    property_id: int
    room_type_id: int
    stay_date: date
    predicted_demand: float
    model_name: str
    created_at: date

    model_config = ConfigDict(from_attributes=True)
