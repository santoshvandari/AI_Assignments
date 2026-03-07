# LLM Evals Dashboard

Simple dashboard to evaluate LLM outputs against test cases.

## Stack

- Backend: FastAPI + SQLAlchemy (async)
- Frontend: Next.js + Tailwind CSS

## Run

### 1) Backend

```bash
cd webserver
pip install -r requirements.txt
fastapi dev main.py
```

Backend runs at `http://localhost:8000`.
Backend API docs at `http://localhost:8000/docs`.

### 2) Frontend

```bash
cd ui
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`.

## Workflow

1. Create a test suite
2. Add test cases (manual or CSV upload)
3. Run evaluation
4. View results and diff

## Sample CSV Files

- `sample_csv_general_knowledge.csv`
- `sample_csv_customer_support.csv`
- `sample_csv_math_reasoning.csv`

## Reference Video

![Video](./llm.mp4)
