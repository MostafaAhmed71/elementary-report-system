import { useEffect, useState } from 'react'
import { getRequests, updateRequest, getTeachers, getReportOptions, addAuditLog } from '../../lib/db'
import { useAuth } from '../../lib/auth'
import { captureReportAsBlob } from '../../components/ReportImage'
import AuditLogModal from '../../components/AuditLogModal'
import ReportPreviewModal from '../../components/ReportPreviewModal'
import type { ReportRequest, RequestStatus, Subject } from '../../types'
import { SUBJECT_LABELS, GRADE_LABELS } from '../../types'
import './Dashboard.css'

const STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'جديد',
  in_progress: 'قيد المعالجة',
  waiting_teacher: 'بانتظار المعلم',
  completed: 'مكتمل',
  sent: 'مُرسل',
}

const SUBJECT_LIST: Subject[] = ['arabic', 'math', 'english', 'science', 'islamic', 'digital', 'all']

export default function AgentDashboard() {
  const { user } = useAuth()
  const [list, setList] = useState<ReportRequest[]>([])
  const [teachers, setTeachers] = useState<Array<{ uid: string; displayName?: string; teacherGrades?: number[]; teacherSubjects?: string[] }>>([])
  const [options, setOptions] = useState<Array<{ id: string; labelAr: string }>>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<RequestStatus | 'all'>('all')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [classRoom, setClassRoom] = useState('')
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [teacherAssignments, setTeacherAssignments] = useState<Record<string, string>>({})
  const [sendingId, setSendingId] = useState<string | null>(null)
  const [auditRequestId, setAuditRequestId] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [rawCount, setRawCount] = useState<number | null>(null)
  const [previewState, setPreviewState] = useState<{ urls: string[]; files: File[]; waNum: string } | null>(null)

  const loadRequests = () => {
    setLoadError(null)
    setRawCount(null)
    setLoading(true)
    getRequests()
      .then((data) => {
        const raw = data ?? []
        setRawCount(raw.length)
        const forAgent = raw.filter((r) =>
          r.students?.some((s) => {
            const g = typeof s.grade === 'number' ? s.grade : Number(s.grade)
            return g >= 4 && g <= 6 && !Number.isNaN(g)
          })
        )
        setList(forAgent)
      })
      .catch((err) => {
        console.error('Agent getRequests', err)
        setLoadError(err?.message || 'فشل تحميل الطلبات. تأكد من نشر قواعد Firestore (مجموعة requests).')
        setList([])
        setRawCount(null)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (!user) return
    const t = setTimeout(() => loadRequests(), 400)
    return () => clearTimeout(t)
  }, [user])

  useEffect(() => {
    getTeachers().then(setTeachers)
  }, [])

  useEffect(() => {
    getReportOptions().then((opts) => setOptions(opts))
  }, [])

  const acceptRequest = async (id: string) => {
    if (!user) return
    try {
      await updateRequest(id, { status: 'in_progress', assignedToRole: 'agent' })
      await addAuditLog({ requestId: id, userId: user.uid, action: 'agent_accept', details: {} })
      setList((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'in_progress' as const } : r)))
      setEditingId(id)
      const r = list.find((x) => x.id === id)
      setClassRoom(r?.classRoom ?? '')
      setSubjects(r?.subjects ?? [])
      setTeacherAssignments(r?.teacherAssignments ?? {})
    } catch (e) {
      console.error(e)
    }
  }

  const saveAssign = async (id: string) => {
    if (!user) return
    try {
      const subs = subjects.length ? subjects : (['all'] as Subject[])
      await updateRequest(id, { classRoom: classRoom || undefined, subjects: subs, teacherAssignments, status: 'waiting_teacher' })
      await addAuditLog({ requestId: id, userId: user.uid, action: 'agent_assign_teachers', details: { teacherAssignments } })
      setList((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'waiting_teacher' as const, classRoom, subjects: subs, teacherAssignments } : r)))
      setEditingId(null)
    } catch (e) {
      console.error(e)
    }
  }

  const approveAndSend = async (r: ReportRequest) => {
    if (r.status !== 'completed' || !user) return
    setSendingId(r.id)
    const phone = (r.parentPhone || '').replace(/\D/g, '')
    const waNum = phone ? (phone.startsWith('0') ? '966' + phone.slice(1) : '966' + phone) : ''
    try {
      const urls: string[] = []
      const files: File[] = []
      for (const s of r.students) {
        const virtualRequest = { ...r, studentName: s.studentName, grade: s.grade, behavioralOptionId: s.behavioralOptionId, educationalOptionId: s.educationalOptionId, notes: s.notes }
        const blob = await captureReportAsBlob(virtualRequest, options)
        urls.push(URL.createObjectURL(blob))
        const name = (s.studentName || 'تقرير').replace(/[^\w\u0600-\u06FF\s-]/g, '').trim() || 'تقرير'
        files.push(new File([blob], `report-${name}.png`, { type: 'image/png' }))
      }
      await updateRequest(r.id, {
        status: 'sent',
        approvedAt: new Date().toISOString(),
        approvedBy: 'agent',
        sentAt: new Date().toISOString(),
      })
      await addAuditLog({ requestId: r.id, userId: user.uid, action: 'agent_approve_send', details: {} })
      setList((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: 'sent' as const } : x)))
      setPreviewState(urls.length ? { urls, files, waNum } : null)
    } catch (e) {
      console.error(e)
    } finally {
      setSendingId(null)
    }
  }

  const resendReport = async (r: ReportRequest) => {
    if (!user) return
    setSendingId(r.id)
    const phone = (r.parentPhone || '').replace(/\D/g, '')
    const waNum = phone ? (phone.startsWith('0') ? '966' + phone.slice(1) : '966' + phone) : ''
    try {
      const urls: string[] = []
      const files: File[] = []
      for (const s of r.students) {
        const virtualRequest = { ...r, studentName: s.studentName, grade: s.grade, behavioralOptionId: s.behavioralOptionId, educationalOptionId: s.educationalOptionId, notes: s.notes }
        const blob = await captureReportAsBlob(virtualRequest, options)
        urls.push(URL.createObjectURL(blob))
        const name = (s.studentName || 'تقرير').replace(/[^\w\u0600-\u06FF\s-]/g, '').trim() || 'تقرير'
        files.push(new File([blob], `report-${name}.png`, { type: 'image/png' }))
      }
      setPreviewState(urls.length ? { urls, files, waNum } : null)
    } catch (e) {
      console.error(e)
    } finally {
      setSendingId(null)
    }
  }

  const closePreview = () => {
    if (previewState) {
      previewState.urls.forEach((u) => URL.revokeObjectURL(u))
      setPreviewState(null)
    }
  }

  const toggleSubject = (s: Subject) => {
    if (s === 'all') {
      setSubjects([])
      return
    }
    setSubjects((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
  }

  const teachersForGrade = (grade: number) =>
    teachers.filter((t) => !t.teacherGrades?.length || t.teacherGrades.includes(grade))

  if (loading) return <div className="loading">جاري التحميل...</div>

  const filtered = filter === 'all' ? list : list.filter((r) => r.status === filter)

  return (
    <div className="page agent-dashboard">
      {previewState && (
        <ReportPreviewModal
          imageUrls={previewState.urls}
          files={previewState.files}
          waNum={previewState.waNum || null}
          onClose={closePreview}
        />
      )}
      <h1 className="page-title">طلبات الصفوف 4–6 (الوكيل)</h1>
      {loadError && (
        <div className="load-error">
          <p>{loadError}</p>
          <button type="button" className="btn primary" onClick={loadRequests}>إعادة المحاولة</button>
        </div>
      )}
      <div className="filter-tabs">
        {(['all', 'new', 'in_progress', 'waiting_teacher', 'completed', 'sent'] as const).map((s) => (
          <button
            key={s}
            type="button"
            className={filter === s ? 'active' : ''}
            onClick={() => setFilter(s as RequestStatus | 'all')}
          >
            {s === 'all' ? 'الكل' : STATUS_LABELS[s]}
          </button>
        ))}
      </div>
      {filtered.length === 0 && !loadError ? (
        <div className="empty">
          <p>لا توجد طلبات للعرض.</p>
          {rawCount !== null && rawCount === 0 && (
            <p className="empty-hint">لم يُرجَع أي طلب من Firestore. تأكد من: (1) نشر قواعد Firestore وأن مجموعة <strong>requests</strong> تحتوي على <code>allow read: if isSignedIn();</code> (2) أن ملف <code>.env</code> يوجّه لنفس مشروع Firebase الذي سجّلت فيه الطلب (3) الطلبات مُسجّلة في مجموعة <strong>requests</strong> وليس مجموعة أخرى.</p>
          )}
          {rawCount !== null && rawCount > 0 && (
            <p className="empty-hint">تم جلب {rawCount} طلباً من السيرفر لكن لا يوجد منها طلب يحتوي طالباً في الصف 4 أو 5 أو 6. تحقق من أن حقل <strong>grade</strong> في كل طالب داخل <strong>students</strong> هو رقم 4 أو 5 أو 6.</p>
          )}
          <p className="empty-hint">تظهر هنا الطلبات التي تحتوي طالباً في الصفوف 4 أو 5 أو 6 فقط. أنشئ طلباً من واجهة ولي الأمر واختر صفاً من 4–6.</p>
          <button type="button" className="btn primary" onClick={loadRequests} style={{ marginTop: '0.75rem' }}>إعادة التحميل</button>
        </div>
      ) : filtered.length > 0 ? (
        <ul className="request-list">
          {filtered.map((r) => (
            <li key={r.id} className="request-card">
              <div className="request-row">
                <span className="request-name">
                  {r.students.length === 1
                    ? r.students[0].studentName
                    : `${r.students.length} طلاب: ${r.students.map((s) => s.studentName).join('، ')}`}
                </span>
                <span className="request-grade">
                  {r.students.length === 1 ? GRADE_LABELS[r.students[0].grade] : `${r.students.length} طلاب`}
                  {r.classRoom ? ` ${r.classRoom}` : ''}
                </span>
              </div>
              <div className="request-meta">
                <span className="request-status">{STATUS_LABELS[r.status]}</span>
                <span className="request-phone">{r.parentPhone}</span>
                <button type="button" className="btn-audit" onClick={() => setAuditRequestId(r.id)}>سجل</button>
              </div>
              {r.modifiedByTeacher ? (
                <p className="modified-by-teacher">
                  تم التعديل من قبل المعلم: {r.modifiedByTeacher.teacherName}
                  {r.modifiedByTeacher.modifiedAt ? ` — ${new Date(r.modifiedByTeacher.modifiedAt).toLocaleString('ar-SA', { dateStyle: 'short', timeStyle: 'short' })}` : ''}
                </p>
              ) : null}
              {auditRequestId === r.id && (
                <AuditLogModal requestId={r.id} onClose={() => setAuditRequestId(null)} />
              )}
              {r.subjects?.length ? (
                <div className="subjects">
                  {r.subjects.map((s) => (
                    <span key={s} className="subject-tag">{SUBJECT_LABELS[s]}</span>
                  ))}
                </div>
              ) : null}
              {editingId === r.id && r.status === 'in_progress' ? (
                <div className="agent-form">
                  <label>الفصل (اختياري)</label>
                  <input value={classRoom} onChange={(e) => setClassRoom(e.target.value)} placeholder="أ، ب، ..." />
                  <label>المواد</label>
                  <div className="subject-checkboxes">
                    {SUBJECT_LIST.map((s) => (
                      <label key={s} className="checkbox-label">
                        <input type="checkbox" checked={s === 'all' ? subjects.length === 0 : subjects.includes(s)} onChange={() => toggleSubject(s)} />
                        <span>{SUBJECT_LABELS[s]}</span>
                      </label>
                    ))}
                  </div>
                  <label>توجيه المعلمين (اختر معلماً لكل مادة أو للمجموع)</label>
                  <div className="teacher-assignments">
                    {(subjects.length ? subjects : ['all']).map((sub) => (
                      <div key={sub} className="assign-row">
                        <span className="assign-subject">{SUBJECT_LABELS[sub as Subject]}</span>
                        <select
                          value={teacherAssignments[sub] ?? ''}
                          onChange={(e) => setTeacherAssignments((prev) => ({ ...prev, [sub]: e.target.value }))}
                        >
                          <option value="">— اختر معلم —</option>
                          {teachersForGrade(r.grade ?? r.students[0]?.grade ?? 4).map((t) => (
                            <option key={t.uid} value={t.uid}>{t.displayName || t.uid.slice(0, 8)}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                  <div className="edit-actions">
                    <button type="button" className="btn primary" onClick={() => saveAssign(r.id)}>توجيه للمعلمين</button>
                    <button type="button" className="btn secondary" onClick={() => setEditingId(null)}>إلغاء</button>
                  </div>
                </div>
              ) : (
                <div className="card-actions">
                  {r.status === 'new' && (
                    <button type="button" className="btn primary" onClick={() => acceptRequest(r.id)}>قبول الطلب</button>
                  )}
                  {r.status === 'in_progress' && (
                    <button type="button" className="btn primary" onClick={() => { setEditingId(r.id); setClassRoom(r.classRoom ?? ''); setSubjects(r.subjects ?? []); setTeacherAssignments(r.teacherAssignments ?? {}); }}>استكمال البيانات وتوجيه المعلمين</button>
                  )}
                  {r.status === 'completed' && (
                    <button type="button" className="btn primary" onClick={() => approveAndSend(r)} disabled={sendingId === r.id}>
                      {sendingId === r.id ? 'جاري...' : 'اعتماد وتوليد الصورة وإرسال واتساب'}
                    </button>
                  )}
                  {r.status === 'sent' && (
                    <button type="button" className="btn secondary" onClick={() => resendReport(r)} disabled={sendingId === r.id}>
                      {sendingId === r.id ? 'جاري...' : 'إعادة الإرسال (توليد الصورة وفتح واتساب)'}
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
