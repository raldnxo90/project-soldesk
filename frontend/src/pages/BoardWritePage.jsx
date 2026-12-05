import { useState } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../api.js'

export default function BoardWritePage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', content: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const created = await api.createBoard(form.title, form.content)
      navigate(`/boards/${created.id}`)
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="card">
      <h2>글쓰기</h2>
      <form onSubmit={handleSubmit} className="form">
        <label>
          제목
          <input name="title" value={form.title} onChange={handleChange} maxLength={200} required />
        </label>
        <label>
          내용
          <textarea name="content" value={form.content} onChange={handleChange} rows={12} required />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="detail-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/boards')}>
            취소
          </button>
          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? '등록 중...' : '등록'}
          </button>
        </div>
      </form>
    </div>
  )
}
