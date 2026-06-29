# elementary-report-system

نظام **تقارير المرحلة الابتدائية** — تطبيق ويب متكامل لإدارة بيانات الطلاب والصفوف والتقارير والغياب. يحتوي على 3 لوحات تحكم: أدمن، معلم، وولي أمر، مع ملف خاص لكل طالب.

> الاسم المقترح: **`elementary-report-system`**
> المجلد الحالي: `E:\elmen report`
> آخر تعديل: **2026-02-02**

---

## 🎯 الهدف من المشروع

نظام شامل للمدارس الابتدائية — يجمع:

### للطلاب وأولياء الأمور
- **GuardianPortal** — بوابة ولي الأمر لعرض تقارير الأبناء.
- **StudentReportPage** — تقرير فردي لكل طالب.
- **Home** — الصفحة الرئيسية العامة.

### للمعلمين
- **TeacherDashboard** — لوحة تحكم المعلم.
- **TeacherSignupPage** — تسجيل معلم جديد.
- **TeacherHistoryPage** — تاريخ المعلم.
- **AssessmentPage** — تقييمات الطلاب.
- **AttendancePage** — تسجيل ومتابعة الغياب.

### للأدمن
- **AdminDashboard** — لوحة التحكم الشاملة.
- **AdminStudentsPage** — إدارة كل الطلاب.
- **AdminClassesPage** — إدارة الصفوف.
- **StaffLoginPage** — تسجيل دخول الموظفين.

---

## 🛠️ التقنيات المستخدمة

### Core
- **React 19.2** + **Vite 7.2** (JSX — مفيش TypeScript)
- **React Router DOM 7.12** (BrowserRouter)
- **Firebase 12.8** (Auth + Firestore)
- **Tailwind CSS 4.1** (عبر `@tailwindcss/vite`)
- **xlsx 0.18** (Excel import/export)
- **Lucide React 0.562** (icons)

### Dev
- **ESLint 9**
- **PostCSS 8** + **Autoprefixer 10**

---

## 📦 هيكل المشروع

```
elmen report/
├── src/
│   ├── App.jsx                      # Root — Routes for 13 pages
│   ├── main.jsx
│   ├── pages/                       # 13 صفحة
│   │   ├── Home.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminStudentsPage.jsx
│   │   ├── AdminClassesPage.jsx
│   │   ├── TeacherDashboard.jsx
│   │   ├── TeacherSignupPage.jsx
│   │   ├── TeacherHistoryPage.jsx
│   │   ├── StaffLoginPage.jsx
│   │   ├── AttendancePage.jsx
│   │   ├── AssessmentPage.jsx
│   │   ├── GuardianPortal.jsx
│   │   ├── GuardianWrapper.jsx      # Wrapper لـ guardian routes
│   │   └── StudentReportPage.jsx
│   ├── layouts/
│   │   ├── DashboardLayout.jsx      # للأدمن والمعلمين
│   │   └── GuardianLayout.jsx       # لأولياء الأمور
│   ├── components/
│   ├── hooks/
│   ├── lib/                         # Firebase + utilities
│   ├── assets/
│   └── index.css
├── public/
├── dist/
├── New folder/                      # ⚠️ نسخة قديمة (elimroport new)
├── vite.config.js
├── tailwind.config.js (متوقع)
└── package.json
```

### الـ Routes
```jsx
<Routes>
  <Route path="/" element={<GuardianWrapper />} />
  <Route path="/guardian" element={<GuardianWrapper />} />
  <Route path="/guardian/report/:guardianId" element={<StudentReportPage />} />
  ...
</Routes>
```

---

## 🚀 طريقة التشغيل

### 1) المتطلبات
- Node.js 20+
- Firebase project (Auth + Firestore)

### 2) إعداد Firebase
1. أنشئ مشروع على [console.firebase.google.com](https://console.firebase.google.com).
2. فعّل **Authentication** (Email/Password).
3. أنشئ **Firestore Database**.
4. حط Security Rules (محتاج login للأدمن والمعلمين).

### 3) متغيرات البيئة
أنشئ `.env`:
```env
VITE_FIREBASE_API_KEY=***  (متغيرات firebase.config)
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 4) Installation & Dev
```bash
cd "E:\elmen report"
npm install
npm run dev      # http://localhost:5173
```

### 5) Production Build
```bash
npm run build       # → dist/
npm run preview     # معاينة
```

### 6) Deploy
اربط الـ repo بـ **Vercel** أو **Netlify** أو **Firebase Hosting** (حسب الـ preference).

---

## 📝 أوامر مفيدة

| الأمر | الوظيفة |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Vite production build |
| `npm run preview` | معاينة build |
| `npm run lint` | ESLint check |

---

## 📅 آخر تعديل

**2026-02-02**

---

## ⚠️ ملاحظات مهمة

- **أكبر مشروع React في الـ batches** من حيث عدد الصفحات (13 صفحة).
- **3 audiences**: Admin + Teacher + Guardian — كل واحد عنده routes خاصة.
- **Default route** هو `/` للـ Guardian Portal — مش للأدمن أو المعلم.
- **`New folder/elimroport new/`** متضمن في الريبو — ده نسخة قديمة. محتاج تتشال (عندي README ليها كـ `student-reports-firebase` في `E:\elimroport new\`).
- **مفيش TypeScript** — JSX عادي.
- **Tailwind 4** — أحدث إصدار (بيلزم `@tailwindcss/vite` plugin).
- **Excel support**: `xlsx` package بيدعم import/export من وإلى Excel (للطلاب والصفوف).
- **`GuardianWrapper`** — helper component لربط الـ guardian routes.
- **مفيش authentication middleware ظاهر في الـ code** — كل صفحة بتعمل check لوحدها.
- **مفيش README سابق** — ده أول توثيق ليه.
- **العنوان في index.html**: "elmen-report" (الاسم التقني مش وصفي — محتاج تحسين).
- **`lucide-react 0.562`** — إصدار قديم (الأحدث 0.4xx). ممكن يحتاج upgrade.