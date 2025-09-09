import { Routes, Route, Link, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import './App.css'

import Auth from './pages/Auth.jsx'
import Home from './pages/Home.jsx'
import Years from './pages/Years.jsx'
import Students from './pages/Students.jsx'

function App() {
  const { user, isAuthenticated, loading, logout } = useAuth()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Auth />
  }

  return (
    <div className="container">
      <header className="header">
        <Link to="/" className="brand">Student Tracker</Link>
        <div className="user-menu">
          <div className="user-info">
            <span className="user-name">{user?.name}</span>
            <span className="user-role">{user?.role}</span>
            {user?.department && <span className="user-dept">{user?.department}</span>}
          </div>
          <button onClick={logout} className="btn btn-logout">
            Logout
          </button>
        </div>
      </header>
      
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/department/:dept" element={<Years />} />
          <Route path="/department/:dept/year/:year" element={<Students />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      
      <footer className="footer">© {new Date().getFullYear()} Student Tracker</footer>
    </div>
  )
}

export default App
