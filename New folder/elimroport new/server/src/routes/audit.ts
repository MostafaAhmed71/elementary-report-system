import { Router } from 'express'
import { db } from '../firebase.js'

export const auditRoutes = Router()

/** POST /api/audit — تسجيل حدث تدقيق */
auditRoutes.post('/', async (req, res) => {
  try {
    const { requestId, userId, action, details } = req.body
    const data = {
      requestId,
      userId,
      action,
      details: details ?? null,
      createdAt: new Date().toISOString(),
    }
    const ref = await db.collection('auditLog').add(data)
    res.status(201).json({ id: ref.id, ...data })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'فشل تسجيل التدقيق' })
  }
})

/** GET /api/audit?requestId=xxx — سجل طلب */
auditRoutes.get('/', async (req, res) => {
  try {
    const { requestId } = req.query
    if (typeof requestId !== 'string') {
      return res.status(400).json({ error: 'requestId مطلوب' })
    }
    const snap = await db
      .collection('auditLog')
      .where('requestId', '==', requestId)
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get()
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    res.json(list)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'فشل جلب السجل' })
  }
})
