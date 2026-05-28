# Setting Up Google Gemini API (Free)

## Quick Setup Guide

### Step 1: Get Your Free Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key" or "Get API Key"
4. Copy your API key

### Step 2: Add API Key to .env
Open `backend/.env` and set:
```
GEMINI_API_KEY=your_api_key_here
```

### Step 3: Verify Installation
Run this command to verify the setup:
```bash
cd backend
python -c "from langgraph_agent import _gemini_configured; print('✅ Gemini configured!' if _gemini_configured() else '❌ Not configured')"
```

### Step 4: Restart Backend
```bash
python main.py
```

## Important Notes
- The free Gemini API uses `gemini-1.5-mini` model (included in free tier)
- Rate limits apply (check Google's documentation)
- No credit card required for free tier
- Keep your API key secure - don't commit it to git

## Troubleshooting
- If you see "GEMINI_API_KEY not configured", the .env file isn't being loaded
- Check that the .env file is in the `backend/` directory
- Restart the Python process after updating .env

## Testing the Chatbot
Once configured, the chatbot will:
1. Automatically generate AI insights after chat upload
2. Answer questions about the analysis in the chat interface
3. Provide specific statistics and patterns from your data
