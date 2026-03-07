import os
from langchain_community.document_loaders import (
    PyPDFLoader,
    TextLoader,
)
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from database import vector_store
from config import logger


def _load_pdf_with_fallback(file_path: str, filename: str):
    try:
        return PyPDFLoader(file_path).load()
    except Exception as primary_error:
        logger.warning(
            f"PyPDFLoader failed for {filename}, falling back to pypdf reader: {primary_error}"
        )

        from pypdf import PdfReader

        reader = PdfReader(file_path)
        documents = []
        for page_number, page in enumerate(reader.pages, start=1):
            page_text = page.extract_text() or ""
            if not page_text.strip():
                continue
            documents.append(
                Document(
                    page_content=page_text,
                    metadata={"source": filename, "page": page_number},
                )
            )

        if not documents:
            raise ValueError("No readable text found in PDF") from primary_error

        return documents

def process_file(file_path: str, filename: str):
    ext = os.path.splitext(filename)[1].lower()
    if ext == ".pdf":
        documents = _load_pdf_with_fallback(str(file_path), filename)
    else:
        loader = TextLoader(str(file_path), autodetect_encoding=True)
        documents = loader.load()

    # We use a 1000 character window with 200 overlap to keep context
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        add_start_index=True,
    )

    chunks = text_splitter.split_documents(documents)

    for i, chunk in enumerate(chunks):
        chunk.metadata["doc_name"] = filename
        chunk.metadata["chunk_id"] = i

    if not chunks:
        raise ValueError("No content could be extracted from the uploaded file")

    vector_store.add_documents(chunks)
    return len(chunks)
