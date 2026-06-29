import { useEffect, useState } from 'react'
import { getRequests, updateRequest, getReportOptions, addAuditLog } from '../../lib/db'
import { useAuth } from '../../lib/auth'
import type { ReportRequest, RequestStatus } from '../../types'
import { SUBJECT_LABELS, GRADE_LABELS } from '../../types'
import type { ReportOption } from '../../types'
import './Dashboard.css'

const STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'جديد',
  in_progress: 'قيد المعالجة',
  waiting_teacher: 'بانتظار المعلم',
  completed: 'مكتمل',
  sent: 'مُرسل',
}

export default function TeacherDashboard() {
  const { user } = useAuth()
  const [list, setList] = useState<ReportRequest[]>([])
  const [options, setOptions] = useState<ReportOption[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [studentsReports, setStudentsReports] = useState<Array<{ behavioral: string; educational: string; notes: string }>>([])

  const loadAssigned = () => {
    setLoading(true)
    getRequests()
      .then((data) => {
        const myIds = user ? [user.uid] : []
        const assigned = (data ?? []).filter(
          (r) =>
            r.teacherAssignments &&
            Object.values(r.teacherAssignments).some((id) => myIds.includes(id)) &&
            ['waiting_teacher', 'completed', 'sent'].includes(r.status)
        )
        setList(assigned)
      })
      .catch(() => setList([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    getReportOptions().then(setOptions)
  }, [])

  useEffect(() => {
    if (!user) return
    loadAssigned()
  }, [user])

  const behavioralOpts = options.filter((o) => o.type === 'behavioral')
  const educationalOpts = options.filter((o) => o.type === 'educational')

  const handleSave = async (id: string, request: ReportRequest) => {
    if (!user) return
    try {
      const students = request.students.map((s, i) => ({
        ...s,
        behavioralOptionId: studentsReports[i]?.behavioral || undefined,
        educationalOptionId: studentsReports[i]?.educational || undefined,
        notes: studentsReports[i]?.notes || undefined,
      }))
      const wasSentOrCompleted = request.status === 'sent' || request.status === 'completed'
      const teacherName = user.displayName || user.email || 'معلم'
      const payload: Parameters<typeof updateRequest>[1] = {
        students,
        ...(request.status === 'waiting_teacher' ? { status: 'completed' as const } : {}),
        ...(wasSentOrCompleted
          ? { modifiedByTeacher: { teacherUid: user.uid, teacherName, modifiedAt: new Date().toISOString() } }
          : {}),
      }
      await updateRequest(id, payload)
      await addAuditLog({
        requestId: id,
        userId: user.uid,
        action: wasSentOrCompleted ? 'teacher_edit_after_sent' : 'teacher_submit',
        details: {},
      })
      setEditingId(null)
      setList((prev) =>
        prev.map((r) =>
          r.id !== id
            ? r
            : {
                ...r,
                students,
                status: request.status === 'waiting_teacher' ? ('completed' as const) : r.status,
                modifiedByTeacher: wasSentOrCompleted
                  ? { teacherUid: user.uid, teacherName, modifiedAt: new Date().toISOString() }
                  : r.modifiedByTeacher,
              }
        )
      )
    } catch (e) {
      console.error(e)
    }
  }

  const updateStudentReport = (studentIndex: number, field: 'behavioral' | 'educational' | 'notes', value: string) => {
    setStudentsReports((prev) => prev.map((r, i) => (i === studentIndex ? { ...r, [field]: value } : r)))
  }

  if (loading) return <div className="loading">جاري التحميل...</div>

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso)
      return d.toLocaleDateString('ar-SA', { dateStyle: 'short' }) + ' ' + d.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
    } catch {
      return iso
    }
  }

  return (
    <div className="page teacher-dashboard">
      <h1 className="page-title">الطالبات/الطلاب التي وصلت إليك</h1>
      <p className="page-hint">تظهر هنا الطلبات المسندة إليك. يمكنك تعبئة التقرير أو تعديل طلب سبق إرساله.</p>
      {list.length === 0 ? (
        <p className="empty">لا توجد طلبات مسندة إليك حالياً.</p>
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
                  {r.students.length === 1 ? `صف ${r.students[0].grade}` : `${r.students.length} طلاب`}
                </span>
              </div>
              <div className="request-meta">
                <span className="request-status">{STATUS_LABELS[r.status]}</span>
                {r.subjects?.map((s) => (
                  <span key={s} className="subject-tag">{SUBJECT_LABELS[s]}</span>
                ))}
                {r.modifiedByTeacher && (
                  <span className="modified-badge" title={formatDate(r.modifiedByTeacher.modifiedAt)}>
                    تم التعديل من قبلك
                  </span>
                )}
              </div>
              {editingId === r.id ? (
                <div className="edit-form">
                  {r.students.map((s, idx) => (
                    <div key={idx} className="student-report-block">
                      <strong>— {s.studentName} ({GRADE_LABELS[s.grade]})</strong>
                      <label>التقرير السلوكي (اختر واحداً)</label>
                      <div className="radio-group">
                        {behavioralOpts.map((o) => (
                          <label key={o.id} className="radio-label">
                            <input type="radio" name={`behavioral-${r.id}-${idx}`} value={o.id} checked={studentsReports[idx]?.behavioral === o.id} onChange={() => updateStudentReport(idx, 'behavioral', o.id)} />
                            <span>{o.labelAr}</span>
                          </label>
                        ))}
                      </div>
                      <label>التقرير التعليمي (اختر واحداً)</label>
                      <div className="radio-group">
                        {educationalOpts.map((o) => (
                          <label key={o.id} className="radio-label">
                            <input type="radio" name={`educational-${r.id}-${idx}`} value={o.id} checked={studentsReports[idx]?.educational === o.id} onChange={() => updateStudentReport(idx, 'educational', o.id)} />
                            <span>{o.labelAr}</span>
                          </label>
                        ))}
                      </div>
                      <label>ملاحظات (اختياري)</label>
                      <textarea value={studentsReports[idx]?.notes ?? ''} onChange={(e) => updateStudentReport(idx, 'notes', e.target.value)} rows={2} />
                    </div>
                  ))}
                  <div className="edit-actions">
                    <button type="button" className="btn primary" onClick={() => handleSave(r.id, r)}>حفظ وإرسال للإدارة</button>
                    <button type="button" className="btn secondary" onClick={() => setEditingId(null)}>إلغاء</button>
                  </div>
                </div>
              ) : (
                <button type="button" className="btn primary small" onClick={() => { setEditingId(r.id); setStudentsReports(r.students.map((s) => ({ behavioral: s.behavioralOptionId ?? '', educational: s.educationalOptionId ?? '', notes: s.notes ?? '' }))); }}>
                  {r.status === 'waiting_teacher' ? 'تعبئة التقرير' : 'تعديل التقرير'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
