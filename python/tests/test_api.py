"""LLM 서버 없이 돌아가는 테스트. 실제 LLM 호출은 가짜 함수로 바꿔치기한다."""

from fastapi.testclient import TestClient

from app import llm
from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/ai/health")
    assert response.status_code == 200
    assert response.json()["status"] == "UP"


def test_chat_returns_answer(monkeypatch):
    async def fake_ask(history):
        return f"받은 메시지 {len(history)}개"

    monkeypatch.setattr(llm, "ask", fake_ask)
    response = client.post("/ai/chat", json={"messages": [{"role": "user", "content": "안녕"}]})
    assert response.status_code == 200
    assert response.json()["answer"] == "받은 메시지 1개"


def test_chat_llm_down_returns_502(monkeypatch):
    async def broken_ask(history):
        raise ConnectionError("LLM 서버 꺼짐")

    monkeypatch.setattr(llm, "ask", broken_ask)
    response = client.post("/ai/chat", json={"messages": [{"role": "user", "content": "안녕"}]})
    assert response.status_code == 502
