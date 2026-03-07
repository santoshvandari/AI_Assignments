from langchain_openai import ChatOpenAI
from config import settings

model = None
try:
    model = ChatOpenAI(
        model="gpt-4.1-mini",
        temperature=0.2,
        max_retries=2,
        api_key=settings.OPENAI_API_KEY,
    )


except Exception as e:
    raise Exception(f"Failed to initialize LLM: {str(e)}")
