import json
import time
import uuid
from typing import AsyncIterable
from fastapi import FastAPI, HTTPException, status
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from config import logger, llm 

app = FastAPI(title="Chat Copilot", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

async def chat_generator(user_input: str, session_id: str) -> AsyncIterable[str]:
    start_time = time.time()
    logger.info(f"[{session_id}] New Query: {user_input}")

    try:
        async for event in llm.astream_events(
            {"messages": [{"role": "user", "content": user_input}]}, 
            version="v2"
        ):
            kind = event["event"]

            if kind == "on_chat_model_stream":
                if content := event["data"]["chunk"].content:
                    yield f"data: {json.dumps({'type': 'token', 'text': content})}\n\n"

            elif kind == "on_tool_start":
                tool_name = event.get("name", "tool")
                logger.info(f"[{session_id}] Calling Tool: {tool_name}")
                yield f"data: {json.dumps({'type': 'status', 'content': f'Running {tool_name}...'})}\n\n"

            elif kind == "on_tool_end":
                tool_name = event.get("name", "tool")
                output = event["data"].get("output")
                yield f"data: {json.dumps({
                    'type': 'tool_log', 
                    'tool': tool_name, 
                    'output': str(output),
                    'input': event['data'].get('input')
                })}\n\n"

    except Exception as e:
        logger.error(f"[{session_id}] Stream error: {str(e)}")
        yield f"data: {json.dumps({'type': 'error', 'text': 'The AI service is temporarily unavailable.'})}\n\n"

    latency = f"{round(time.time() - start_time, 2)}s"
    yield f"data: {json.dumps({'type': 'metadata', 'latency': latency})}\n\n"

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    try:
        session_id = str(uuid.uuid4())[:8]
        return StreamingResponse(
            chat_generator(request.message, session_id), 
            media_type="text/event-stream"
        )
    except Exception as e:
        logger.error(f"Endpoint Error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal Server Error",
        )
