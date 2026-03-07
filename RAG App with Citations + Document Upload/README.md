# RAG App with Citations + Document Upload

A Retrieval-Augmented Generation (RAG) application that allows users to upload documents and ask questions based on their content. The app retrieves relevant information and provides accurate answers with source citations.

## Tech Stack

### Backend

- **FastAPI** - Modern Python web framework
- **Vector Database** - For semantic search and retrieval
- **LLM Integration** - For answer generation
- **Python 3.x**

### Frontend

- **Next.js 16** - React framework
- **Tailwind CSS** - Styling

## Setup

### Prerequisites

- Python 3.8+
- Node.js 20.x+
- npm

### Backend Setup

1. Navigate to the webserver directory:

```bash
cd webserver
```

2. Create and activate virtual environment:

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Configure environment variables (create `.env` file if needed)

5. Start the server:

```bash
fastapi dev main.py
```

The API will be available at `http://localhost:8000`
The API documentation can be accessed at `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to the UI directory:

```bash
cd ui
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

1. **Upload Documents**: Click the upload button and select your PDF, TXT, or MD files
2. **View Documents**: See all uploaded documents in the documents section
3. **Ask Questions**: Type your question in the chat interface
4. **View Citations**: Answers include clickable citations showing source documents and relevant chunks
5. **Delete Documents**: Remove documents you no longer need

## API Endpoints

- `POST /upload` - Upload a document for indexing
- `POST /ask` - Ask a question and get an answer with citations
- `GET /documents` - List all uploaded documents
- `DELETE /documents/{doc_id}` - Delete a specific document
