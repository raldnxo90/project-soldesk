"""LLM 연결 담당.

.env의 LLM_PROVIDER 값 하나로 Ollama와 OpenAI(GPT)를 바꿔 쓴다.
  LLM_PROVIDER=ollama  → OLLAMA_BASE_URL, OLLAMA_MODEL 사용
  LLM_PROVIDER=openai  → OPENAI_API_KEY, OPENAI_MODEL 사용
"""

import os
from functools import lru_cache

from langchain_core.language_models.chat_models import BaseChatModel
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

SYSTEM_PROMPT = (
    "너는 soldesk 게시판 사이트의 친절한 도우미 챗봇이다. "
    "질문에 한국어로 짧고 정확하게 답한다. 모르는 내용은 모른다고 말한다."
)

# 대화가 길어져도 최근 메시지만 보낸다 (속도와 비용 때문)
MAX_HISTORY = 10


def provider() -> str:
    return os.getenv("LLM_PROVIDER", "ollama").strip().lower()


def model_name() -> str:
    if provider() == "openai":
        return os.getenv("OPENAI_MODEL", "").strip()
    return os.getenv("OLLAMA_MODEL", "").strip()


@lru_cache
def create_chat_model() -> BaseChatModel:
    """환경변수를 보고 채팅 모델을 만든다. 처음 한 번만 만들고 재사용한다."""
    name = model_name()
    if not name:
        raise RuntimeError(f"{provider()} 모델 이름이 비어 있습니다. .env를 확인하세요.")

    if provider() == "openai":
        from langchain_openai import ChatOpenAI

        # API 키는 OPENAI_API_KEY 환경변수에서 자동으로 읽는다
        return ChatOpenAI(model=name, temperature=0.7, timeout=60)

    from langchain_ollama import ChatOllama

    return ChatOllama(
        model=name,
        base_url=os.getenv("OLLAMA_BASE_URL", "http://localhost:11434"),
        temperature=0.7,
        client_kwargs={"timeout": 120},
    )


def build_chain(model: BaseChatModel):
    """프롬프트 → 모델 → 문자열 순서로 잇는 LangChain 체인"""
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", SYSTEM_PROMPT),
            MessagesPlaceholder("history"),
        ]
    )
    return prompt | model | StrOutputParser()


async def ask(history: list[tuple[str, str]]) -> str:
    """history 예: [("human", "안녕"), ("ai", "안녕하세요"), ("human", "질문")]"""
    chain = build_chain(create_chat_model())
    return await chain.ainvoke({"history": history[-MAX_HISTORY:]})
