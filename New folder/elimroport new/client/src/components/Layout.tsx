import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import './Layout.css'

export default function Layout() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const isParent = user?.isAnonymous || profile?.role === 'parent'
  const roleLabel =
    isParent
      ? 'واجهة ولي الأمر'
      : profile?.role === 'teacher'
        ? 'معلم'
        : profile?.role === 'agent'
          ? 'وكيل'
          : profile?.role === 'raeed'
            ? 'رائد'
            : ''

  return (
    <div className="layout">
      <header className="layout-header">
        <Link to={isParent ? '/parent/new' : '/dashboard'} className="layout-brand">
          تقارير الطلاب — نخبة الشمال
        </Link>
        {user && (
          <div className="layout-user">
            <span className="layout-role">{roleLabel}</span>
            {!isParent && (
              <button type="button" className="layout-logout" onClick={handleSignOut}>
                خروج
              </button>
            )}
          </div>
        )}
      </header>
      <main className="layout-main">
        <Outlet />
      </main>
    </div>
  )
}
