import { useState } from 'react'
import { useAuth } from '../../lib/auth'
import { createRequest, addAuditLog } from '../../lib/db'
import type { Grade } from '../../types'
import { GRADE_LABELS } from '../../types'
import './Request.css'

const GRADES: Grade[] = [1, 2, 3, 4, 5, 6]

const emptyStudent = (): { studentName: string; grade: Grade } => ({ studentName: '', grade: 1 })

export default function ParentRequest() {
  const { user } = useAuth()
  const [students, setStudents] = useState<Array<{ studentName: string; grade: Grade }>>([emptyStudent()])
  const [parentPhone, setParentPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const addStudent = () => {
    setStudents((prev) => [...prev, emptyStudent()])
  }

  const removeStudent = (index: number) => {
    if (students.length <= 1) return
    setStudents((prev) => prev.filter((_, i) => i !== index))
  }

  const updateStudent = (index: number, field: 'studentName' | 'grade', value: string | Grade) => {
    setStudents((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    const list = students
      .map((s) => ({ studentName: s.studentName.trim(), grade: s.grade }))
      .filter((s) => s.studentName.length > 0)
    if (list.length === 0) {
      setError('أضف طالباً واحداً على الأقل')
      return
    }
    setError('')
    setSuccess(false)
    setLoading(true)
    try {
      const created = await createRequest({
        parentId: user.uid,
        parentPhone: parentPhone.trim() || '—',
        students: list,
      })
      await addAuditLog({
        requestId: created.id,
        userId: user.uid,
        action: 'parent_create',
        details: { studentsCount: list.length, studentNames: list.map((s) => s.studentName) },
      })
      setStudents([emptyStudent()])
      setParentPhone('')
      setSuccess(true)
      setTimeout(() => setSuccess(false), 6000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'فشل إنشاء الطلب')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page parent-request">
      <h1 className="page-title">طلب تقرير طلاب</h1>
      <form onSubmit={handleSubmit} className="card form-card">
        <div className="students-block">
          <div className="students-header">
            <span>الطلاب</span>
            <button type="button" className="btn add-student-btn" onClick={addStudent}>
              + إضافة طالب
            </button>
          </div>
          {students.map((s, index) => (
            <div key={index} className="student-row">
              <label className="student-label">
                اسم الطالب
                <input
                  value={s.studentName}
                  onChange={(e) => updateStudent(index, 'studentName', e.target.value)}
                  placeholder="الاسم الكامل"
                />
              </label>
              <label className="student-label">
                الصف
                <select
                  value={s.grade}
                  onChange={(e) => updateStudent(index, 'grade', Number(e.target.value) as Grade)}
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>{GRADE_LABELS[g]}</option>
                  ))}
                </select>
              </label>
              {students.length > 1 && (
                <button
                  type="button"
                  className="btn remove-student-btn"
                  onClick={() => removeStudent(index)}
                  title="حذف"
                >
                  حذف
                </button>
              )}
            </div>
          ))}
        </div>
        <label>
          رقم الجوال (واتساب)
          <input
            type="tel"
            value={parentPhone}
            onChange={(e) => setParentPhone(e.target.value)}
            placeholder="05xxxxxxxx"
          />
        </label>
        {success && <p className="form-success">تم استلام طلبك بنجاح. سيتم التواصل معك عبر واتساب عند الانتهاء.</p>}
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn primary" disabled={loading}>
          {loading ? 'جاري الإرسال...' : 'إرسال الطلب'}
        </button>
      </form>
    </div>
  )
}
