import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../auth.jsx'

export default function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          soldesk
        </Link>
        <nav className="nav">
          <NavLink to="/boards">게시판</NavLink>
          <NavLink to="/chat">챗봇</NavLink>
        </nav>
        <div className="auth-area">
          {user ? (
            <>
              <span className="hello">{user.nickname}님</span>
              <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                로그인
              </Link>
              <Link to="/signup" className="btn">
                회원가입
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
