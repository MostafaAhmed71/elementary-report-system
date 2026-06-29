import { useEffect, useState } from 'react'
import { getAuditLog } from '../lib/db'
import './AuditLogModal.css'

const ACTION_LABELS: Record<string, string> = {
  parent_create: 'إنشاء الطلب',
  agent_accept: 'قبول الوكيل',
  agent_assign_teachers: 'توجيه المعلمين',
  agent_approve_send: 'اعتماد وإرسال الوكيل',
  raeed_fill: 'تعبئة الرائد',
  raeed_approve_send: 'اعتماد وإرسال الرائد',
  teacher_submit: 'إرسال المعلم',
}

export default function AuditLogModal({ requestId, onClose }: { requestId: string; onClose: () => void }) {
  const [list, setList] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAuditLog(requestId).then((data) => {
      setList(data ?? [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [requestId])

  return (
    <div className="audit-modal-overlay" onClick={onClose} role="presentation">
      <div className="audit-modal" onClick={(e) => e.stopPropagation()} dir="rtl">
        <div className="audit-modal-header">
          <h3>سجل التدقيق</h3>
          <button type="button" className="audit-modal-close" onClick={onClose}>×</button>
        </div>
        <div className="audit-modal-body">
          {loading ? (
            <p>جاري التحميل...</p>
          ) : list.length === 0 ? (
            <p className="audit-empty">لا توجد أحداث.</p>
          ) : (
            <ul className="audit-list">
              {list.map((entry, i) => (
                <li key={(entry.id as string) || i} className="audit-item">
                  <span className="audit-action">{ACTION_LABELS[entry.action as string] ?? entry.action}</span>
                  <span className="audit-time">
                    {entry.createdAt
                      ? (typeof (entry.createdAt as any)?.toDate === 'function'
                        ? (entry.createdAt as any).toDate().toLocaleString('ar-SA')
                        : new Date(entry.createdAt as string).toLocaleString('ar-SA'))
                      : '—'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
