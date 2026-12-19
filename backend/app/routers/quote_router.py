from fastapi import APIRouter, Depends
from app.services.quote_service import get_daily_quote
from app.auth import get_current_user
from app import models, schemas

router = APIRouter(tags=["Daily Motivation"])


@router.get("/api/quote", response_model=schemas.QuoteResponse)
def daily_quote():
    quote, author = get_daily_quote()
    return schemas.QuoteResponse(quote=quote, author=author)
