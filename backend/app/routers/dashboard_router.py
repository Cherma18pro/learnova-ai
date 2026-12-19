from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app import models
from app.auth import get_current_user

router = APIRouter(tags=["Learning Dashboard"])


@router.get("/api/dashboard")
def dashboard_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    chats_count = db.query(func.count(models.ChatHistory.chat_id)).filter(
        models.ChatHistory.user_id == current_user.user_id
    ).scalar()
    notes_count = db.query(func.count(models.Note.note_id)).filter(
        models.Note.user_id == current_user.user_id
    ).scalar()
    quizzes = db.query(models.Quiz).filter(models.Quiz.user_id == current_user.user_id).all()
    plans_count = db.query(func.count(models.StudyPlan.plan_id)).filter(
        models.StudyPlan.user_id == current_user.user_id
    ).scalar()

    scored = [q.score for q in quizzes if q.score is not None]
    avg_score = round(sum(scored) / len(scored), 2) if scored else None

    return {
        "name": current_user.name,
        "questions_asked": chats_count,
        "notes_uploaded": notes_count,
        "quizzes_taken": len(quizzes),
        "average_quiz_score": avg_score,
        "study_plans_created": plans_count,
    }
