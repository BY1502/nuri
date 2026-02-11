from __future__ import annotations

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.gallery import GalleryPost, GalleryImage
from app.models.user import User
from app.schemas.gallery import GalleryPostResponse, GalleryPostListItem
from app.auth.deps import get_current_user
from app.utils.file_upload import save_upload_file, delete_upload_file

router = APIRouter(prefix="/api/gallery", tags=["gallery"])


@router.get("", response_model=list[GalleryPostListItem])
def get_gallery_posts(
    page: int = Query(default=1, ge=1),
    size: int = Query(default=12, ge=1, le=100),
    db: Session = Depends(get_db),
):
    offset = (page - 1) * size
    posts = (
        db.query(GalleryPost)
        .order_by(GalleryPost.date.desc(), GalleryPost.created_at.desc())
        .offset(offset)
        .limit(size)
        .all()
    )
    result = []
    for post in posts:
        thumbnail = post.images[0].image_path if post.images else None
        result.append(
            GalleryPostListItem(
                id=post.id,
                title=post.title,
                date=post.date,
                created_at=post.created_at,
                thumbnail=thumbnail,
            )
        )
    return result


@router.get("/count")
def get_gallery_count(db: Session = Depends(get_db)):
    count = db.query(GalleryPost).count()
    return {"count": count}


@router.get("/{post_id}", response_model=GalleryPostResponse)
def get_gallery_post(post_id: int, db: Session = Depends(get_db)):
    post = db.query(GalleryPost).filter(GalleryPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")
    return post


@router.post("", response_model=GalleryPostResponse)
async def create_gallery_post(
    title: str = Form(...),
    content: str = Form(default=""),
    date: date = Form(...),
    images: list[UploadFile] = File(...),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    post = GalleryPost(title=title, content=content or None, date=date)
    db.add(post)
    db.flush()

    for i, img_file in enumerate(images):
        image_path = await save_upload_file(img_file, subfolder="gallery")
        gallery_image = GalleryImage(
            post_id=post.id, image_path=image_path, sort_order=i
        )
        db.add(gallery_image)

    db.commit()
    db.refresh(post)
    return post


@router.put("/{post_id}", response_model=GalleryPostResponse)
async def update_gallery_post(
    post_id: int,
    title: str = Form(...),
    content: str = Form(default=""),
    date: date = Form(...),
    new_images: list[UploadFile] = File(default=[]),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    post = db.query(GalleryPost).filter(GalleryPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")

    post.title = title
    post.content = content or None
    post.date = date

    if new_images and len(new_images) > 0:
        # 첫 번째 파일이 실제 파일인지 확인 (빈 파일이 아닌지)
        if new_images[0].filename:
            max_order = max((img.sort_order for img in post.images), default=-1)
            for i, img_file in enumerate(new_images):
                if img_file.filename:  # 실제 파일이 있을 때만
                    image_path = await save_upload_file(img_file, subfolder="gallery")
                    gallery_image = GalleryImage(
                        post_id=post.id, image_path=image_path, sort_order=max_order + 1 + i
                    )
                    db.add(gallery_image)

    db.commit()
    db.refresh(post)
    return post


@router.delete("/{post_id}")
def delete_gallery_post(
    post_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    post = db.query(GalleryPost).filter(GalleryPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")
    for img in post.images:
        delete_upload_file(img.image_path)
    db.delete(post)
    db.commit()
    return {"detail": "삭제되었습니다."}


@router.delete("/{post_id}/images/{image_id}")
def delete_gallery_image(
    post_id: int,
    image_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    image = (
        db.query(GalleryImage)
        .filter(GalleryImage.id == image_id, GalleryImage.post_id == post_id)
        .first()
    )
    if not image:
        raise HTTPException(status_code=404, detail="이미지를 찾을 수 없습니다.")
    delete_upload_file(image.image_path)
    db.delete(image)
    db.commit()
    return {"detail": "삭제되었습니다."}
