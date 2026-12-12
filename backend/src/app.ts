import express from 'express'
import cors from 'cors'
import { router } from './routes/index.js'
import { notFound } from './middlewares/notFound.js'
import { errorHandler } from './middlewares/errorHandler.js'
import { env } from './config/env.js'

const app = express()

app.disable('x-powered-by')
app.use(cors({ origin: env.isDev ? true : env.corsOrigin, allowedHeaders: ['Content-Type', 'Authorization'] }))
app.use(express.json({ limit: '1mb' }))

app.get('/health', (_req, res) => res.json({ ok: true, service: 'caderneta-digital-backend' }))
app.use('/api', router)
app.use(notFound)
app.use(errorHandler)

export default app
