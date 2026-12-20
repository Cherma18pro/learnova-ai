"""
Learnova AI — Intelligent Student Learning Assistant
FastAPI application entrypoint.

Run with:
    uvicorn app.main:app --reload
"""
import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.database import Base, engine
from app import models  # noqa: F401  (ensures models are registered before create_all)
from app.routers import (
    auth_router,
    chat_router,
    notes_router,
    quiz_router,
    study_plan_router,
    quote_router,
    dashboard_router,
)

logging.basicConfig(level=logging.INFO)

# Creates learnova.db and all tables automatically on first run
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Learnova AI API",
    description="Backend for Learnova AI — Intelligent Student Learning Assistant",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN, "http://localhost:5173", "https://learnova-ai-eight.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    # PRD edge case: the app should never crash outright on bad input
    logging.exception("Unhandled error on %s", request.url)
    return JSONResponse(status_code=500, content={"detail": "Something went wrong. Please try again."})


app.include_router(auth_router.router)
app.include_router(chat_router.router)
app.include_router(notes_router.router)
app.include_router(quiz_router.router)
app.include_router(study_plan_router.router)
app.include_router(quote_router.router)
app.include_router(dashboard_router.router)


@app.get("/")
def root():
    return {"message": "Learnova AI backend is running.", "docs": "/docs"}


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
