from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.services.ai_service import generate_study_plan

router = APIRouter(tags=["Personalized Study Planner"])


@router.post("/api/study-plan/create", response_model=schemas.StudyPlanResponse)
def create_study_plan(
    payload: schemas.StudyPlanRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    days_available = (payload.exam_date - date.today()).days
    if days_available <= 0:
        raise HTTPException(status_code=400, detail="Exam date must be in the future.")
    if not payload.subjects:
        raise HTTPException(status_code=400, detail="Please provide at least one subject.")

    schedule = generate_study_plan(
        payload.exam_date.isoformat(), payload.subjects, payload.hours_per_day, days_available
    )

    plan = models.StudyPlan(
        user_id=current_user.user_id,
        exam_date=payload.exam_date,
        subjects=payload.subjects,
        daily_schedule=schedule,
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return plan


@router.get("/api/study-plan", response_model=list[schemas.StudyPlanResponse])
def list_plans(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return (
        db.query(models.StudyPlan)
        .filter(models.StudyPlan.user_id == current_user.user_id)
        .order_by(models.StudyPlan.created_at.desc())
        .all()
    )
