# Chat Copilot with Streaming + Tools

Simple full-stack chat app with:

- Streaming chat responses (SSE)
- Tool calling (`local_search`, `calculator`)
- Tool/audit log panel
- Basic latency + token usage display (mock)

## Project Structure

- `webserver/` — FastAPI backend
- `ui/` — React (Vite + Tailwind) frontend
- `Question.md` — assignment requirements

## Prerequisites

- Python 3.12+
- Node.js 22+

## 1) Backend Setup

```bash
cd webserver
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create `.env` in `webserver/`:

```env
OPENAI_API_KEY=your_key_here
```

Run backend:

```bash
fastapi dev main.py
```

Backend URL: `http://localhost:8000`
Backend Swagger Docs: `http://localhost:8000/docs`

## 2) Frontend Setup

```bash
cd ui
npm install
```

Set API URL in `ui/.env`:

```env
API_URL=http://localhost:8000/
```

Run frontend:

```bash
npm run dev
```

Frontend URL: shown by Vite (usually `http://localhost:5173`)

## How It Works

1. Frontend sends `POST /chat` with user message.
2. Backend streams SSE events (`token`, `status`, `tool_log`, `metadata`).
3. Frontend renders streamed tokens live and updates right-side tool/audit panel.

## Reference Video

![Video1](./videos/1.mp4)
![Video2](./videos/2.mp4)
