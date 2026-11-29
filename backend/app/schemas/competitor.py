from datetime import date

from pydantic import BaseModel, ConfigDict


class CompetitorRead(BaseModel):
    id: int
    property_id: int
    competitor_name: str
    stay_date: date
    room_type: str | None
    price: float
    source: str | None

    model_config = ConfigDict(from_attributes=True)
