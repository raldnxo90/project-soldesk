import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'

export default function MainPage() {
  const [recent, setRecent] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .boards(0, 5)
      .then((page) => setRecent(page.content))
      .catch((e) => setError(e.message))
  }, [])

  return (
    <>
      <section className="hero">
        <h1>soldesk 커뮤니티 자동배포 테스트</h1>
        <p>Spring Boot · React · FastAPI로 만든 게시판과 챗봇입니다.</p>
        <div className="hero-actions">
          <Link to="/boards" className="btn">
            게시판 가기
          </Link>
          <Link to="/chat" className="btn btn-ghost">
            챗봇과 대화하기
          </Link>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>최근 게시글</h2>
          <Link to="/boards">전체 보기</Link>
        </div>
        {error && <p className="error">{error}</p>}
        {!error && recent.length === 0 && <p className="muted">아직 게시글이 없어요. 첫 글을 남겨 보세요.</p>}
        <ul className="recent-list">
          {recent.map((board) => (
            <li key={board.id}>
              <Link to={`/boards/${board.id}`}>{board.title}</Link>
              <span className="muted">
                {board.writerNickname} · {board.createdAt}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
