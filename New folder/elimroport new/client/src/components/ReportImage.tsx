import { useRef } from 'react'
import html2canvas from 'html2canvas'
import type { ReportRequest } from '../types'
import type { ReportOption } from '../types'
import { GRADE_LABELS } from '../types'

interface ReportImageProps {
  request: ReportRequest
  options: ReportOption[]
  className?: string
}

function getLabel(options: ReportOption[], id: string | undefined): string {
  if (!id) return '—'
  const o = options.find((x) => x.id === id)
  return o?.labelAr ?? id
}

export function ReportImageBlock({ request, options, className }: ReportImageProps) {
  const ref = useRef<HTMLDivElement>(null)
  const behavioral = getLabel(options, request.behavioralOptionId)
  const educational = getLabel(options, request.educationalOptionId)

  return (
    <div ref={ref} className={className ?? 'report-image-block'} dir="rtl" style={{
      width: 600,
      padding: 32,
      background: '#fff',
      color: '#134e4a',
      fontFamily: 'IBM Plex Sans Arabic, sans-serif',
      fontSize: 18,
    }}>
      <h2 style={{ textAlign: 'center', margin: '0 0 24px', fontSize: 26 }}>تقرير الطالب</h2>
      <p style={{ textAlign: 'center', margin: '0 0 8px', fontSize: 20 }}>{request.studentName}</p>
      <p style={{ textAlign: 'center', margin: '0 0 32px', fontSize: 18 }}>الصف: {request.grade != null ? GRADE_LABELS[request.grade as 1|2|3|4|5|6] : '—'}</p>
      <section style={{ marginBottom: 20 }}>
        <strong>التقرير السلوكي:</strong>
        <p style={{ margin: '8px 0 0' }}>{behavioral}</p>
      </section>
      <section style={{ marginBottom: 20 }}>
        <strong>التقرير التعليمي:</strong>
        <p style={{ margin: '8px 0 0' }}>{educational}</p>
      </section>
      {request.notes ? (
        <section style={{ marginBottom: 24 }}>
          <strong>ملاحظات:</strong>
          <p style={{ margin: '8px 0 0' }}>{request.notes}</p>
        </section>
      ) : null}
      <p style={{ textAlign: 'center', marginTop: 40, fontSize: 18 }}>يعتمد</p>
      <p style={{ textAlign: 'center', margin: '4px 0 0', fontSize: 18 }}>مدير المدرسة</p>
    </div>
  )
}

function escapeHtml(text: string | undefined | null): string {
  if (text == null || text === '') return '—'
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export async function captureReportAsBlob(
  request: ReportRequest,
  options: Array<{ id: string; labelAr: string }>,
): Promise<Blob> {
  const div = document.createElement('div')
  div.dir = 'rtl'
  div.style.cssText = 'position:fixed;left:-9999px;top:0;width:600px;padding:32px;background:#fff;color:#134e4a;fontFamily:IBM Plex Sans Arabic,sans-serif;fontSize:18px'
  const getL = (id: string | undefined) => (id ? (options.find((o) => o.id === id)?.labelAr ?? id) : null) ?? '—'
  const gradeLabel = request.grade != null ? (GRADE_LABELS as Record<number, string>)[request.grade] ?? String(request.grade) : '—'
  const studentName = escapeHtml(request.studentName ?? '—')
  const behavioral = escapeHtml(getL(request.behavioralOptionId))
  const educational = escapeHtml(getL(request.educationalOptionId))
  const notes = request.notes ? escapeHtml(request.notes) : ''
  div.innerHTML = `
    <h2 style="text-align:center;margin:0 0 24px;font-size:26px">تقرير الطالب</h2>
    <p style="text-align:center;margin:0 0 8px;font-size:20px">${studentName}</p>
    <p style="text-align:center;margin:0 0 32px;font-size:18px">الصف: ${gradeLabel}</p>
    <section style="margin-bottom:20px"><strong>التقرير السلوكي:</strong><p style="margin:8px 0 0">${behavioral}</p></section>
    <section style="margin-bottom:20px"><strong>التقرير التعليمي:</strong><p style="margin:8px 0 0">${educational}</p></section>
    ${notes ? `<section style="margin-bottom:24px"><strong>ملاحظات:</strong><p style="margin:8px 0 0">${notes}</p></section>` : ''}
    <p style="text-align:center;margin-top:40px;font-size:18px">يعتمد</p>
    <p style="text-align:center;margin:4px 0 0;font-size:18px">مدير المدرسة</p>
  `
  document.body.appendChild(div)
  const canvas = await html2canvas(div, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
  document.body.removeChild(div)
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Failed to create blob'))), 'image/png', 1)
  })
}

/** تحميل صورة التقرير كملف ثم فتحها في نافذة جديدة ليرسلها المستخدم في واتساب */
export function downloadAndShowReport(blob: Blob, studentName: string) {
  const name = (studentName || 'تقرير').replace(/[^\w\u0600-\u06FF\s-]/g, '').trim() || 'تقرير'
  const fileName = `report-${name}.png`
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.open(url, '_blank', 'noopener')
}
