import { useEffect, useState } from 'react'
import { getRequests, updateRequest, getReportOptions, addAuditLog } from '../../lib/db'
import { captureReportAsBlob } from '../../components/ReportImage'
import { useAuth } from '../../lib/auth'
import type { ReportRequest, RequestStatus } from '../../types'
import { GRADE_LABELS } from '../../types'
import type { ReportOption } from '../../types'
import AuditLogModal from '../../components/AuditLogModal'
import ReportPreviewModal from '../../components/ReportPreviewModal'
import './Dashboard.css'

const STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'جديد',
  in_progress: 'قيد المعالجة',
  waiting_teacher: 'بانتظار المعلم',
  completed: 'مكتمل',
  sent: 'مُرسل',
}

const RAEED_GRADES = [1, 2, 3] as const

export default function RaeedDashboard() {
  const { user } = useAuth()
  const [list, setList] = useState<ReportRequest[]>([])
  const [options, setOptions] = useState<ReportOption[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [studentsReports, setStudentsReports] = useState<Array<{ behavioral: string; educational: string; notes: string }>>([])
  const [sendingId, setSendingId] = useState<string | null>(null)
  const [auditRequestId, setAuditRequestId] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [previewState, setPreviewState] = useState<{ urls: string[]; files: File[]; waNum: string } | null>(null)

  const loadRequests = () => {
    setLoadError(null)
    setLoading(true)
    getRequests()
      .then((data) => {
        const forRaeed = (data ?? []).filter((r) =>
          r.students?.some((s) => RAEED_GRADES.includes(Number(s.grade) as 1 | 2 | 3))
        )
        setList(forRaeed)
      })
      .catch((err) => {
        console.error('Raeed getRequests', err)
        setLoadError(err?.message || 'فشل تحميل الطلبات. تأكد من نشر قواعد Firestore (مجموعة requests).')
        setList([])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    getReportOptions().then(setOptions)
  }, [])

  useEffect(() => {
    loadRequests()
  }, [])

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
      await updateRequest(id, { students, status: 'completed', assignedToRole: 'raeed' })
      await addAuditLog({ requestId: id, userId: user.uid, action: 'raeed_fill', details: {} })
      setEditingId(null)
      setList((prev) => prev.map((r) => (r.id === id ? { ...r, students, status: 'completed' as const } : r)))
    } catch (e) {
      console.error(e)
    }
  }

  const updateStudentReport = (studentIndex: number, field: 'behavioral' | 'educational' | 'notes', value: string) => {
    setStudentsReports((prev) => prev.map((r, i) => (i === studentIndex ? { ...r, [field]: value } : r)))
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
        downloadAndShowReport(blob, s.studentName)
        urls.push(URL.createObjectURL(blob))
        const name = (s.studentName || 'تقرير').replace(/[^\w\u0600-\u06FF\s-]/g, '').trim() || 'تقرير'
        files.push(new File([blob], `report-${name}.png`, { type: 'image/png' }))
      }
      await updateRequest(r.id, {
        status: 'sent',
        approvedAt: new Date().toISOString(),
        approvedBy: 'raeed',
        sentAt: new Date().toISOString(),
      })
      await addAuditLog({ requestId: r.id, userId: user.uid, action: 'raeed_approve_send', details: {} })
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

  if (loading) return <div className="loading">جاري التحميل...</div>

  return (
    <div className="page raeed-dashboard">
      {previewState && (
        <ReportPreviewModal
          imageUrls={previewState.urls}
          files={previewState.files}
          waNum={previewState.waNum || null}
          onClose={closePreview}
        />
      )}
      <h1 className="page-title">طلبات الصفوف 1–3 (الرائد)</h1>
      {loadError && (
        <div className="load-error">
          <p>{loadError}</p>
          <button type="button" className="btn primary" onClick={loadRequests}>إعادة المحاولة</button>
        </div>
      )}
      {list.length === 0 && !loadError ? (
        <p className="empty">لا توجد طلبات. (تظهر هنا الطلبات التي تحتوي طالباً في الصفوف 1 أو 2 أو 3 فقط. أنشئ طلباً من واجهة ولي الأمر واختر صفاً من 1–3.)</p>
      ) : list.length > 0 ? (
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
                    <button type="button" className="btn primary" onClick={() => handleSave(r.id, r)}>حفظ</button>
                    <button type="button" className="btn secondary" onClick={() => setEditingId(null)}>إلغاء</button>
                  </div>
                </div>
              ) : (
                <div className="card-actions">
                  {(r.status === 'new' || r.status === 'in_progress') && (
                    <button type="button" className="btn primary" onClick={() => { setEditingId(r.id); setStudentsReports(r.students.map((s) => ({ behavioral: s.behavioralOptionId ?? '', educational: s.educationalOptionId ?? '', notes: s.notes ?? '' }))); }}>تعبئة التقرير</button>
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
