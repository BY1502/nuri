from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.teacher import Teacher
from app.models.user import User
from app.schemas.teacher import TeacherResponse, TeacherCreate, TeacherUpdate
from app.auth.deps import get_current_user
from app.utils.file_upload import save_upload_file, delete_upload_file

router = APIRouter(prefix="/api/teachers", tags=["teachers"])


@router.get("", response_model=list[TeacherResponse])
def get_teachers(db: Session = Depends(get_db)):
    return db.query(Teacher).filter(Teacher.is_active == True).order_by(Teacher.sort_order).all()


@router.get("/all", response_model=list[TeacherResponse])
def get_all_teachers(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return db.query(Teacher).order_by(Teacher.sort_order).all()


@router.post("", response_model=TeacherResponse)
async def create_teacher(
    name: str = Form(...),
    position: str = Form(...),
    bio: str = Form(default=""),
    sort_order: int = Form(default=0),
    photo: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    photo_path = None
    if photo:
        photo_path = await save_upload_file(photo, subfolder="teachers")
    teacher = Teacher(
        name=name,
        position=position,
        bio=bio or None,
        photo_path=photo_path,
        sort_order=sort_order,
    )
    db.add(teacher)
    db.commit()
    db.refresh(teacher)
    return teacher


@router.put("/{teacher_id}", response_model=TeacherResponse)
async def update_teacher(
    teacher_id: int,
    name: str | None = Form(default=None),
    position: str | None = Form(default=None),
    bio: str | None = Form(default=None),
    sort_order: int | None = Form(default=None),
    is_active: bool | None = Form(default=None),
    photo: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="교사를 찾을 수 없습니다.")
    if name is not None:
        teacher.name = name
    if position is not None:
        teacher.position = position
    if bio is not None:
        teacher.bio = bio or None
    if sort_order is not None:
        teacher.sort_order = sort_order
    if is_active is not None:
        teacher.is_active = is_active
    if photo:
        if teacher.photo_path:
            delete_upload_file(teacher.photo_path)
        teacher.photo_path = await save_upload_file(photo, subfolder="teachers")
    db.commit()
    db.refresh(teacher)
    return teacher


@router.delete("/{teacher_id}")
def delete_teacher(
    teacher_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="교사를 찾을 수 없습니다.")
    if teacher.photo_path:
        delete_upload_file(teacher.photo_path)
    db.delete(teacher)
    db.commit()
    return {"detail": "삭제되었습니다."}
