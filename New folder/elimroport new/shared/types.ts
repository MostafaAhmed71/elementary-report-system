/** أدوار المستخدمين حسب PRD */
export type Role = 'parent' | 'teacher' | 'agent' | 'raeed'

/** حالات الطلب */
export type RequestStatus =
  | 'new'           // جديد
  | 'in_progress'   // قيد المعالجة
  | 'waiting_teacher' // بانتظار المعلم
  | 'completed'     // مكتمل
  | 'sent'          // مُرسل لولي الأمر

/** الصفوف 1–6 */
export type Grade = 1 | 2 | 3 | 4 | 5 | 6

/** المواد للمرحلة 4–6 (الوكيل) */
export type Subject =
  | 'arabic'      // لغتي
  | 'math'        // رياضيات
  | 'english'     // لغة إنجليزية
  | 'science'     // علوم
  | 'islamic'     // إسلاميات
  | 'digital'     // رقمية
  | 'all'         // جميع المواد

export const SUBJECT_LABELS: Record<Subject, string> = {
  arabic: 'لغتي',
  math: 'رياضيات',
  english: 'لغة إنجليزية',
  science: 'علوم',
  islamic: 'إسلاميات',
  digital: 'رقمية',
  all: 'جميع المواد',
}

/** طلب تقرير من ولي الأمر */
export interface ReportRequest {
  id: string
  parentId: string
  parentPhone: string
  studentName: string
  grade: Grade
  status: RequestStatus
  /** للوكيل: الصف الدراسي (مثلاً أ، ب) */
  classRoom?: string
  /** المواد المطلوبة (للوكيل 4–6) */
  subjects?: Subject[]
  /** من قام بتوجيه الطلب: وكيل أو رائد */
  assignedToRole?: 'agent' | 'raeed'
  /** توجيه للمعلمين: { subjectId: teacherId } */
  teacherAssignments?: Record<string, string>
  /** محتوى التقرير (من المعلم أو الرائد) */
  behavioralOptionId?: string
  educationalOptionId?: string
  notes?: string
  /** اعتماد من وكيل/رائد */
  approvedAt?: string
  approvedBy?: string
  /** إرسال واتساب */
  sentAt?: string
  reportImageUrl?: string
  createdAt: string
  updatedAt: string
}

/** مستخدم (ولي أمر، معلم، وكيل، رائد) */
export interface UserProfile {
  uid: string
  email?: string
  displayName?: string
  phone?: string
  role: Role
  /** للمعلم: الصفوف التي يدرّسها */
  teacherGrades?: Grade[]
  /** للمعلم: المواد التي يدرّسها */
  teacherSubjects?: Subject[]
  createdAt: string
  updatedAt: string
}

/** خيارات التقرير السلوكي/التعليمي (4 ثابتة لكل نوع) */
export interface ReportOption {
  id: string
  type: 'behavioral' | 'educational'
  order: number
  labelAr: string
}

/** سجل تدقيق */
export interface AuditLog {
  id: string
  requestId: string
  userId: string
  action: string
  details?: Record<string, unknown>
  createdAt: string
}
