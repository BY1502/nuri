from __future__ import annotations

from datetime import datetime, date
from typing import Optional

from pydantic import BaseModel

from app.models.meal import MealType


class MealPlanImageResponse(BaseModel):
    id: int
    week_label: str
    image_path: str
    created_at: datetime

    class Config:
        from_attributes = True


class MealItemCreate(BaseModel):
    date: date
    meal_type: MealType
    menu_text: str


class MealItemUpdate(BaseModel):
    date: Optional[date] = None
    meal_type: Optional[MealType] = None
    menu_text: Optional[str] = None


class MealItemResponse(BaseModel):
    id: int
    date: date
    meal_type: MealType
    menu_text: str
    created_at: datetime

    class Config:
        from_attributes = True
