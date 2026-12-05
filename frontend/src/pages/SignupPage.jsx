import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../api.js'

export default function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '', passwordConfirm: '', nickname: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.passwordConfirm) {
      setError('비밀번호가 서로 다릅니다.')
      return
    }
    setSubmitting(true)
    try {
      await api.signup({ username: form.username, password: form.password, nickname: form.nickname })
      navigate('/login', { state: { notice: '회원가입이 완료됐어요. 로그인해 주세요.' } })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="card form-card">
      <h2>회원가입</h2>
      <form onSubmit={handleSubmit} className="form">
        <label>
          아이디 <span className="muted">(4~20자)</span>
          <input name="username" value={form.username} onChange={handleChange} autoComplete="username" required />
        </label>
        <label>
          비밀번호 <span className="muted">(4자 이상)</span>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />
        </label>
        <label>
          비밀번호 확인
          <input
            name="passwordConfirm"
            type="password"
            value={form.passwordConfirm}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />
        </label>
        <label>
          닉네임
          <input name="nickname" value={form.nickname} onChange={handleChange} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? '가입 중...' : '가입하기'}
        </button>
      </form>
      <p className="muted center">
        이미 계정이 있나요? <Link to="/login">로그인</Link>
      </p>
    </div>
  )
}
