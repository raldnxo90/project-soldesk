// 모든 API 호출을 한곳에 모아 둔다.
// 주소가 /api, /ai 로 시작하면 nginx(배포) 또는 vite 프록시(개발)가 알맞은 서버로 넘겨준다.

async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin', // 로그인 세션 쿠키(JSESSIONID)를 함께 보낸다
  })

  if (response.status === 204) return null

  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = null
  }

  if (!response.ok) {
    let message = data?.message || (typeof data?.detail === 'string' ? data.detail : null)
    if (!message && response.status === 401) message = '로그인이 필요합니다.'
    if (!message) message = `요청을 처리하지 못했습니다. (${response.status})`
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  return data
}

export const api = {
  // 인증
  me: () => request('/api/auth/me'),
  login: (username, password) => request('/api/auth/login', { method: 'POST', body: { username, password } }),
  signup: (form) => request('/api/auth/signup', { method: 'POST', body: form }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),

  // 게시판
  boards: (page = 0, size = 10) => request(`/api/boards?page=${page}&size=${size}`),
  board: (id) => request(`/api/boards/${id}`),
  createBoard: (title, content) => request('/api/boards', { method: 'POST', body: { title, content } }),
  deleteBoard: (id) => request(`/api/boards/${id}`, { method: 'DELETE' }),

  // 챗봇 (FastAPI)
  aiHealth: () => request('/ai/health'),
  chat: (messages) => request('/ai/chat', { method: 'POST', body: { messages } }),
}
