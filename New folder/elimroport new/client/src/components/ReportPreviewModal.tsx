import { useState } from 'react'
import './ReportPreviewModal.css'

interface ReportPreviewModalProps {
  imageUrls: string[]
  /** ملفات الصور للمشاركة المباشرة إلى واتساب (تظهر في الشات جاهزة للإرسال) */
  files?: File[]
  waNum: string | null
  onClose: () => void
}

/** شاشة المعاينة: صورة التقرير + أزرار تحميل، مشاركة، إرسال (واتساب)، إغلاق */
export default function ReportPreviewModal({ imageUrls, files = [], waNum, onClose }: ReportPreviewModalProps) {
  const [sharing, setSharing] = useState(false)
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator && files.length > 0 && (navigator.canShare ? navigator.canShare({ files }) : true)

  const downloadAll = () => {
    files.forEach((file) => {
      const url = URL.createObjectURL(file)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      a.style.display = 'none'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    })
  }

  const shareToWhatsApp = async () => {
    if (!files.length) return
    setSharing(true)
    try {
      await navigator.share({
        files,
        title: 'تقرير الطالب',
        text: 'تقرير الطالب',
      })
      onClose()
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') console.error('Share failed', err)
    } finally {
      setSharing(false)
    }
  }

  const openWhatsApp = () => {
    if (waNum) window.open(`https://wa.me/${waNum}`, '_blank')
    onClose()
  }

  return (
    <div className="report-preview-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="معاينة التقرير">
      <div className="report-preview-modal" onClick={(e) => e.stopPropagation()} dir="rtl">
        <h3 className="report-preview-title">معاينة التقرير</h3>
        <p className="report-preview-hint">
          اختر: تحميل الصورة، أو مشاركتها إلى واتساب، أو فتح واتساب للإرسال.
        </p>
        <div className="report-preview-images">
          {imageUrls.map((url, i) => (
            <img key={i} src={url} alt={`تقرير ${i + 1}`} className="report-preview-img" />
          ))}
        </div>
        <div className="report-preview-actions">
          <button type="button" className="btn primary report-preview-download" onClick={downloadAll}>
            تحميل
          </button>
          {canShare && (
            <button
              type="button"
              className="btn primary report-preview-share"
              onClick={shareToWhatsApp}
              disabled={sharing}
            >
              {sharing ? 'جاري المشاركة...' : 'مشاركة'}
            </button>
          )}
          {waNum && (
            <button type="button" className="btn primary report-preview-wa" onClick={openWhatsApp}>
              إرسال (فتح واتساب)
            </button>
          )}
          <button type="button" className="btn secondary" onClick={onClose}>
            إغلاق
          </button>
        </div>
      </div>
    </div>
  )
}
