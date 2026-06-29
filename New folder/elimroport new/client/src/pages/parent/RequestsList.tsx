import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { getRequests } from '../../lib/db'
import type { ReportRequest, RequestStatus } from '../../types'
import { GRADE_LABELS } from '../../types'
import './RequestsList.css'

const STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'جديد',
  in_progress: 'قيد المعالجة',
  waiting_teacher: 'بانتظار المعلم',
  completed: 'مكتمل',
  sent: 'مُرسل لولي الأمر',
}

export default function ParentRequests() {
  const { user } = useAuth()
  const [list, setList] = useState<ReportRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    getRequests({ parentId: user.uid }).then((data) => {
      setList(data ?? [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [user])

  if (loading) return <div className="loading">جاري التحميل...</div>

  return (
    <div className="page parent-requests">
      <h1 className="page-title">طلباتي</h1>
      <Link to="/parent/new" className="btn primary add-btn">طلب تقرير جديد</Link>
      {list.length === 0 ? (
        <p className="empty">لا توجد طلبات. يمكنك إنشاء طلب جديد أعلاه.</p>
      ) : (
        <ul className="request-list">
          {list.map((r) => (
            <li key={r.id} className="request-card">
              <div className="request-row">
                <span className="request-name">
                  {r.students.length === 1
                    ? r.students[0].studentName
                    : `${r.students.length} طلاب: ${r.students.map((s) => s.studentName).join('، ')}`}
                </span>
                <span className="request-grade">
                  {r.students.length === 1 ? GRADE_LABELS[r.students[0].grade] : `${r.students.length} طلاب`}
                </span>
              </div>
              <div className="request-meta">
                <span className={`request-status status-${r.status}`}>
                  {STATUS_LABELS[r.status]}
                </span>
                <span className="request-date">{new Date(r.createdAt).toLocaleDateString('ar-SA')}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
