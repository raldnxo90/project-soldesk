import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'

const PAGE_SIZE = 10

export default function BoardListPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get('page') || 0)

  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .boards(page, PAGE_SIZE)
      .then((result) => {
        setData(result)
        setError('')
      })
      .catch((e) => setError(e.message))
  }, [page])

  const goWrite = () => {
    if (user) navigate('/boards/write')
    else navigate('/login', { state: { from: '/boards/write' } })
  }

  const goPage = (next) => setSearchParams({ page: String(next) })

  return (
    <div className="card">
      <div className="card-head">
        <h2>게시판</h2>
        <button type="button" className="btn" onClick={goWrite}>
          글쓰기
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {!data && !error && <p className="muted">불러오는 중...</p>}

      {data && (
        <>
          <table className="board-table">
            <thead>
              <tr>
                <th className="col-num">번호</th>
                <th>제목</th>
                <th className="col-writer">작성자</th>
                <th className="col-view">조회</th>
                <th className="col-date">작성일</th>
              </tr>
            </thead>
            <tbody>
              {data.content.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted center">
                    게시글이 없습니다.
                  </td>
                </tr>
              )}
              {data.content.map((board) => (
                <tr key={board.id}>
                  <td className="col-num">{board.id}</td>
                  <td>
                    <Link to={`/boards/${board.id}`}>{board.title}</Link>
                  </td>
                  <td className="col-writer">{board.writerNickname}</td>
                  <td className="col-view">{board.viewCount}</td>
                  <td className="col-date">{board.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {data.totalPages > 1 && (
            <div className="pagination">
              <button type="button" className="btn btn-ghost" disabled={page <= 0} onClick={() => goPage(page - 1)}>
                이전
              </button>
              <span>
                {page + 1} / {data.totalPages}
              </span>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={page + 1 >= data.totalPages}
                onClick={() => goPage(page + 1)}
              >
                다음
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
