import { Router } from 'express'
import { db } from '../firebase.js'

export const requestRoutes = Router()

/** GET /api/requests — قائمة الطلبات (استعلام حسب الدور والفلتر) */
requestRoutes.get('/', async (req, res) => {
  try {
    const { parentId, grade, status } = req.query
    const snap = await db.collection('requests').orderBy('createdAt', 'desc').limit(200).get()
    let list = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as any[]
    if (parentId && typeof parentId === 'string') {
      list = list.filter((r) => r.parentId === parentId)
    }
    if (grade && typeof grade === 'string') {
      const g = parseInt(grade, 10)
      if (!isNaN(g)) list = list.filter((r) => r.grade === g)
    }
    if (status && typeof status === 'string') {
      list = list.filter((r) => r.status === status)
    }
    res.json(list)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'فشل جلب الطلبات' })
  }
})

/** GET /api/requests/:id */
requestRoutes.get('/:id', async (req, res) => {
  try {
    const doc = await db.collection('requests').doc(req.params.id).get()
    if (!doc.exists) return res.status(404).json({ error: 'طلب غير موجود' })
    res.json({ id: doc.id, ...doc.data() })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'فشل جلب الطلب' })
  }
})

/** POST /api/requests — إنشاء طلب (ولي أمر) */
requestRoutes.post('/', async (req, res) => {
  try {
    const body = req.body as {
      parentId: string
      parentPhone: string
      studentName: string
      grade: number
    }
    const now = new Date().toISOString()
    const data = {
      ...body,
      status: 'new',
      createdAt: now,
      updatedAt: now,
    }
    const ref = await db.collection('requests').add(data)
    res.status(201).json({ id: ref.id, ...data })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'فشل إنشاء الطلب' })
  }
})

/** PATCH /api/requests/:id — تحديث (وكيل/رائد/معلم) */
requestRoutes.patch('/:id', async (req, res) => {
  try {
    const id = req.params.id
    const updates = { ...req.body, updatedAt: new Date().toISOString() }
    delete (updates as any).id
    delete (updates as any).parentId
    delete (updates as any).createdAt
    await db.collection('requests').doc(id).update(updates)
    const doc = await db.collection('requests').doc(id).get()
    res.json({ id: doc.id, ...doc.data() })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'فشل تحديث الطلب' })
  }
})
