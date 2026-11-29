from datetime import date

from sqlalchemy import Date, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from backend.app.db import Base


class Decision(Base):
    __tablename__ = "decisions"

    id: Mapped[int] = mapped_column(primary_key=True)
    recommendation_id: Mapped[int] = mapped_column(ForeignKey("recommendations.id", ondelete="CASCADE"), index=True)
    decided_price: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False)
    outcome: Mapped[str] = mapped_column(String(32), nullable=False)
    decided_at: Mapped[date] = mapped_column(Date, nullable=False)
