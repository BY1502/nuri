from datetime import datetime, date

from sqlalchemy import Integer, String, Text, DateTime, Date, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column
import enum

from app.database import Base


class MealType(str, enum.Enum):
    BREAKFAST = "조식"
    LUNCH = "중식"
    SNACK = "간식"


class MealPlanImage(Base):
    __tablename__ = "meal_plan_images"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    week_label: Mapped[str] = mapped_column(String(100))
    image_path: Mapped[str] = mapped_column(String(500))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class MealItem(Base):
    __tablename__ = "meal_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    date: Mapped[date] = mapped_column(Date, index=True)
    meal_type: Mapped[MealType] = mapped_column(SAEnum(MealType, native_enum=False))
    menu_text: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
