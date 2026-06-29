import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import type { Grade, Subject } from '../types'
import { SUBJECT_LABELS, GRADE_LABELS } from '../types'
import './SignupTeacher.css'

const GRADES: Grade[] = [1, 2, 3, 4, 5, 6]
const SUBJECTS: Subject[] = ['arabic', 'math', 'english', 'science', 'islamic', 'digital']

export default function SignupTeacher() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [teacherGrades, setTeacherGrades] = useState<Grade[]>([])
  const [teacherSubjects, setTeacherSubjects] = useState<Subject[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const toggleGrade = (g: Grade) => {
    setTeacherGrades((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]))
  }
  const toggleSubject = (s: Subject) => {
    setTeacherSubjects((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signUp(email, password, {
        role: 'teacher',
        displayName: displayName.trim() || undefined,
        teacherGrades: teacherGrades.length ? teacherGrades : undefined,
        teacherSubjects: teacherSubjects.length ? teacherSubjects : undefined,
      })
      navigate('/dashboard')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'فشل إنشاء الحساب')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="signup-teacher-page">
      <div className="signup-teacher-card">
        <h1 className="signup-teacher-title">إنشاء حساب معلم</h1>
        <p className="signup-teacher-subtitle">حدد الصفوف والمواد التي تدرّسها</p>
        <form onSubmit={handleSubmit} className="signup-teacher-form">
          <label>
            البريد الإلكتروني
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="example@school.com" />
          </label>
          <label>
            كلمة المرور
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </label>
          <label>
            الاسم (اختياري)
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="الاسم للعرض" />
          </label>
          <label>الصفوف التي أدرّسها</label>
          <div className="checkbox-group">
            {GRADES.map((g) => (
              <label key={g} className="checkbox-label">
                <input type="checkbox" checked={teacherGrades.includes(g)} onChange={() => toggleGrade(g)} />
                <span>{GRADE_LABELS[g]}</span>
              </label>
            ))}
          </div>
          <label>المواد التي أدرّسها</label>
          <div className="checkbox-group">
            {SUBJECTS.map((s) => (
              <label key={s} className="checkbox-label">
                <input type="checkbox" checked={teacherSubjects.includes(s)} onChange={() => toggleSubject(s)} />
                <span>{SUBJECT_LABELS[s]}</span>
              </label>
            ))}
          </div>
          {error && <p className="signup-teacher-error">{error}</p>}
          <button type="submit" className="btn primary" disabled={loading}>
            {loading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
          </button>
        </form>
        <p className="signup-teacher-footer">
          لديك حساب؟ <Link to="/login">تسجيل الدخول</Link>
        </p>
      </div>
    </div>
  )
}
