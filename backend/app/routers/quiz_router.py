from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.services.ai_service import generate_quiz

router = APIRouter(tags=["AI Quiz Generator"])


@router.post("/api/quiz/generate", response_model=schemas.QuizResponse)
def create_quiz(
    payload: schemas.QuizGenerateRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if not payload.topic.strip():
        raise HTTPException(status_code=400, detail="Topic cannot be empty.")

    questions = generate_quiz(payload.topic, payload.num_questions, payload.difficulty)

    quiz = models.Quiz(user_id=current_user.user_id, topic=payload.topic, questions=questions)
    db.add(quiz)
    db.commit()
    db.refresh(quiz)
    return quiz


@router.get("/api/quiz/history", response_model=list[schemas.QuizResponse])
def quiz_history(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return (
        db.query(models.Quiz)
        .filter(models.Quiz.user_id == current_user.user_id)
        .order_by(models.Quiz.created_at.desc())
        .all()
    )


@router.post("/api/quiz/{quiz_id}/submit")
def submit_quiz_score(
    quiz_id: str,
    answers: dict,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    quiz = (
        db.query(models.Quiz)
        .filter(models.Quiz.quiz_id == quiz_id, models.Quiz.user_id == current_user.user_id)
        .first()
    )
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found.")

    total = len(quiz.questions)
    correct = 0
    for i, q in enumerate(quiz.questions):
        submitted = answers.get(str(i))
        if submitted is not None and submitted == q.get("correct_answer"):
            correct += 1

    score = round((correct / total) * 100, 2) if total else 0
    quiz.score = score
    db.commit()
    return {"quiz_id": quiz_id, "score": score, "correct": correct, "total": total}
