import { useEffect, useRef, useState } from 'react'
import { api } from '../api.js'

const WELCOME = { role: 'assistant', content: '안녕하세요! 무엇이든 물어보세요.' }

export default function ChatPage() {
  const [messages, setMessages] = useState([WELCOME])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [modelInfo, setModelInfo] = useState('')
  const bottomRef = useRef(null)

  // 어떤 LLM에 연결돼 있는지 표시 (ollama / openai)
  useEffect(() => {
    api
      .aiHealth()
      .then((h) => setModelInfo(`${h.provider}${h.model ? ` · ${h.model}` : ''}`))
      .catch(() => setModelInfo('챗봇 서버 연결 안 됨'))
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const text = input.trim()
    if (!text || sending) return

    const next = [...messages, { role: 'user', content: text }]
    setMessages(next)
    setInput('')
    setError('')
    setSending(true)
    try {
      // 첫 인사말은 빼고 실제 대화만 보낸다
      const history = next.filter((m) => m !== WELCOME)
      const result = await api.chat(history)
      setMessages([...next, { role: 'assistant', content: result.answer }])
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="card chat-card">
      <div className="card-head">
        <h2>챗봇</h2>
        <span className="muted small">{modelInfo}</span>
      </div>

      <div className="chat-window">
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role === 'user' ? 'bubble-user' : 'bubble-bot'}`}>
            {m.content}
          </div>
        ))}
        {sending && <div className="bubble bubble-bot muted">답변을 만들고 있어요...</div>}
        <div ref={bottomRef} />
      </div>

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit} className="chat-form">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="메시지를 입력하세요"
          maxLength={2000}
          disabled={sending}
        />
        <button type="submit" className="btn" disabled={sending || !input.trim()}>
          보내기
        </button>
      </form>
    </div>
  )
}
