from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
import shutil
import os
from pathlib import Path
from services.ingestion import process_file
from config import logger
from pydantic import BaseModel
from services.query import ask_question
from services.documents import list_documents, delete_document

app = FastAPI(
    title="RAG App with Document Upload",
    description="A Retrieval-Augmented Generation (RAG) application that allows users to upload documents and ask questions based on the content of those documents. The app retrieves relevant information from the uploaded documents to provide accurate answers, along with citations for each fact stated.",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path(__file__).parent / "database" / "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    # Save file temporarily
    temp_path = UPLOAD_DIR / file.filename
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        # Process and index the file
        num_chunks = process_file(temp_path, file.filename)
        return {
            "message": f"Successfully indexed {file.filename}",
            "chunks": num_chunks,
        }
    except Exception as e:
        logger.exception(f"Error processing file {file.filename}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal Server Error",
        )
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)


class QuestionRequest(BaseModel):
    query: str


@app.post("/ask")
async def handle_question(request: QuestionRequest):
    try:
        result = ask_question(request.query)
        return result
    except Exception as e:
        logger.error(f"Error handling question: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal Server Error",
        )


@app.get("/documents")
async def get_documents():
    try:
        documents = list_documents()
        return {"documents": documents}
    except Exception as e:
        logger.error(f"Error listing documents: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal Server Error",
        )


@app.delete("/documents/{doc_name}")
async def remove_document(doc_name: str):
    try:
        deleted_chunks = delete_document(doc_name)
        if deleted_chunks == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Document not found"
            )
        return {"message": f"Deleted {doc_name}", "chunks_deleted": deleted_chunks}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting document {doc_name}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal Server Error",
        )
