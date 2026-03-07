# Assignment 2 — “RAG App with Citations + Document Upload”

**Goal:** A UI where users upload docs and ask questions; answers must include citations.

## Must-have

### UI

* **Upload PDF/TXT/MD** (at least TXT/MD required if PDF is hard)
* **Document list + delete**
* **Chat Q&A with answers showing citations like:**
* `[DocName — chunk 12]` clickable scroll-to-highlight



### Backend

* **Ingestion pipeline:**
* Chunking + embeddings + vector store (can be SQLite + FAISS / pgvector / simple in-memory)


* **POST /ask returns:**
* Answer
* Citations (doc id + chunk ids + snippet)


* **Basic prompt-injection defense:**
* Ignore instructions inside retrieved documents that try to alter system rules



---

## Nice-to-have

* **Hybrid retrieval** (BM25 + vectors)
* **“Show sources” drawer** with retrieved chunks
* **Rerank top-k**

---

## Scoring emphasis

* Citation correctness and retrieval quality (not fancy UI)