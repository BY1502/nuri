from datetime import date

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.meal import MealPlanImage, MealItem
from app.models.user import User
from app.schemas.meal import MealPlanImageResponse, MealItemResponse, MealItemCreate, MealItemUpdate
from app.auth.deps import get_current_user
from app.utils.file_upload import save_upload_file, delete_upload_file

router = APIRouter(prefix="/api/meals", tags=["meals"])


# ── 식단표 이미지 ──

@router.get("/images", response_model=list[MealPlanImageResponse])
def get_meal_images(db: Session = Depends(get_db)):
    return db.query(MealPlanImage).order_by(MealPlanImage.created_at.desc()).all()


@router.post("/images", response_model=MealPlanImageResponse)
async def upload_meal_image(
    week_label: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    image_path = await save_upload_file(file, subfolder="meals")
    meal_image = MealPlanImage(week_label=week_label, image_path=image_path)
    db.add(meal_image)
    db.commit()
    db.refresh(meal_image)
    return meal_image


@router.delete("/images/{image_id}")
def delete_meal_image(
    image_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    image = db.query(MealPlanImage).filter(MealPlanImage.id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="식단표 이미지를 찾을 수 없습니다.")
    delete_upload_file(image.image_path)
    db.delete(image)
    db.commit()
    return {"detail": "삭제되었습니다."}


# ── 식단 DB 관리 ──

@router.get("/items", response_model=list[MealItemResponse])
def get_meal_items(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(MealItem)
    if start_date:
        query = query.filter(MealItem.date >= start_date)
    if end_date:
        query = query.filter(MealItem.date <= end_date)
    return query.order_by(MealItem.date, MealItem.meal_type).all()


@router.post("/items", response_model=MealItemResponse)
def create_meal_item(
    data: MealItemCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    item = MealItem(**data.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/items/{item_id}", response_model=MealItemResponse)
def update_meal_item(
    item_id: int,
    data: MealItemUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    item = db.query(MealItem).filter(MealItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="식단 항목을 찾을 수 없습니다.")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/items/{item_id}")
def delete_meal_item(
    item_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    item = db.query(MealItem).filter(MealItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="식단 항목을 찾을 수 없습니다.")
    db.delete(item)
    db.commit()
    return {"detail": "삭제되었습니다."}
