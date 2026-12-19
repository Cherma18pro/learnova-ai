"""
Daily Motivation System.
Uses a curated local list (no external API/key required, always free and
always available even offline). Rotates deterministically by date so every
user sees the same "quote of the day", plus a personalized welcome line.
"""
import random
from datetime import date

QUOTES = [
    ("Small progress every day creates big achievements.", "Learnova AI"),
    ("The expert in anything was once a beginner.", "Helen Hayes"),
    ("Success is the sum of small efforts repeated day in and day out.", "Robert Collier"),
    ("Learning never exhausts the mind.", "Leonardo da Vinci"),
    ("Push yourself, because no one else is going to do it for you.", "Unknown"),
    ("Believe you can, and you're halfway there.", "Theodore Roosevelt"),
    ("Don't watch the clock; do what it does — keep going.", "Sam Levenson"),
    ("The beautiful thing about learning is nobody can take it away from you.", "B.B. King"),
    ("Discipline is the bridge between goals and accomplishment.", "Jim Rohn"),
    ("Your future is created by what you do today, not tomorrow.", "Unknown"),
    ("Dream big. Start small. Act now.", "Robin Sharma"),
    ("Focus on progress, not perfection.", "Unknown"),
]


def get_daily_quote() -> tuple[str, str]:
    index = date.today().toordinal() % len(QUOTES)
    return QUOTES[index]


def get_random_quote() -> tuple[str, str]:
    return random.choice(QUOTES)
