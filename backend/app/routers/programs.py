from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.program import Program, ProgramCategory
from app.models.user import User
from app.schemas.program import ProgramResponse
from app.auth.deps import get_current_user
from app.utils.file_upload import save_upload_file, delete_upload_file

router = APIRouter(prefix="/api/programs", tags=["programs"])


@router.get("", response_model=list[ProgramResponse])
def get_programs(
    category: ProgramCategory | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Program)
    if category:
        query = query.filter(Program.category == category)
    return query.order_by(Program.sort_order).all()


@router.post("", response_model=ProgramResponse)
async def create_program(
    category: ProgramCategory = Form(...),
    title: str = Form(...),
    description: str = Form(default=""),
    sort_order: int = Form(default=0),
    image: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    image_path = None
    if image:
        image_path = await save_upload_file(image, subfolder="programs")
    program = Program(
        category=category,
        title=title,
        description=description or None,
        image_path=image_path,
        sort_order=sort_order,
    )
    db.add(program)
    db.commit()
    db.refresh(program)
    return program


@router.put("/{program_id}", response_model=ProgramResponse)
async def update_program(
    program_id: int,
    category: ProgramCategory | None = Form(default=None),
    title: str | None = Form(default=None),
    description: str | None = Form(default=None),
    sort_order: int | None = Form(default=None),
    image: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    program = db.query(Program).filter(Program.id == program_id).first()
    if not program:
        raise HTTPException(status_code=404, detail="프로그램을 찾을 수 없습니다.")
    if category is not None:
        program.category = category
    if title is not None:
        program.title = title
    if description is not None:
        program.description = description or None
    if sort_order is not None:
        program.sort_order = sort_order
    if image:
        if program.image_path:
            delete_upload_file(program.image_path)
        program.image_path = await save_upload_file(image, subfolder="programs")
    db.commit()
    db.refresh(program)
    return program


@router.delete("/{program_id}")
def delete_program(
    program_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    program = db.query(Program).filter(Program.id == program_id).first()
    if not program:
        raise HTTPException(status_code=404, detail="프로그램을 찾을 수 없습니다.")
    if program.image_path:
        delete_upload_file(program.image_path)
    db.delete(program)
    db.commit()
    return {"detail": "삭제되었습니다."}
