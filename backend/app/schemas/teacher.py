from __future__ import annotations

from pydantic import BaseModel
from typing import Optional



class TeacherCreate(BaseModel):
    name: str
    position: str
    bio: Optional[str] = None
    sort_order: int = 0


class TeacherUpdate(BaseModel):
    name: Optional[str] = None
    position: Optional[str] = None
    bio: Optional[str] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None


class TeacherResponse(BaseModel):
    id: int
    name: str
    position: str
    bio: Optional[str] = None
    photo_path: Optional[str] = None
    sort_order: int
    is_active: bool

    class Config:
        from_attributes = True
