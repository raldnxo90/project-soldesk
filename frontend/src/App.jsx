import { Link, Route, Routes } from 'react-router'
import { AuthProvider, RequireLogin } from './auth.jsx'
import Header from './components/Header.jsx'
import MainPage from './pages/MainPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import BoardListPage from './pages/BoardListPage.jsx'
import BoardDetailPage from './pages/BoardDetailPage.jsx'
import BoardWritePage from './pages/BoardWritePage.jsx'
import ChatPage from './pages/ChatPage.jsx'

export default function App() {
  return (
    <AuthProvider>
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/boards" element={<BoardListPage />} />
          <Route
            path="/boards/write"
            element={
              <RequireLogin>
                <BoardWritePage />
              </RequireLogin>
            }
          />
          <Route path="/boards/:id" element={<BoardDetailPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route
            path="*"
            element={
              <div className="card center">
                <h2>페이지를 찾을 수 없어요</h2>
                <Link to="/">메인으로</Link>
              </div>
            }
          />
        </Routes>
      </main>
    </AuthProvider>
  )
}
