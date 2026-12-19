"""
Generative AI wrapper.

Primary path : Google Gemini API (free tier — get a key at
                https://aistudio.google.com/app/apikey and put it in .env
                as GEMINI_API_KEY).
Fallback path: a local, fully open-source HuggingFace text2text model
                (google/flan-t5-base) so the whole app still works with
                ZERO paid services and ZERO API keys if the user prefers.

Every other module (chat, notes summarizer, RAG, quiz, study planner)
calls `generate_text()` — they never care which backend actually answered.
"""
import json
import logging
from functools import lru_cache

from app.config import settings

logger = logging.getLogger("learnova.ai")

_gemini_model = None
_local_pipeline = None


def _get_gemini():
    global _gemini_model
    if _gemini_model is None and settings.GEMINI_API_KEY:
        import google.generativeai as genai

        genai.configure(api_key=settings.GEMINI_API_KEY)
        _gemini_model = genai.GenerativeModel("gemini-3.5-flash-lite")
    return _gemini_model


@lru_cache(maxsize=1)
def _get_local_pipeline():
    """Lazily loads a small open-source model the first time it's needed."""
    from transformers import pipeline

    logger.info("Loading local open-source fallback model (flan-t5-base)...")
    return pipeline("text2text-generation", model="google/flan-t5-base", max_new_tokens=512)


def generate_text(prompt: str, system_instruction: str = "") -> str:
    """
    Returns model output as plain text. Tries Gemini first (if configured),
    falls back to the local open-source model automatically on any failure.
    """
    full_prompt = f"{system_instruction}\n\n{prompt}".strip()

    gemini = _get_gemini()
    if gemini is not None:
        try:
            response = gemini.generate_content(full_prompt)
            return response.text.strip()
        except Exception as exc:  # noqa: BLE001
            logger.warning("Gemini call failed (%s); falling back to local model.", exc)

    try:
        pipe = _get_local_pipeline()
        result = pipe(full_prompt)[0]["generated_text"]
        return result.strip()
    except Exception as exc:  # noqa: BLE001
        logger.error("Local model also failed: %s", exc)
        return (
            "I'm having trouble reaching the AI model right now. "
            "Please check your GEMINI_API_KEY in the .env file, or make sure "
            "the 'transformers' fallback model finished downloading, then try again."
        )


def generate_json(prompt: str, system_instruction: str = "") -> dict | list:
    """
    Asks the model for strictly-JSON output and parses it. Used by the
    quiz generator and study planner, which need structured data.
    """
    strict_prompt = (
        f"{prompt}\n\nRespond with STRICT JSON only. No markdown fences, "
        "no commentary, no extra text before or after the JSON."
    )
    raw = generate_text(strict_prompt, system_instruction)
    cleaned = raw.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        logger.warning("Model did not return valid JSON, using heuristic fallback.")
        raise


# ---------------------------------------------------------------------
# Feature-specific helpers
# ---------------------------------------------------------------------

def answer_doubt(question: str, history: list[tuple[str, str]] | None = None) -> str:
    system = (
        "You are Learnova AI, a friendly and encouraging academic tutor for students. "
        "Explain concepts simply and clearly, step by step. Keep answers focused, "
        "accurate, and appropriate for a student audience. If the question is unclear, "
        "ask a short clarifying question."
    )
    context = ""
    if history:
        context = "\n".join(f"Student: {q}\nLearnova AI: {a}" for q, a in history[-5:])
        context = f"Previous conversation:\n{context}\n\n"
    return generate_text(f"{context}Student's question: {question}", system)


def summarize_text(text: str, max_points: int = 8) -> str:
    system = (
        "You are an expert academic note summarizer. Read the study material and "
        f"produce a concise summary with up to {max_points} key bullet points, "
        "covering the most important concepts a student should remember."
    )
    # Guard against extremely long documents overwhelming the prompt
    trimmed = text[:12000]
    return generate_text(trimmed, system)


def answer_from_context(question: str, context_chunks: list[str]) -> str:
    system = (
        "You are Learnova AI's notes assistant. Answer the student's question using "
        "ONLY the provided context from their uploaded notes. If the answer isn't in "
        "the context, say you couldn't find it in the uploaded material."
    )
    context = "\n---\n".join(context_chunks)
    prompt = f"Context from the student's notes:\n{context}\n\nQuestion: {question}"
    return generate_text(prompt, system)


def generate_quiz(topic: str, num_questions: int, difficulty: str) -> list[dict]:
    system = (
        "You are Learnova AI's quiz generator. Create clear, accurate multiple-choice "
        "questions for students."
    )
    prompt = (
        f"Create {num_questions} multiple-choice questions about '{topic}' "
        f"at {difficulty} difficulty. "
        'Return a JSON array like: [{"question": "...", "options": ["A","B","C","D"], '
        '"correct_answer": "A", "explanation": "..."}]'
    )
    try:
        data = generate_json(prompt, system)
        if isinstance(data, list) and data:
            return data
    except Exception:  # noqa: BLE001
        pass

    # Heuristic offline fallback so the feature never hard-fails
    return [
        {
            "question": f"Sample question {i + 1} about {topic} (AI model unavailable — "
            f"configure GEMINI_API_KEY or the local model for real questions).",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correct_answer": "Option A",
            "explanation": "Placeholder explanation.",
        }
        for i in range(num_questions)
    ]


def generate_study_plan(exam_date_str: str, subjects: list[str], hours_per_day: float, days_available: int) -> list[dict]:
    system = (
        "You are Learnova AI's study planner. Build a realistic, balanced daily study "
        "schedule that rotates subjects, includes short breaks, and increases revision "
        "frequency as the exam date approaches."
    )
    prompt = (
        f"Exam date: {exam_date_str}. Days available: {days_available}. "
        f"Subjects: {', '.join(subjects)}. Study hours per day: {hours_per_day}. "
        'Return a JSON array, one object per day, like: '
        '[{"day": 1, "date": "YYYY-MM-DD", "subjects": [{"subject": "Math", '
        '"topic": "...", "hours": 1}], "notes": "..."}]'
    )
    try:
        data = generate_json(prompt, system)
        if isinstance(data, list) and data:
            return data
    except Exception:  # noqa: BLE001
        pass

    # Heuristic offline fallback: simple round-robin schedule
    schedule = []
    for day in range(1, days_available + 1):
        subject = subjects[(day - 1) % len(subjects)]
        schedule.append(
            {
                "day": day,
                "subjects": [{"subject": subject, "topic": "Review & practice", "hours": hours_per_day}],
                "notes": "Auto-generated fallback plan (AI model unavailable).",
            }
        )
    return schedule
