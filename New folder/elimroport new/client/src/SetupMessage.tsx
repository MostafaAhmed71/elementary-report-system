/**
 * يُعرض عندما تكون متغيرات Firebase غير معرّفة (ملف .env غير موجود أو فارغ).
 */
export default function SetupMessage() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        fontFamily: 'IBM Plex Sans Arabic, sans-serif',
        background: '#f0fdfa',
        color: '#134e4a',
        textAlign: 'center',
        direction: 'rtl',
      }}
    >
      <div style={{ maxWidth: 420 }}>
        <h1 style={{ margin: '0 0 1rem', fontSize: '1.35rem' }}>إعداد Firebase مطلوب</h1>
        <p style={{ margin: '0 0 1rem', lineHeight: 1.6 }}>
          مفتاح API أو إعدادات Firebase غير موجودة. يرجى إنشاء ملف <code style={{ background: '#e2e8f0', padding: '0.2rem 0.4rem', borderRadius: 4 }}>.env</code> داخل مجلد <code style={{ background: '#e2e8f0', padding: '0.2rem 0.4rem', borderRadius: 4 }}>client</code> وإضافة قيم مشروعك من Firebase Console.
        </p>
        <ol style={{ margin: '0 0 1rem', paddingRight: '1.25rem', textAlign: 'right' }}>
          <li>انسخ <code>.env.example</code> إلى <code>.env</code></li>
          <li>افتح Firebase Console → إعدادات المشروع → عام</li>
          <li>الصق القيم في <code>.env</code> (مثل VITE_FIREBASE_API_KEY=...)</li>
          <li>أعد تشغيل التطبيق (npm run dev)</li>
        </ol>
        <p style={{ margin: 0, fontSize: '0.9rem', color: '#0f766e' }}>
          إذا كان الملف موجوداً وتظهر هذه الرسالة، تأكد أن المتغيرات تبدأ بـ <code>VITE_</code> وأنك أعدت تشغيل السيرفر بعد التعديل.
        </p>
      </div>
    </div>
  )
}
