# Daily Insights

AI-powered information filtering tool. Less noise. More signal.

## Setup

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env      # add your DEEPSEEK_API_KEY
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

### Quick Test
```bash
# Create a topic
curl -X POST http://localhost:8000/api/topics \
  -H "Content-Type: application/json" \
  -d '{"name":"AI & ML","keywords":"artificial intelligence,machine learning,llm,gpt"}'

# Trigger pipeline
curl -X POST http://localhost:8000/api/topics/1/run-now

# Get today's digest
curl http://localhost:8000/api/digests/today?topic_id=1
```

## Tech Stack
- Backend: FastAPI + SQLite + SQLAlchemy + APScheduler + feedparser
- Frontend: Next.js 14 + TailwindCSS + Framer Motion
- AI: DeepSeek V4 Pro (OpenAI-compatible)
