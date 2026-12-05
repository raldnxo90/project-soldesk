import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { api } from './api.js'

// 로그인 상태를 앱 전체에서 함께 쓰기 위한 Context
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null) // null이면 로그인 안 한 상태
  const [loading, setLoading] = useState(true)

  // 새로고침해도 로그인이 유지되는지 서버(세션)에 물어본다
  useEffect(() => {
    api
      .me()
      .then((me) => setUser(me.authenticated ? me : null))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const login = async (username, password) => {
    const me = await api.login(username, password)
    setUser(me)
    return me
  }

  const logout = async () => {
    try {
      await api.logout()
    } finally {
      setUser(null)
    }
  }

  return <AuthContext value={{ user, loading, login, logout }}>{children}</AuthContext>
}

export function useAuth() {
  return useContext(AuthContext)
}

/** 로그인한 사람만 볼 수 있는 페이지를 감싼다 */
export function RequireLogin({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p className="muted">로그인 상태 확인 중...</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}
