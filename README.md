# WhatsInsight v2.0 — AI-Powered WhatsApp Chat Analyser

A full-stack web app with **animated login/register**, luxurious **red & black UI**, and AI-powered chat analytics.

---

## ✨ New in v2.0

- 🔐 **Animated Registration Page** — 2-step form with password strength checker
- 🔑 **Animated Login Page** — floating particles, glow effects, smooth transitions
- ❤️ **Red & Black Luxury Theme** — deep noir backgrounds with crimson accents
- 📈 **Sentiment Timeline** — monthly emotional tone chart
- ⏱️ **Response Time Analysis** — who replies fastest
- 📤 **Export Panel** — download as JSON, CSV, or share summary
- 🏷️ **Deep Insights Tab** — new dashboard section combining all analytics

---

## 🛠️ Tech Stack

| Layer     | Stack |
|-----------|-------|
| Frontend  | React 18, Vite, Tailwind CSS, Framer Motion, Recharts |
| Backend   | FastAPI (Python), LangGraph, OpenAI GPT-4 |
| Database  | Supabase (PostgreSQL) |
| AI        | LangGraph agent, OpenAI embeddings |

---

## 🚀 How to Run

### Prerequisites
- Node.js 18+
- Python 3.10+
- OpenAI API key
- Supabase account (optional — app works without it)

---

### 1. Clone / Extract the Project

```bash
unzip whatsapp-analyser-enhanced.zip
cd whatsapp-analyser-enhanced
```

---

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv
.\.venv\Scripts\activate    # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
```

Edit `.env` with your keys. Supabase is optional; local JSON storage is used automatically if Supabase is not configured.
```env
OPENAI_API_KEY=sk-...                    # optional, needed only for AI insights/chat
GEMINI_API_KEY=...                       # optional alternative AI key for Gemini
GOOGLE_API_KEY=...                       # alternative Gemini key if used instead of GEMINI_API_KEY
SUPABASE_URL=https://xxxx.supabase.co     # optional
SUPABASE_SERVICE_ROLE_KEY=eyJ...           # optional
ALLOWED_ORIGINS=http://localhost:5173
```

Start the backend:
```bash
.\.venv\Scripts\activate
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
API docs: http://localhost:8000/docs

> If `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` are not configured, the backend will still run and persist session data locally in `backend/local_sessions.json`.

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs at: http://localhost:5173

---

### 4. Using the App

1. Open http://localhost:5173
2. **Register** a new account (demo mode — any valid email + 8-char password)
3. **Login** with your credentials
4. **Upload** a WhatsApp `.txt` export (iOS/Android: Open chat → Export Chat → Without Media)
5. **Explore** the dashboard:
   - **Overview** — stats, top senders, word cloud
   - **Activity** — heatmap, hourly distribution
   - **Senders** — detailed per-person stats, emoji usage
   - **Deep Insights** — sentiment timeline, response times, export
   - **AI Chat** — conversational Q&A about your chat

---

### 5. Build for Production

```bash
# Frontend
cd frontend && npm run build    # outputs to frontend/dist/

# Serve with uvicorn (static files via FastAPI)
cd backend && uvicorn main:app --host 0.0.0.0 --port 8000
```

---

## 📁 Project Structure

```
whatsapp-analyser-enhanced/
├── backend/
│   ├── main.py              # FastAPI routes
│   ├── parser.py            # WhatsApp .txt parser
│   ├── analyzer.py          # Stats computation
│   ├── langgraph_agent.py   # AI insights agent
│   ├── supabase_client.py   # Database client
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx              # Root — auth flow routing
    │   ├── components/
    │   │   ├── LoginPage.jsx        # ✨ NEW — animated login
    │   │   ├── RegisterPage.jsx     # ✨ NEW — multi-step register
    │   │   ├── LandingPage.jsx      # Upload interface
    │   │   ├── Dashboard.jsx        # Analysis dashboard
    │   │   ├── Navbar.jsx           # Navigation bar
    │   │   ├── SentimentTimeline.jsx  # ✨ NEW
    │   │   ├── ResponseTimeChart.jsx  # ✨ NEW
    │   │   ├── ExportPanel.jsx        # ✨ NEW
    │   │   ├── OverviewCards.jsx
    │   │   ├── ActivityHeatmap.jsx
    │   │   ├── TopSendersChart.jsx
    │   │   ├── HourlyChart.jsx
    │   │   ├── EmojiChart.jsx
    │   │   ├── MediaStats.jsx
    │   │   ├── AIInsights.jsx
    │   │   └── WordCloud.jsx
    │   ├── index.css            # Red & black luxury theme
    │   └── main.jsx
    ├── tailwind.config.js       # Custom crimson/noir colors
    └── package.json
```

---

## 🔑 Notes

- **Auth is demo mode** — no real backend auth. To add real auth, integrate Supabase Auth or JWT in FastAPI
- **Sentiment & Response Time** charts use generated demo data until backend endpoints are added
- Without `OPENAI_API_KEY` or `GEMINI_API_KEY` / `GOOGLE_API_KEY`, AI Insights and chat features will be disabled
- Without Supabase, sessions won't persist between page refreshes
