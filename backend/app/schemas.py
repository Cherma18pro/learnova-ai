"""
Pydantic schemas used for request validation and response serialization.
"""
from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


# ---------- Auth ----------
class RegisterRequest(BaseModel):
    name: str = Field(min_length=1)
    email: EmailStr
    password: str = Field(min_length=6)
    subjects: list[str] = []
    language: str = "English"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    name: str
    email: str


class ProfileResponse(BaseModel):
    user_id: str
    name: str
    email: str
    created_at: datetime
    subjects: list[str]
    language: str

    class Config:
        from_attributes = True


# ---------- Chat ----------
class ChatRequest(BaseModel):
    question: str = Field(min_length=1)


class ChatResponse(BaseModel):
    chat_id: str
    question: str
    answer: str
    timestamp: datetime

    class Config:
        from_attributes = True


# ---------- Notes ----------
class NoteResponse(BaseModel):
    note_id: str
    file_name: str
    summary: str
    uploaded_at: datetime

    class Config:
        from_attributes = True


class NotesQueryRequest(BaseModel):
    note_id: str
    question: str = Field(min_length=1)


class NotesQueryResponse(BaseModel):
    answer: str
    source_note: str


# ---------- Quiz ----------
class QuizGenerateRequest(BaseModel):
    topic: str = Field(min_length=1)
    num_questions: int = Field(default=5, ge=1, le=20)
    difficulty: str = "medium"


class QuizResponse(BaseModel):
    quiz_id: str
    topic: str
    questions: list

    class Config:
        from_attributes = True


# ---------- Study Plan ----------
class StudyPlanRequest(BaseModel):
    exam_date: date
    subjects: list[str] = Field(min_length=1)
    hours_per_day: float = 2.0


class StudyPlanResponse(BaseModel):
    plan_id: str
    exam_date: date
    subjects: list[str]
    daily_schedule: list

    class Config:
        from_attributes = True


# ---------- Quote ----------
class QuoteResponse(BaseModel):
    quote: str
    author: Optional[str] = None
