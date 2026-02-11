from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine, SessionLocal, Base
from app.models import *  # noqa: F401, F403
from app.models.user import User
from app.auth.jwt import get_password_hash
from app.routers import auth, center, teachers, programs, gallery, meals, inquiries


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables
    Base.metadata.create_all(bind=engine)
    # Create default admin user
    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.username == settings.ADMIN_USERNAME).first()
        if not existing:
            admin = User(
                username=settings.ADMIN_USERNAME,
                password_hash=get_password_hash(settings.ADMIN_PASSWORD),
            )
            db.add(admin)
            db.commit()
    finally:
        db.close()
    yield


app = FastAPI(title="누리보듬 어린이집", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(center.router)
app.include_router(teachers.router)
app.include_router(programs.router)
app.include_router(gallery.router)
app.include_router(meals.router)
app.include_router(inquiries.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
