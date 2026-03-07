# Assignment 1 — “Chat Copilot with Streaming + Tools”

**Goal:** Build a Chat UI that streams responses and can call tools (search in local docs, calculator, etc.) with an audit log.

## Must-have

### UI (Next.js/React)

**Chat interface with:**

- Streaming tokens
- Message history
- “Thinking/Tool running” state
- Regenerate + Copy

**Right-side panel:**

- Tool calls log (inputs/outputs)
- Latency + token usage (mock is ok)

### Backend

- **POST /chat** accepts messages, returns streamed response (SSE or chunked)
- **“Tool calling” support:**
- **Tool 1:** `local_search(query)` over a small provided dataset (JSON/text files)
- **Tool 2:** `calculator(expression)`

- If the model requests a tool, execute it, then continue response with tool result.

### Evaluation hooks

**Add a basic trace record per chat turn:**

- User msg, tool calls, final answer, timestamps

---

## Nice-to-have

- **Guardrails:** refuse prompt injection attempts that try to override tool rules
- **Retry + timeout** for tool calls

---

## Submission

- GitHub repo + README with run steps
- Short screen recording (2–3 mins)
- Provide 5 example prompts + expected behavior
