from langchain_openai import ChatOpenAI
from config import settings
from tools import tools
from langchain.agents import create_agent

system_prompt = "You are a helpful AI Assistant. You have access to a calculator and local company docs. If a user asks about company policy or math, use your tools. Always be concise and professional."

agent = None
try:
    model = ChatOpenAI(
        model="gpt-4.1-mini",
        temperature=0.2,
        max_retries=2,
        api_key=settings.OPENAI_API_KEY,
    )
    agent = create_agent(
        model,
        tools,
        system_prompt=system_prompt,
    )


except Exception as e:
    raise Exception(f"Failed to initialize LLM: {str(e)}")
