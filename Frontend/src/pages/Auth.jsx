import { useState } from 'react'
import Login from '../components/Login.jsx'
import Register from '../components/Register.jsx'

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)

  return (
    <div className="auth-page">
      <div className="auth-background">
        <div className="auth-content">
          <div className="auth-brand">
            <h1>Student Tracker</h1>
            <p>Track student progress and performance</p>
          </div>
          
          {isLogin ? (
            <Login onSwitchToRegister={() => setIsLogin(false)} />
          ) : (
            <Register onSwitchToLogin={() => setIsLogin(true)} />
          )}
        </div>
      </div>
    </div>
  )
}
