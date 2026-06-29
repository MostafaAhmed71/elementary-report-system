/**
 * طبقة البيانات — Firestore مباشرة من الواجهة (بدون خادم)
 */
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  limit,
  serverTimestamp,
  type DocumentData,
} from 'firebase/firestore'
import { db } from './firebase'
import type { ReportRequest, Grade } from '../types'

const GRADES: Grade[] = [1, 2, 3, 4, 5, 6]
/** استخراج الصف من أي قيمة قد يُرجعها Firestore (number, string, Long, ...) */
function toGrade(n: unknown): Grade {
  if (n == null) return 1
  if (typeof n === 'number' && !Number.isNaN(n)) {
    const v = Math.floor(n)
    return (GRADES.includes(v as Grade) ? v : 1) as Grade
  }
  if (typeof n === 'string') return toGrade(Number(n))
  if (typeof n === 'object' && n !== null) {
    const o = n as Record<string, unknown>
    if (typeof o.toNumber === 'function') return toGrade((o.toNumber as () => number)())
    if (typeof o.value === 'number') return toGrade(o.value)
    if (typeof o._value === 'number') return toGrade(o._value)
  }
  const v = Math.floor(Number(n)) || 1
  return (GRADES.includes(v as Grade) ? v : 1) as Grade
}

/** إزالة الحقول ذات القيمة undefined لأن Firestore لا يقبلها */
function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Partial<T> = {}
  for (const k of Object.keys(obj) as (keyof T)[]) {
    if (obj[k] !== undefined) out[k] = obj[k]
  }
  return out
}

const REQUESTS = 'requests'
const AUDIT = 'auditLog'
const USERS = 'users'
const REPORT_OPTIONS = 'reportOptions'

/** خيارات افتراضية إذا لم تُعرّف في Firestore */
const DEFAULT_REPORT_OPTIONS: Array<{ id: string; type: 'behavioral' | 'educational'; order: number; labelAr: string }> = [
  { id: 'b1', type: 'behavioral', order: 1, labelAr: 'سلوك ممتاز والتزام بالأنظمة' },
  { id: 'b2', type: 'behavioral', order: 2, labelAr: 'سلوك جيد مع تحسن مستمر' },
  { id: 'b3', type: 'behavioral', order: 3, labelAr: 'يحتاج متابعة سلوكية' },
  { id: 'b4', type: 'behavioral', order: 4, labelAr: 'ملاحظات أخرى' },
  { id: 'e1', type: 'educational', order: 1, labelAr: 'مستوى تعليمي ممتاز' },
  { id: 'e2', type: 'educational', order: 2, labelAr: 'مستوى جيد مع اجتهاد' },
  { id: 'e3', type: 'educational', order: 3, labelAr: 'يحتاج دعماً تعليمياً' },
  { id: 'e4', type: 'educational', order: 4, labelAr: 'ملاحظات أخرى' },
]

function toRequest(docSnap: { id: string; data: () => DocumentData }): ReportRequest {
  const d = docSnap.data() ?? {}
  let rawStudents = d.students
  if (!Array.isArray(rawStudents) && rawStudents != null && typeof rawStudents === 'object') {
    rawStudents = Object.values(rawStudents) as any[]
  }
  const students = Array.isArray(rawStudents) && rawStudents.length > 0
    ? rawStudents.map((s: any) => ({
        studentName: s.studentName ?? '',
        grade: toGrade(s.grade ?? s.Grade),
        behavioralOptionId: s.behavioralOptionId,
        educationalOptionId: s.educationalOptionId,
        notes: s.notes,
      }))
    : [{ studentName: d.studentName ?? '', grade: toGrade(d.grade ?? d.Grade) }]
  const first = students[0]
  return {
    id: docSnap.id,
    parentId: d.parentId ?? '',
    parentPhone: d.parentPhone ?? '',
    students,
    studentName: first?.studentName,
    grade: first?.grade as Grade | undefined,
    status: d.status ?? 'new',
    classRoom: d.classRoom,
    subjects: d.subjects,
    assignedToRole: d.assignedToRole,
    teacherAssignments: d.teacherAssignments,
    behavioralOptionId: d.behavioralOptionId,
    educationalOptionId: d.educationalOptionId,
    notes: d.notes,
    approvedAt: d.approvedAt,
    approvedBy: d.approvedBy,
    sentAt: d.sentAt,
    reportImageUrl: d.reportImageUrl,
    modifiedByTeacher: d.modifiedByTeacher,
    createdAt: d.createdAt ?? '',
    updatedAt: d.updatedAt ?? '',
  }
}

export async function getRequests(params?: {
  parentId?: string
  grade?: number
  status?: string
}): Promise<ReportRequest[]> {
  const ref = collection(db, REQUESTS)
  const q = query(ref, limit(200))
  const snap = await getDocs(q)
  let list = snap.docs
    .map((d) => {
      try {
        const raw = d.data() ?? {}
        const plain = JSON.parse(JSON.stringify(raw)) as DocumentData
        return toRequest({ id: d.id, data: () => plain })
      } catch {
        return null
      }
    })
    .filter((r): r is ReportRequest => r != null && Array.isArray(r.students) && r.students.length > 0)
  list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
  if (params?.parentId) list = list.filter((r) => r.parentId === params.parentId)
  if (params?.grade != null) list = list.filter((r) => r.students?.some((s) => s.grade === params.grade))
  if (params?.status) list = list.filter((r) => r.status === params.status)
  return list
}

export async function getRequest(id: string): Promise<ReportRequest | null> {
  const ref = doc(db, REQUESTS, id)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return toRequest({ id: snap.id, data: snap.data })
}

export async function createRequest(body: {
  parentId: string
  parentPhone: string
  students: Array<{ studentName: string; grade: number }>
}): Promise<ReportRequest> {
  const ref = collection(db, REQUESTS)
  const now = new Date().toISOString()
  const data = {
    parentId: body.parentId,
    parentPhone: body.parentPhone,
    students: body.students,
    status: 'new',
    createdAt: now,
    updatedAt: now,
  }
  const docRef = await addDoc(ref, data)
  const students = body.students.map((s) => ({ studentName: s.studentName, grade: s.grade }))
  return { id: docRef.id, parentId: data.parentId, parentPhone: data.parentPhone, students, status: 'new', createdAt: data.createdAt, updatedAt: data.updatedAt, studentName: body.students[0]?.studentName, grade: body.students[0]?.grade } as ReportRequest
}

export async function updateRequest(
  id: string,
  updates: Partial<Omit<ReportRequest, 'id' | 'parentId' | 'createdAt'>>
): Promise<void> {
  const ref = doc(db, REQUESTS, id)
  const { id: _i, parentId: _p, createdAt: _c, ...rest } = updates as Partial<ReportRequest>
  const payload = stripUndefined({ ...rest, updatedAt: new Date().toISOString() } as Record<string, unknown>)
  await updateDoc(ref, payload)
}

export async function addAuditLog(body: {
  requestId: string
  userId: string
  action: string
  details?: Record<string, unknown>
}): Promise<void> {
  const ref = collection(db, AUDIT)
  await addDoc(ref, {
    ...body,
    createdAt: serverTimestamp(),
  })
}

export async function getAuditLog(requestId: string): Promise<Array<Record<string, unknown>>> {
  const ref = collection(db, AUDIT)
  const snap = await getDocs(ref)
  const list = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((r) => (r as any).requestId === requestId) as Array<Record<string, unknown>>
  list.sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')))
  return list
}

export async function getReportOptions(): Promise<Array<{ id: string; type: 'behavioral' | 'educational'; order: number; labelAr: string }>> {
  try {
    const ref = collection(db, REPORT_OPTIONS)
    const snap = await getDocs(ref)
    if (snap.empty) return DEFAULT_REPORT_OPTIONS
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as any)).filter((o) => o.type && o.labelAr)
    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    const behavioral = list.filter((o) => o.type === 'behavioral').slice(0, 4)
    const educational = list.filter((o) => o.type === 'educational').slice(0, 4)
    return [...behavioral, ...educational].length ? [...behavioral, ...educational] : DEFAULT_REPORT_OPTIONS
  } catch {
    return DEFAULT_REPORT_OPTIONS
  }
}

export async function getTeachers(): Promise<Array<{ uid: string; displayName?: string; teacherGrades?: number[]; teacherSubjects?: string[] }>> {
  const ref = collection(db, USERS)
  const snap = await getDocs(ref)
  return snap.docs
    .map((d) => ({ uid: d.id, ...d.data() } as any))
    .filter((u) => u.role === 'teacher')
}
