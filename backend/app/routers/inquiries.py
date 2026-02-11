from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.inquiry import ContactInquiry
from app.models.user import User
from app.schemas.inquiry import InquiryCreate, InquiryResponse
from app.auth.deps import get_current_user

router = APIRouter(prefix="/api", tags=["inquiries"])


# 학부모용 - 상담 문의 제출
@router.post("/contact", response_model=InquiryResponse)
def submit_inquiry(data: InquiryCreate, db: Session = Depends(get_db)):
    inquiry = ContactInquiry(**data.model_dump())
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return inquiry


# 관리자용 - 문의 목록
@router.get("/inquiries", response_model=list[InquiryResponse])
def get_inquiries(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return db.query(ContactInquiry).order_by(ContactInquiry.created_at.desc()).all()


# 관리자용 - 읽음 처리
@router.patch("/inquiries/{inquiry_id}/read")
def mark_inquiry_read(
    inquiry_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    inquiry = db.query(ContactInquiry).filter(ContactInquiry.id == inquiry_id).first()
    if not inquiry:
        raise HTTPException(status_code=404, detail="문의를 찾을 수 없습니다.")
    inquiry.is_read = True
    db.commit()
    return {"detail": "읽음 처리되었습니다."}


# 관리자용 - 문의 삭제
@router.delete("/inquiries/{inquiry_id}")
def delete_inquiry(
    inquiry_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    inquiry = db.query(ContactInquiry).filter(ContactInquiry.id == inquiry_id).first()
    if not inquiry:
        raise HTTPException(status_code=404, detail="문의를 찾을 수 없습니다.")
    db.delete(inquiry)
    db.commit()
    return {"detail": "삭제되었습니다."}


# 관리자용 - 읽지 않은 문의 수
@router.get("/inquiries/unread-count")
def get_unread_count(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    count = db.query(ContactInquiry).filter(ContactInquiry.is_read == False).count()
    return {"count": count}
