from langchain.tools import tool
from database import vector_store


@tool(description="Retrieve relevant information to help answer a query.")
def retrieve_context(query: str, k: int = 4):
    """Retrieve information to help answer a query."""
    retrieved_docs = vector_store.similarity_search(query, k=k)
    serialized = "\n\n".join(
        (f"Source: {doc.metadata}\nContent: {doc.page_content}")
        for doc in retrieved_docs
    )
    return serialized, retrieved_docs
