import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'

/**
 * واجهة ولي الأمر — بدون تسجيل دخول (بريد/كلمة مرور).
 * يتم تسجيل الدخول مجهولاً تلقائياً عند فتح الصفحة.
 * إذا كان المستخدم موظفاً (معلم/وكيل/رائد) يُوجّه إلى لوحة التحكم.
 */
export default function ParentArea({ children }: { children: React.ReactNode }) {
  const { user, profile, ensureParentSession, loading } = useAuth()
  const navigate = useNavigate()
  const [ensuring, setEnsuring] = useState(false)

  useEffect(() => {
    if (loading) return
    if (user) return
    setEnsuring(true)
    ensureParentSession()
      .catch(() => {})
      .finally(() => setEnsuring(false))
  }, [loading, user, ensureParentSession])

  useEffect(() => {
    if (!user || user.isAnonymous || !profile) return
    if (['teacher', 'agent', 'raeed'].includes(profile.role)) {
      navigate('/dashboard', { replace: true })
    }
  }, [user, profile, navigate])

  if (loading || ensuring || !user) {
    return (
      <div className="loading" style={{ padding: '2rem', textAlign: 'center' }}>
        جاري التحميل...
      </div>
    )
  }

  if (!user.isAnonymous && profile && ['teacher', 'agent', 'raeed'].includes(profile.role)) {
    return (
      <div className="loading" style={{ padding: '2rem', textAlign: 'center' }}>
        جاري التوجيه...
      </div>
    )
  }

  return <>{children}</>
}
