import express from 'express'
import cors from 'cors'
import { reportRoutes } from './routes/report.js'
import { requestRoutes } from './routes/requests.js'
import { auditRoutes } from './routes/audit.js'

const app = express()
app.use(cors({ origin: true }))
app.use(express.json())

app.use('/api/report', reportRoutes)
app.use('/api/requests', requestRoutes)
app.use('/api/audit', auditRoutes)

app.get('/api/health', (_, res) => res.json({ ok: true }))

const PORT = process.env.PORT ?? 3001
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
