import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth.jsx'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // 회원가입 직후라면 안내 문구를 보여준다
  const notice = location.state?.notice
  // 로그인이 필요한 페이지에서 왔다면 로그인 후 그 페이지로 돌려보낸다
  const from = location.state?.from || '/'

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(form.username, form.password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="card form-card">
      <h2>로그인</h2>
      {notice && <p className="notice">{notice}</p>}
      <form onSubmit={handleSubmit} className="form">
        <label>
          아이디
          <input name="username" value={form.username} onChange={handleChange} autoComplete="username" required />
        </label>
        <label>
          비밀번호
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? '로그인 중...' : '로그인'}
        </button>
      </form>
      <p className="muted center">
        계정이 없나요? <Link to="/signup">회원가입</Link>
      </p>
    </div>
  )
}
