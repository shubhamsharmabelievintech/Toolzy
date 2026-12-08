import express from 'express'
import helmet from 'helmet'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import api from './routes/api.js'

const dist = fileURLToPath(new URL('../client/dist', import.meta.url))

export function createApp() {
  const app = express()

  // Render sits behind a proxy. Without this, every visitor shares one rate limit.
  if (process.env.RENDER) app.set('trust proxy', 1)

  // The tools need WebAssembly, web workers and blob: URLs.
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          scriptSrc: ["'self'", "'wasm-unsafe-eval'", 'blob:'],
          workerSrc: ["'self'", 'blob:'],
          connectSrc: ["'self'", 'blob:', 'data:'],
          imgSrc: ["'self'", 'blob:', 'data:'],
          mediaSrc: ["'self'", 'blob:'],
          upgradeInsecureRequests: null,
        },
      },
    }),
  )
  app.use(express.json({ limit: '20kb' }))
  app.use('/api', api)
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }))

  // In production the same server also serves the built React app.
  if (existsSync(dist)) app.use(express.static(dist))

  app.use((err, _req, res, _next) => {
    const status = err.status || 500
    if (status === 500) console.error(err)
    res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request' })
  })

  return app
}
