"""
LangGraph Agent
─────────────────────────────────────────────────────────────────────────────
Two workflows:
  1. generate_insights(stats)   – called once after analysis, returns 5 insight cards
  2. chat_with_agent(session_id, message, history, context) – conversational Q&A
"""

import json
import os
from typing import Annotated, TypedDict, Sequence

from dotenv import load_dotenv
load_dotenv()

try:
    import google.generativeai as genai
except ImportError:
    genai = None

# Conditional imports for OpenAI (only used if OpenAI is configured)
try:
    from langchain_core.messages import BaseMessage, HumanMessage, SystemMessage, AIMessage
    from langchain_openai import ChatOpenAI
    from langgraph.graph import StateGraph, END
    from langgraph.graph.message import add_messages
    LANGCHAIN_AVAILABLE = True
except (ImportError, AttributeError):
    LANGCHAIN_AVAILABLE = False


def _openai_configured() -> bool:
    return bool(os.environ.get("OPENAI_API_KEY"))


def _gemini_configured() -> bool:
    return bool(genai is not None and (os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")))


def _configure_gemini():
    if genai is None:
        raise RuntimeError("Gemini support is not installed.")
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY or GOOGLE_API_KEY is not configured.")
    genai.configure(api_key=api_key)


def _get_gemini_model(temperature: float = 0.3):
    _configure_gemini()
    model_name = os.environ.get("GEMINI_MODEL_NAME", "gemini-1.5-mini")
    return genai.GenerativeModel(model_name, generation_config={"temperature": temperature})


def _clean_response_text(raw: str) -> str:
    text = raw.strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[1].rsplit("```", 1)[0]
    return text.strip()


def _get_llm(temperature: float = 0.3):
    if not LANGCHAIN_AVAILABLE:
        raise RuntimeError("LangChain is not properly installed.")
    if not _openai_configured():
        raise RuntimeError("OPENAI_API_KEY is not configured.")
    return ChatOpenAI(model="gpt-4o-mini", temperature=temperature)


# ── 1. Auto-insights generation ───────────────────────────────────────────────

INSIGHTS_SYSTEM_PROMPT = """You are an expert data analyst specialising in communication patterns and social dynamics.
You will be given statistics from a WhatsApp chat export. Generate exactly 5 insightful, specific, and interesting observations.

Respond ONLY with a valid JSON array of objects, no markdown, no extra text.
Each object must have:
  - "category": short label (e.g. "Engagement", "Sentiment", "Pattern", "Personality", "Fun Fact")
  - "content": one concise sentence (max 25 words) describing the insight

Example format:
[
  {"category": "Engagement", "content": "Alice drives 42% of conversations, almost always initiating after 9 PM."},
  ...
]"""


def _generate_insights_with_gemini(summary: dict) -> list[dict]:
    model = _get_gemini_model(temperature=0.5)
    chat = model.start_chat(history=[INSIGHTS_SYSTEM_PROMPT])
    response = chat.send_message(f"Chat statistics:\n{json.dumps(summary, indent=2)}")
    raw = _clean_response_text(response.text)
    insights = json.loads(raw)
    return insights[:5]


def generate_insights(stats: dict) -> list[dict]:
    """Call LLM to generate 5 insight cards from stats dict."""
    summary = {
        'total_messages': stats.get('total_messages'),
        'participants': stats.get('participants'),
        'top_senders': stats.get('top_senders', [])[:5],
        'peak_hour': stats.get('peak_hour'),
        'peak_day': stats.get('peak_day'),
        'avg_message_length': stats.get('avg_message_length'),
        'media_count': stats.get('media_count'),
        'total_emojis': stats.get('total_emojis'),
        'top_emojis': stats.get('top_emojis', [])[:5],
        'top_words': stats.get('top_words', [])[:15],
        'days_span': stats.get('days_span'),
        'date_range': stats.get('date_range'),
        'sample_messages': stats.get('_sample_messages', [])[:50],
    }

    # Try Gemini first (free API)
    if _gemini_configured():
        try:
            return _generate_insights_with_gemini(summary)
        except Exception as exc:
            print(f"⚠️ Gemini insight generation failed: {exc}")
    # Fallback to OpenAI if Gemini not available
    elif _openai_configured():
        llm = _get_llm(temperature=0.5)

        try:
            response = llm.invoke([
                SystemMessage(content=INSIGHTS_SYSTEM_PROMPT),
                HumanMessage(content=f"Chat statistics:\n{json.dumps(summary, indent=2)}"),
            ])

            raw = _clean_response_text(response.content)
            insights = json.loads(raw)
            return insights[:5]
        except Exception as exc:
            print(f"⚠️ AI insight generation failed: {exc}")

    return [
        {'category': 'Overview', 'content': f"This chat spans {stats.get('days_span', '?')} days with {stats.get('total_messages', '?')} total messages."},
        {'category': 'Top Sender', 'content': f"{stats.get('most_active_user', 'Someone')} is the most active participant."},
        {'category': 'Activity', 'content': f"Conversations peak at {stats.get('peak_hour', '?')}:00 on {stats.get('peak_day', '?')}s."},
        {'category': 'Media', 'content': f"{stats.get('media_count', 0)} media items were shared."},
        {'category': 'Emojis', 'content': f"{stats.get('total_emojis', 0)} emojis were used across {stats.get('unique_emojis', 0)} unique types."},
    ]


# ── 2. Conversational Q&A with LangGraph ─────────────────────────────────────

if LANGCHAIN_AVAILABLE:
    class AgentState(TypedDict):
        messages: Annotated[Sequence[BaseMessage], add_messages]
        context: str

    def _build_qa_graph():
        llm = _get_llm(temperature=0.4)

        def chat_node(state: AgentState) -> dict:
            system = SystemMessage(content=f"""You are an intelligent WhatsApp chat analyst assistant.
You have full access to the analysed statistics and a sample of messages from the user's chat export.

Always be specific, insightful, and reference actual numbers from the data when possible.
Keep responses concise (2–4 sentences unless a detailed breakdown is requested).
Be conversational and friendly.

Chat context:
{state['context']}""")

            response = llm.invoke([system] + list(state['messages']))
            return {'messages': [response]}

        graph = StateGraph(AgentState)
        graph.add_node('chat', chat_node)
        graph.set_entry_point('chat')
        graph.add_edge('chat', END)
        return graph.compile()
else:
    def _build_qa_graph():
        return None


_qa_graph = None


def get_qa_graph():
    global _qa_graph
    if _qa_graph is None:
        _qa_graph = _build_qa_graph()
    return _qa_graph


def _chat_with_gemini(message: str, history: list[dict], context: str) -> str:
    model = _get_gemini_model(temperature=0.4)
    system_prompt = f"""You are an intelligent WhatsApp chat analyst assistant.
You have full access to the analysed statistics and a sample of messages from the user's chat export.

Always be specific, insightful, and reference actual numbers from the data when possible.
Keep responses concise (2–4 sentences unless a detailed breakdown is requested).
Be conversational and friendly.

Chat context:
{context}
"""

    history_text = ""
    if history:
        history_text = "\nConversation so far:\n" + "\n".join(
            f"{'User' if h['role'] == 'user' else 'Assistant'}: {h['content']}" for h in history
        ) + "\n"

    prompt = f"{history_text}User: {message}\nAssistant:"
    chat = model.start_chat(history=[system_prompt])
    response = chat.send_message(prompt)
    return response.text.strip()


def chat_with_agent(
    message: str,
    history: list[dict],
    context: str,
) -> str:
    """
    Run the LangGraph QA agent.
    history: list of {'role': 'user'|'assistant', 'content': str}
    context: serialised stats string
    """
    # Try Gemini first (free API)
    if _gemini_configured():
        try:
            return _chat_with_gemini(message, history, context)
        except Exception as exc:
            print(f"⚠️ Gemini chat failed: {exc}")
            return "I'm sorry, I couldn't generate a response at the moment."
    
    # Fallback to OpenAI if Gemini not available
    if LANGCHAIN_AVAILABLE and _openai_configured():
        graph = get_qa_graph()
        if graph is None:
            return "AI chat is unavailable."

        lc_messages = []
        for h in history:
            if h['role'] == 'user':
                lc_messages.append(HumanMessage(content=h['content']))
            elif h['role'] == 'assistant':
                lc_messages.append(AIMessage(content=h['content']))

        lc_messages.append(HumanMessage(content=message))

        try:
            result = graph.invoke({'messages': lc_messages, 'context': context})
            ai_msgs = [m for m in result['messages'] if isinstance(m, AIMessage)]
            return ai_msgs[-1].content if ai_msgs else "I'm sorry, I couldn't generate a response."
        except Exception as exc:
            print(f"⚠️ AI chat failed: {exc}")
            return "I'm sorry, I couldn't generate a response at the moment."

    return "AI chat is unavailable because no AI key is configured. Please set GEMINI_API_KEY in your .env file. Get a free Gemini API key at https://aistudio.google.com/app/apikey"
