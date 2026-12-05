"""FastAPI 챗봇 서버.

nginx가 /ai/... 요청을 이 서버(python:8000)로 넘겨준다.
"""

import logging
from typing import Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from app import llm

logger = logging.getLogger("chatbot")

app = FastAPI(title="soldesk chatbot")


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1)


class ChatResponse(BaseModel):
    answer: str


@app.get("/ai/health")
def health():
    """서버 상태 확인용. LLM 서버까지는 확인하지 않는다 (GPU 서버가 꺼져 있어도 배포는 성공해야 하므로)"""
    return {"status": "UP", "provider": llm.provider(), "model": llm.model_name()}


@app.post("/ai/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    history = [("human" if m.role == "user" else "ai", m.content) for m in request.messages]
    try:
        answer = await llm.ask(history)
    except Exception:
        logger.exception("LLM 호출 실패")
        raise HTTPException(
            status_code=502,
            detail="챗봇 서버(LLM)에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.",
        )
    return ChatResponse(answer=answer)
