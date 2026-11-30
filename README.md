# ResumeMatch AI (Direct LLM APIs + Optional Backend)

Tailor your resume to any job: live keyword/ATS matching, AI advice, **one-click Auto-optimize**, and download (.docx / .pdf / .txt).

- **Server-side AI Integration**: Uses **Groq**, **Google Gemini**, or **OpenAI** through the FastAPI backend. Provider keys are never placed in frontend code, browser storage, or browser requests.
- **Provider selection**: Select Auto or a preferred provider in the web UI. The backend tries configured providers and fallback models.
- **Backend**: FastAPI handles AI requests and optionally uses MongoDB to save/restore resume versions.

---

## Quick Start (Frontend)

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

Create `backend/.env` from the example if it does not exist, then set at least one provider key there (never in the frontend). Do not overwrite an existing `.env`:

```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1          # Windows PowerShell (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# Edit .env and set at least one provider key before continuing.
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

If a key was ever placed in `frontend/.env`, frontend source/build files, or committed to Git, revoke it and create a replacement. Removing it from the current files does not remove it from earlier commits.

- When the backend is running, a **History** tab appears automatically in the app if storage is configured.
- API documentation: http://127.0.0.1:8000/docs
