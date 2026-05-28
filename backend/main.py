"""
WhatsInsight – FastAPI Backend
─────────────────────────────────────────────────────────────────────────────
Routes:
  POST /analyse       – Upload .txt, parse + analyse + AI insights
  POST /chat          – Conversational Q&A with LangGraph agent
  GET  /session/{id}  – Retrieve a saved session
  GET  /health        – Health check
"""

import json
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from parser import parse_chat
from analyzer import analyse_chat
from langgraph_agent import generate_insights, chat_with_agent
from supabase_client import save_session, load_session

# ── App ───────────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 WhatsInsight backend starting up…")
    yield
    print("👋 WhatsInsight backend shutting down.")

app = FastAPI(
    title="WhatsInsight API",
    description="AI-powered WhatsApp chat analyser",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────

ALLOWED_ORIGINS = os.environ.get("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Models ────────────────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    session_id: str
    message: str
    history: list[dict] = []


class ChatResponse(BaseModel):
    response: str
    session_id: str


# ── Helpers ───────────────────────────────────────────────────────────────────

def _build_context(stats: dict) -> str:
    """Create a compact context string for the LangGraph agent."""
    return json.dumps({
        'total_messages': stats.get('total_messages'),
        'participants': stats.get('participants'),
        'date_range': stats.get('date_range'),
        'days_span': stats.get('days_span'),
        'top_senders': stats.get('top_senders', [])[:8],
        'peak_hour': stats.get('peak_hour'),
        'peak_day': stats.get('peak_day'),
        'avg_message_length': stats.get('avg_message_length'),
        'avg_messages_per_day': stats.get('avg_messages_per_day'),
        'media_count': stats.get('media_count'),
        'media_breakdown': stats.get('media_breakdown'),
        'total_emojis': stats.get('total_emojis'),
        'top_emojis': stats.get('top_emojis', [])[:10],
        'top_words': stats.get('top_words', [])[:20],
        'sample_messages': stats.get('_sample_messages', [])[:100],
    }, indent=2)


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "ok", "service": "whatsinsight"}


@app.post("/analyse")
async def analyse(file: UploadFile = File(...)):
    """
    Upload a WhatsApp .txt export.
    Returns stats + AI insights + session_id.
    """
    # Validate file type
    if not file.filename.endswith(".txt"):
        raise HTTPException(status_code=400, detail="Only .txt files are supported. Please export without media.")

    # Read file
    content = await file.read()
    try:
        raw_text = content.decode("utf-8")
    except UnicodeDecodeError:
        try:
            raw_text = content.decode("utf-8-sig")  # handles BOM
        except UnicodeDecodeError:
            try:
                raw_text = content.decode("cp1252")
            except UnicodeDecodeError:
                raw_text = content.decode("latin-1")

    # Normalise common WhatsApp export spacing and invisible characters.
    raw_text = raw_text.replace("\u202F", " ").replace("\u00A0", " ").replace("\ufeff", "")

    if len(raw_text.strip()) < 100:
        raise HTTPException(status_code=400, detail="File appears to be empty or too short.")

    # Parse
    try:
        parsed = parse_chat(raw_text)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    # Analyse
    try:
        stats = analyse_chat(parsed)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

    # AI Insights (LangGraph)
    try:
        ai_insights = generate_insights(stats)
    except Exception as e:
        print(f"⚠️  AI insights failed: {e}")
        ai_insights = []

    # Build context for later Q&A
    context = _build_context(stats)

    # Save to Supabase
    try:
        session_id = save_session(stats, ai_insights, context)
    except Exception as e:
        print(f"⚠️  Supabase save failed: {e} — continuing without persistence")
        import uuid
        session_id = str(uuid.uuid4())

    # Remove large internal field before returning
    clean_stats = {k: v for k, v in stats.items() if k != '_sample_messages'}

    return {
        "session_id": session_id,
        "stats": clean_stats,
        "ai_insights": ai_insights,
    }


@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """
    Conversational Q&A about the analysed chat.
    Requires a valid session_id from a previous /analyse call.
    """
    # Load context from Supabase
    try:
        session = load_session(req.session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found. Please re-upload your chat.")
        context = session.get("chat_context", "{}")
    except HTTPException:
        raise
    except Exception as e:
        print(f"⚠️  Supabase load failed: {e} — using empty context")
        context = "{}"

    # LangGraph agent
    try:
        response = chat_with_agent(
            message=req.message,
            history=req.history,
            context=context,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI agent error: {str(e)}")

    return ChatResponse(response=response, session_id=req.session_id)


@app.get("/session/{session_id}")
async def get_session(session_id: str):
    """Retrieve a previously analysed session."""
    try:
        session = load_session(session_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")

    return session


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
