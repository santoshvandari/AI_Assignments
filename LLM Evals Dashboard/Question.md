# Assignment 3 — “LLM Evals Dashboard”

**Goal:** Build a small system to run prompts against a model and compare outputs + score them.

## Must-have

### UI

- **Create a “Test Suite”:**
- Dataset of prompts (CSV upload or manual)
- Expected output or rubric text

- **Run evaluation and show:**
- Outputs per test case
- Pass/fail or numeric score
- Diff view / highlighting

### Backend

- **Run pipeline:**
- Concurrency control (e.g., max 3 parallel)
- Retries
- Store results in DB

- **Scoring:**
- Rule-based checks (regex / contains)
- Optional LLM-as-judge (if allowed)

---

## Nice-to-have

- **Versioning:** Run comparisons between 2 prompt templates
- **Export results** to CSV/JSON
