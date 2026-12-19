from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.services.document_service import extract_text
from app.services.ai_service import summarize_text, answer_from_context
from app.services.rag_service import build_index, query_index

router = APIRouter(tags=["Notes Summarizer & RAG Assistant"])

MAX_FILE_SIZE_MB = 15


@router.post("/api/notes/upload", response_model=schemas.NoteResponse)
async def upload_note(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"File too large. Max size is {MAX_FILE_SIZE_MB}MB.")

    # extract_text already guards against unsupported/corrupt files (PRD edge case)
    text = extract_text(file.filename, file_bytes)
    summary = summarize_text(text)

    note = models.Note(
        user_id=current_user.user_id,
        file_name=file.filename,
        extracted_text=text,
        summary=summary,
    )
    db.add(note)
    db.commit()
    db.refresh(note)

    # Build the RAG vector index for this note so it can be queried later
    index_path = build_index(note.note_id, text)
    note.vector_index_path = index_path
    db.commit()
    db.refresh(note)

    return note


@router.get("/api/notes", response_model=list[schemas.NoteResponse])
def list_notes(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return (
        db.query(models.Note)
        .filter(models.Note.user_id == current_user.user_id)
        .order_by(models.Note.uploaded_at.desc())
        .all()
    )


@router.post("/api/notes/query", response_model=schemas.NotesQueryResponse)
def query_note(
    payload: schemas.NotesQueryRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    note = (
        db.query(models.Note)
        .filter(models.Note.note_id == payload.note_id, models.Note.user_id == current_user.user_id)
        .first()
    )
    if not note:
        # PRD edge case: unauthorized users should not access another user's data
        raise HTTPException(status_code=404, detail="Note not found.")

    if not payload.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    chunks = query_index(note.note_id, payload.question)
    if not chunks:
        answer = "I couldn't find relevant content in this note to answer that question."
    else:
        answer = answer_from_context(payload.question, chunks)

    return schemas.NotesQueryResponse(answer=answer, source_note=note.file_name)
