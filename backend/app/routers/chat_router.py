from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.services.ai_service import answer_doubt

router = APIRouter(tags=["AI Doubt Solver"])


@router.post("/api/chat", response_model=schemas.ChatResponse)
def chat(
    payload: schemas.ChatRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    # Pull recent history for this user to support natural follow-up questions
    recent = (
        db.query(models.ChatHistory)
        .filter(models.ChatHistory.user_id == current_user.user_id)
        .order_by(desc(models.ChatHistory.timestamp))
        .limit(5)
        .all()
    )
    history = [(c.question, c.answer) for c in reversed(recent)]

    answer = answer_doubt(question, history)

    chat_entry = models.ChatHistory(user_id=current_user.user_id, question=question, answer=answer)
    db.add(chat_entry)
    db.commit()
    db.refresh(chat_entry)
    return chat_entry


@router.get("/api/chat/history", response_model=list[schemas.ChatResponse])
def chat_history(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return (
        db.query(models.ChatHistory)
        .filter(models.ChatHistory.user_id == current_user.user_id)
        .order_by(models.ChatHistory.timestamp)
        .all()
    )
