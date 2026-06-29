export type Role = 'parent' | 'teacher' | 'agent' | 'raeed'

export type RequestStatus =
  | 'new'
  | 'in_progress'
  | 'waiting_teacher'
  | 'completed'
  | 'sent'

export type Grade = 1 | 2 | 3 | 4 | 5 | 6

/** تسميات الصفوف للعرض: الصف الأول الابتدائي ... الصف السادس الابتدائي */
export const GRADE_LABELS: Record<Grade, string> = {
  1: 'الصف الأول الابتدائي',
  2: 'الصف الثاني الابتدائي',
  3: 'الصف الثالث الابتدائي',
  4: 'الصف الرابع الابتدائي',
  5: 'الصف الخامس الابتدائي',
  6: 'الصف السادس الابتدائي',
}

export type Subject =
  | 'arabic'
  | 'math'
  | 'english'
  | 'science'
  | 'islamic'
  | 'digital'
  | 'all'

export const SUBJECT_LABELS: Record<Subject, string> = {
  arabic: 'لغتي',
  math: 'رياضيات',
  english: 'لغة إنجليزية',
  science: 'علوم',
  islamic: 'إسلاميات',
  digital: 'رقمية',
  all: 'جميع المواد',
}

/** طالب ضمن طلب واحد (يدعم أكثر من طالب في نفس الطلب) */
export interface RequestStudent {
  studentName: string
  grade: Grade
  behavioralOptionId?: string
  educationalOptionId?: string
  notes?: string
}

export interface ReportRequest {
  id: string
  parentId: string
  parentPhone: string
  /** قائمة الطلاب في هذا الطلب (واحد أو أكثر) */
  students: RequestStudent[]
  status: RequestStatus
  classRoom?: string
  subjects?: Subject[]
  assignedToRole?: 'agent' | 'raeed'
  teacherAssignments?: Record<string, string>
  /** للتوافق مع الطلبات القديمة: يُستنتج من students[0] إن وُجد */
  studentName?: string
  grade?: Grade
  behavioralOptionId?: string
  educationalOptionId?: string
  notes?: string
  approvedAt?: string
  approvedBy?: string
  sentAt?: string
  reportImageUrl?: string
  /** عند تعديل المعلم على طلب مُرسل أو مكتمل */
  modifiedByTeacher?: { teacherUid: string; teacherName: string; modifiedAt: string }
  createdAt: string
  updatedAt: string
}

export interface UserProfile {
  uid: string
  email?: string
  displayName?: string
  phone?: string
  role: Role
  teacherGrades?: Grade[]
  teacherSubjects?: Subject[]
  createdAt: string
  updatedAt: string
}

export interface ReportOption {
  id: string
  type: 'behavioral' | 'educational'
  order: number
  labelAr: string
}

export interface AuditLog {
  id: string
  requestId: string
  userId: string
  action: string
  details?: Record<string, unknown>
  createdAt: string
}
