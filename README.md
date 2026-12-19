# Learnova AI — Intelligent Student Learning Assistant

**Learn Smarter. Grow Faster.**

A full-stack Generative AI student learning assistant: AI doubt solving, notes
summarization, a RAG-based notes Q&A assistant, AI quiz generation, a
personalized study planner, and a daily motivation system — wrapped in a
modern dark "GenAI" UI (Electric Blue + Violet, glassmorphism).

---

## 1. Tech stack (as specified in the PRD)

| Layer | Tech |
|---|---|
| Frontend | React.js 18.3.1, Tailwind CSS 3.4.7, JavaScript ES6+ (Vite) |
| Backend | Python 3.12, FastAPI 0.112.0 |
| Database | SQLite 3 + SQLAlchemy 2.0 |
| AI / GenAI | Gemini API (free tier) with an automatic open-source local fallback, LangChain 0.2, Sentence-Transformers 3.0, FAISS 1.8 |
| Auth | JWT-based authentication + secure session management |
| Documents | PyPDF2, python-docx |
| Deployment | GitHub, Vercel (frontend), Render (backend) |

Every AI/ML component is free and open-source by default. Gemini is optional —
if you don't set an API key, the app automatically uses a local HuggingFace
model (`flan-t5-base`) instead, so it runs with **zero paid services**.

---

## 2. Project structure

```
learnova-ai/
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI app, CORS, router wiring
│   │   ├── config.py              # env-based settings
│   │   ├── database.py            # SQLAlchemy engine/session
│   │   ├── models.py              # User, Note, ChatHistory, Quiz, StudyPlan
│   │   ├── schemas.py             # Pydantic request/response models
│   │   ├── auth.py                # JWT + password hashing + get_current_user
│   │   ├── routers/
│   │   │   ├── auth_router.py     # /api/register /api/login /api/profile
│   │   │   ├── chat_router.py     # /api/chat  (AI doubt solver)
│   │   │   ├── notes_router.py    # /api/notes/upload /api/notes/query
│   │   │   ├── quiz_router.py     # /api/quiz/generate
│   │   │   ├── study_plan_router.py # /api/study-plan/create
│   │   │   ├── quote_router.py    # /api/quote
│   │   │   └── dashboard_router.py# /api/dashboard
│   │   └── services/
│   │       ├── ai_service.py      # Gemini + local-model wrapper, prompts
│   │       ├── document_service.py# PDF/DOCX text extraction
│   │       ├── rag_service.py     # chunking + embeddings + FAISS
│   │       └── quote_service.py   # motivation quotes
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── pages/                 # Login, Register, Dashboard, Chatbot,
    │   │                           # NotesSummarizer, QuizGenerator, StudyPlanner
    │   ├── components/            # AppLayout, GlassCard, MotivationQuote, ProtectedRoute
    │   ├── context/AuthContext.jsx# session state (JWT), no repeated ID prompts
    │   ├── api/axios.js           # attaches Bearer token to every request
    │   ├── App.jsx / main.jsx
    │   └── index.css              # dark theme + glassmorphism utility classes
    ├── tailwind.config.js         # Electric Blue / Violet design tokens
    ├── package.json
    └── .env.example
```

---

## 3. How authentication works (no repeated User ID prompts)

1. `POST /api/register` or `POST /api/login` returns a signed **JWT** containing
   the user's internal `user_id`.
2. The frontend stores that token and attaches it as `Authorization: Bearer <token>`
   on every request (see `frontend/src/api/axios.js`).
3. The backend's `get_current_user` dependency (`backend/app/auth.py`) decodes
   the token and loads the user — every endpoint knows "who's asking" from the
   session alone. The user is **never** asked to type or select a User ID again
   after login, satisfying the PRD's edge case #1.
4. If the token expires or is invalid, the frontend clears it and redirects to
   `/login` — a clean re-auth, not a broken app.

---

## 4. Local setup

### Prerequisites
- Node.js 18+ and npm
- Python 3.12
- (Optional) A free Gemini API key from https://aistudio.google.com/app/apikey

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env: set SECRET_KEY to a long random string.
# GEMINI_API_KEY is optional — leave blank to use the free local model.

uvicorn app.main:app --reload
# API docs: http://localhost:8000/docs
# The SQLite DB (learnova.db) and tables are created automatically on first run.
```

> **Note:** the first request to any AI feature will lazily download the
> open-source `all-MiniLM-L6-v2` embedding model (~80MB) and, if no Gemini key
> is set, the `flan-t5-base` fallback model (~250MB). This only happens once.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:8000
npm run dev
# App: http://localhost:5173
```

Open `http://localhost:5173`, register an account, and you'll land straight
on the personalized dashboard.

---

## 5. API endpoints (matches the PRD)

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/register` | Create new user account |
| POST | `/api/login` | Authenticate user, returns JWT |
| GET | `/api/profile` | Get current user's profile |
| POST | `/api/chat` | AI doubt solving |
| GET | `/api/chat/history` | Past Q&A for the chatbot UI |
| POST | `/api/notes/upload` | Upload PDF/DOCX, get summary + build RAG index |
| GET | `/api/notes` | List the user's uploaded notes |
| POST | `/api/notes/query` | Ask a question about a specific uploaded note (RAG) |
| POST | `/api/quiz/generate` | Generate an AI quiz on a topic |
| POST | `/api/quiz/{quiz_id}/submit` | Submit answers, get a score |
| POST | `/api/study-plan/create` | Generate a personalized study schedule |
| GET | `/api/quote` | Daily motivation quote |
| GET | `/api/dashboard` | Aggregated activity stats for the dashboard |

Interactive Swagger docs are auto-generated at `/docs`.

---

## 6. Deployment

### Backend → Render (free tier)
1. Push this repo to GitHub.
2. On Render: **New → Web Service**, connect the repo, root directory `backend`.
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables from `.env.example` (`SECRET_KEY`, `GEMINI_API_KEY`,
   `FRONTEND_ORIGIN` = your deployed Vercel URL).
6. Render's free disk is ephemeral — for production persistence, attach a
   Render Disk and point `DATABASE_URL` / the `vector_store` folder at it, or
   swap SQLite for Render's free PostgreSQL.

### Frontend → Vercel (free tier)
1. On Vercel: **New Project**, import the repo, root directory `frontend`.
2. Framework preset: Vite. Build command: `npm run build`. Output dir: `dist`.
3. Add environment variable `VITE_API_URL` = your Render backend URL.
4. Deploy. Vercel gives you a live HTTPS URL automatically.

### CORS
After deploying, update the backend's `FRONTEND_ORIGIN` env var to your live
Vercel URL and redeploy the backend so the browser is allowed to call the API.

---

## 7. Notes on the "free/open-source wherever possible" requirement

- **LLM**: Gemini free tier is the primary path; a local, open-source
  `flan-t5-base` model is the automatic fallback — no paid key required.
- **Embeddings**: `sentence-transformers/all-MiniLM-L6-v2` — free, runs locally.
- **Vector DB**: FAISS — free, local, no hosted service.
- **Database**: SQLite — free, file-based, zero config.
- **Auth**: JWT + `passlib`/`bcrypt` — free, no third-party auth provider.
- **Hosting**: Vercel + Render free tiers.

---

## 8. Edge cases handled

- Empty/invalid chat or quiz inputs are rejected with clear 400 errors.
- Unsupported or corrupt file uploads return a friendly error instead of
  crashing the app (`document_service.py`).
- Users can only ever query their own notes/quizzes/plans — enforced by
  filtering every query on the authenticated `user_id`.
- A global exception handler prevents any unhandled error from crashing the API.
- If both Gemini and the local model are unavailable, features degrade to a
  clear message or a heuristic fallback instead of failing silently.
