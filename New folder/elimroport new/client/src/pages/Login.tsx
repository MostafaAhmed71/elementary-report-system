import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import './Login.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
      navigate('/dashboard')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('invalid') || msg.includes('credential') || msg.includes('INVALID_LOGIN')) {
        setError('البريد الإلكتروني أو كلمة المرور غير صحيحة.')
      } else if (msg.includes('user-not-found') || msg.includes('USER_NOT_FOUND')) {
        setError('لا يوجد حساب بهذا البريد. أنشئ حساباً من «إنشاء حساب جديد».')
      } else {
        setError(msg || 'فشل تسجيل الدخول.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="login-title">تسجيل الدخول</h1>
        <p className="login-subtitle">نظام تقارير الطلاب — ابتدائية نخبة الشمال</p>
        <form onSubmit={handleSubmit} className="login-form">
          <label>
            البريد الإلكتروني
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="example@school.com"
            />
          </label>
          <label>
            كلمة المرور
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </label>
          {error && <p className="login-error">{error}</p>}
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'جاري الدخول...' : 'دخول'}
          </button>
        </form>
        <p className="login-footer">
          لا تملك حساباً؟ <Link to="/signup">إنشاء حساب جديد (وكيل / معلم / رائد)</Link>
        </p>
      </div>
    </div>
  )
}
