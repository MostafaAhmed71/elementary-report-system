import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/auth'
import Layout from './components/Layout'
import ParentArea from './components/ParentArea'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ParentRequest from './pages/parent/Request'
import TeacherDashboard from './pages/teacher/Dashboard'
import AgentDashboard from './pages/agent/Dashboard'
import RaeedDashboard from './pages/raeed/Dashboard'

function PrivateRoute({ children, roles }: { children: React.ReactNode; roles: string[] }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <div className="loading">جاري التحميل...</div>
  if (!user) return <Navigate to="/login" replace />
  if (profile && !roles.includes(profile.role)) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/signup-teacher" element={<Navigate to="/signup?role=teacher" replace />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<IndexRouter />} />
            <Route path="dashboard" element={<DashboardRouter />} />
            <Route path="parent" element={<ParentArea><Navigate to="/parent/new" replace /></ParentArea>} />
            <Route path="parent/new" element={<ParentArea><ParentRequest /></ParentArea>} />
            <Route path="parent/requests" element={<Navigate to="/parent/new" replace />} />
            <Route path="teacher" element={<PrivateRoute roles={['teacher']}><TeacherDashboard /></PrivateRoute>} />
            <Route path="agent" element={<PrivateRoute roles={['agent']}><AgentDashboard /></PrivateRoute>} />
            <Route path="raeed" element={<PrivateRoute roles={['raeed']}><RaeedDashboard /></PrivateRoute>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

/** الصفحة الرئيسية: ولي الأمر → نموذج الطلب، الموظفون → لوحة التحكم */
function IndexRouter() {
  const { user, profile, loading } = useAuth()
  if (loading) return <div className="loading">جاري التحميل...</div>
  if (!user) return <Navigate to="/parent/new" replace />
  if (user.isAnonymous || profile?.role === 'parent') return <Navigate to="/parent/new" replace />
  if (profile?.role === 'teacher' || profile?.role === 'agent' || profile?.role === 'raeed') {
    return <Navigate to="/dashboard" replace />
  }
  return <Navigate to="/parent/new" replace />
}

function DashboardRouter() {
  const { user, profile } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.isAnonymous || profile?.role === 'parent') return <Navigate to="/parent/new" replace />
  if (!profile) return <Navigate to="/login" replace />
  if (profile.role === 'teacher') return <Navigate to="/teacher" replace />
  if (profile.role === 'agent') return <Navigate to="/agent" replace />
  if (profile.role === 'raeed') return <Navigate to="/raeed" replace />
  return <Navigate to="/login" replace />
}
