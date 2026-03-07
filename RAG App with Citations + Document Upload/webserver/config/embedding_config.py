from langchain_openai import OpenAIEmbeddings
from .env_config import settings
from .logging_config import logger

embeddings = None
try:

    embeddings = OpenAIEmbeddings(
        model="text-embedding-3-small", api_key=settings.OPENAI_API_KEY
    )
except Exception as e:
    logger.error(f"Failed to initialize OpenAIEmbeddings: {str(e)}")
    raise Exception(f"Failed to initialize OpenAIEmbeddings: {str(e)}")
