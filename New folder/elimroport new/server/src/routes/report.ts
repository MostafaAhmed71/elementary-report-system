import { Router } from 'express'

export const reportRoutes = Router()

/** GET /api/report/layout — وصف تنسيق التقرير (الصورة تُولَّد من الواجهة) */
reportRoutes.get('/layout', (_, res) => {
  res.json({
    title: 'تقرير الطالب',
    footer: 'يعتمد — مدير المدرسة',
  })
})
