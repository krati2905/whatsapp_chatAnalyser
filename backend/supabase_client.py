"""
Supabase Client
─────────────────────────────────────────────────────────────────────────────
This module supports two persistence modes:
  1) Supabase when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are configured
  2) Local JSON storage when no Supabase credentials are present

Local storage file:
  backend/local_sessions.json
"""

import json
import os
import uuid
from pathlib import Path
from typing import Optional

from supabase import create_client, Client

_client: Optional[Client] = None
LOCAL_DB_PATH = Path(__file__).resolve().parent / "local_sessions.json"


def _use_supabase() -> bool:
    return bool(os.environ.get("SUPABASE_URL") and os.environ.get("SUPABASE_SERVICE_ROLE_KEY"))


def _ensure_local_db() -> None:
    if not LOCAL_DB_PATH.exists():
        LOCAL_DB_PATH.write_text("[]", encoding="utf-8")


def _load_local_rows() -> list[dict]:
    _ensure_local_db()
    try:
        return json.loads(LOCAL_DB_PATH.read_text(encoding="utf-8")) or []
    except json.JSONDecodeError:
        return []


def _save_local_rows(rows: list[dict]) -> None:
    LOCAL_DB_PATH.write_text(json.dumps(rows, indent=2), encoding="utf-8")


def get_client() -> Client:
    global _client
    if _client is None:
        if not _use_supabase():
            raise RuntimeError("Supabase is not configured.")

        url = os.environ.get("SUPABASE_URL", "")
        key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")
        if not url or not key:
            raise RuntimeError(
                "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env"
            )
        _client = create_client(url, key)
    return _client


def save_session(
    stats: dict,
    ai_insights: list,
    chat_context: str,
) -> str:
    """Persist analysis results. Returns the new session UUID."""
    clean_stats = {k: v for k, v in stats.items() if k != '_sample_messages'}
    session_id = str(uuid.uuid4())

    if _use_supabase():
        try:
            client = get_client()
            response = (
                client.table("analysis_sessions")
                .insert({
                    "stats": clean_stats,
                    "ai_insights": ai_insights,
                    "chat_context": chat_context,
                    "message_count": stats.get("total_messages", 0),
                })
                .execute()
            )
            session_id = response.data[0]["id"]
            return session_id
        except Exception as exc:
            print(f"⚠️ Supabase save failed: {exc}. Falling back to local storage.")

    rows = _load_local_rows()
    rows.append({
        "id": session_id,
        "created_at": None,
        "stats": clean_stats,
        "ai_insights": ai_insights,
        "chat_context": chat_context,
        "message_count": stats.get("total_messages", 0),
    })
    _save_local_rows(rows)
    return session_id


def load_session(session_id: str) -> Optional[dict]:
    """Load a previously saved session by UUID."""
    if _use_supabase():
        try:
            client = get_client()
            response = (
                client.table("analysis_sessions")
                .select("*")
                .eq("id", session_id)
                .single()
                .execute()
            )
            return response.data
        except Exception as exc:
            print(f"⚠️ Supabase load failed: {exc}. Falling back to local storage.")

    rows = _load_local_rows()
    for row in rows:
        if row.get("id") == session_id:
            return row
    return None

