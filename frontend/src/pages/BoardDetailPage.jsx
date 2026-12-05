import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'

export default function BoardDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [board, setBoard] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .board(id)
      .then(setBoard)
      .catch((e) => setError(e.message))
  }, [id])

  const handleDelete = async () => {
    if (!window.confirm('이 글을 삭제할까요?')) return
    try {
      await api.deleteBoard(id)
      navigate('/boards')
    } catch (e) {
      setError(e.message)
    }
  }

  if (error && !board) {
    return (
      <div className="card center">
        <p className="error">{error}</p>
        <Link to="/boards">목록으로</Link>
      </div>
    )
  }
  if (!board) return <p className="muted">불러오는 중...</p>

  const isWriter = user && user.username === board.writerUsername

  return (
    <article className="card">
      <h2 className="detail-title">{board.title}</h2>
      <p className="muted detail-meta">
        {board.writerNickname} · {board.createdAt} · 조회 {board.viewCount}
      </p>
      <div className="detail-content">{board.content}</div>
      {error && <p className="error">{error}</p>}
      <div className="detail-actions">
        <Link to="/boards" className="btn btn-ghost">
          목록
        </Link>
        {isWriter && (
          <button type="button" className="btn btn-danger" onClick={handleDelete}>
            삭제
          </button>
        )}
      </div>
    </article>
  )
}
