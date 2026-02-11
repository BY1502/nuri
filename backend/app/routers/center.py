from datetime import datetime

from fastapi import APIRouter, Depends, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.center import CenterInfo, CenterPhoto
from app.models.user import User
from app.schemas.center import CenterInfoResponse, CenterInfoUpdate, CenterPhotoResponse
from app.auth.deps import get_current_user
from app.utils.file_upload import save_upload_file, delete_upload_file

router = APIRouter(prefix="/api/center", tags=["center"])


def _get_or_create_center(db: Session) -> CenterInfo:
    center = db.query(CenterInfo).first()
    if not center:
        center = CenterInfo()
        db.add(center)
        db.commit()
        db.refresh(center)
    return center


@router.get("", response_model=CenterInfoResponse)
def get_center_info(db: Session = Depends(get_db)):
    center = _get_or_create_center(db)
    return center


@router.put("", response_model=CenterInfoResponse)
def update_center_info(
    data: CenterInfoUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    center = _get_or_create_center(db)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(center, field, value)
    center.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(center)
    return center


@router.post("/photos", response_model=CenterPhotoResponse)
async def upload_center_photo(
    file: UploadFile = File(...),
    caption: str = Form(default=""),
    sort_order: int = Form(default=0),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    center = _get_or_create_center(db)
    image_path = await save_upload_file(file, subfolder="center")
    photo = CenterPhoto(
        center_id=center.id,
        image_path=image_path,
        caption=caption or None,
        sort_order=sort_order,
    )
    db.add(photo)
    db.commit()
    db.refresh(photo)
    return photo


@router.delete("/photos/{photo_id}")
def delete_center_photo(
    photo_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    photo = db.query(CenterPhoto).filter(CenterPhoto.id == photo_id).first()
    if not photo:
        return {"detail": "사진을 찾을 수 없습니다."}
    delete_upload_file(photo.image_path)
    db.delete(photo)
    db.commit()
    return {"detail": "삭제되었습니다."}
