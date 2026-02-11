import os
import uuid
from pathlib import Path

from fastapi import UploadFile, HTTPException
from PIL import Image

from app.config import settings

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
MAX_IMAGE_DIMENSION = 1920


def get_upload_dir() -> Path:
    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    return upload_dir


async def save_upload_file(file: UploadFile, subfolder: str = "") -> str:
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"허용되지 않는 파일 형식입니다: {ext}")

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="파일 크기가 10MB를 초과합니다.")

    upload_dir = get_upload_dir()
    if subfolder:
        upload_dir = upload_dir / subfolder
        upload_dir.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid.uuid4().hex}{ext}"
    file_path = upload_dir / filename

    with open(file_path, "wb") as f:
        f.write(content)

    # Resize large images
    try:
        with Image.open(file_path) as img:
            if max(img.size) > MAX_IMAGE_DIMENSION:
                img.thumbnail((MAX_IMAGE_DIMENSION, MAX_IMAGE_DIMENSION), Image.LANCZOS)
                img.save(file_path, quality=85, optimize=True)
    except Exception:
        pass  # Not an image or can't process - keep original

    relative_path = f"/uploads/{subfolder}/{filename}" if subfolder else f"/uploads/{filename}"
    return relative_path


def delete_upload_file(file_path: str) -> None:
    if not file_path:
        return
    # Convert URL path to filesystem path
    relative = file_path.lstrip("/")
    if relative.startswith("uploads/"):
        relative = relative[len("uploads/"):]
    full_path = get_upload_dir() / relative
    if full_path.exists():
        os.remove(full_path)
