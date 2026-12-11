import { Router } from 'express'
import mongoose from 'mongoose'
import rateLimit from 'express-rate-limit'
import Message from '../models/Message.js'
import ToolStat from '../models/ToolStat.js'

const TOOLS = ['compress', 'convert', 'edit', 'pdf', 'excel', 'video', 'passport', 'bgremove', 'qr', 'invoice', 'idcard', 'certificate', 'biodata', 'invitation']

const router = Router()
const limiter = (limit) => rateLimit({ windowMs: 15 * 60 * 1000, limit, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests. Please try again later.' } })

router.get('/health', (_req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }))

router.use((_req, res, next) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: 'Database is not available right now.' })
  next()
})

router.post('/contact', limiter(10), async (req, res) => {
  // Pick known fields only, and accept strings only.
  const data = {}
  for (const key of ['name', 'email', 'subject', 'message']) {
    if (typeof req.body?.[key] === 'string') data[key] = req.body[key]
  }
  try {
    await Message.create(data)
    res.status(201).json({ ok: true })
  } catch (err) {
    if (err.name !== 'ValidationError') throw err
    res.status(400).json({ error: Object.values(err.errors)[0].message })
  }
})

router.post('/stats/:tool', limiter(200), async (req, res) => {
  if (!TOOLS.includes(req.params.tool)) return res.status(404).json({ error: 'Unknown tool' })
  await ToolStat.updateOne({ tool: req.params.tool }, { $inc: { count: 1 } }, { upsert: true })
  res.status(204).end()
})

router.get('/stats', async (_req, res) => {
  const rows = await ToolStat.find().lean()
  res.json({ total: rows.reduce((sum, row) => sum + row.count, 0) })
})

export default router
