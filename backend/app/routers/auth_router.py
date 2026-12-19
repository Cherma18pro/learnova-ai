from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.auth import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(tags=["Authentication"])


@router.post("/api/register", response_model=schemas.TokenResponse)
def register(payload: schemas.RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    user = models.User(
        name=payload.name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        subjects=payload.subjects,
        language=payload.language,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.user_id)
    return schemas.TokenResponse(access_token=token, name=user.name, email=user.email)


@router.post("/api/login", response_model=schemas.TokenResponse)
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    # A fresh session token is issued here. The frontend stores this token
    # and uses it for every subsequent request — the user is never asked
    # to type their user id / email again for the rest of the session.
    token = create_access_token(user.user_id)
    return schemas.TokenResponse(access_token=token, name=user.name, email=user.email)


@router.get("/api/profile", response_model=schemas.ProfileResponse)
def profile(current_user: models.User = Depends(get_current_user)):
    return current_user
