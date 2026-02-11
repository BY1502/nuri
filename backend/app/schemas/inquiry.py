from __future__ import annotations

from datetime import datetime, date
from typing import Optional


from pydantic import BaseModel


class InquiryCreate(BaseModel):
    parent_name: str
    phone: str
    child_name: Optional[str] = None
    child_birth_date: Optional[date] = None
    message: Optional[str] = None


class InquiryResponse(BaseModel):
    id: int
    parent_name: str
    phone: str
    child_name: Optional[str] = None
    child_birth_date: Optional[date] = None
    message: Optional[str] = None
    created_at: datetime
    is_read: bool

    class Config:
        from_attributes = True
