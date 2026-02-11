from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel

from app.models.program import ProgramCategory


class ProgramCreate(BaseModel):
    category: ProgramCategory
    title: str
    description: Optional[str] = None
    sort_order: int = 0


class ProgramUpdate(BaseModel):
    category: Optional[ProgramCategory] = None
    title: Optional[str] = None
    description: Optional[str] = None
    sort_order: Optional[int] = None


class ProgramResponse(BaseModel):
    id: int
    category: ProgramCategory
    title: str
    description: Optional[str] = None
    image_path: Optional[str] = None
    sort_order: int
    created_at: datetime

    class Config:
        from_attributes = True
