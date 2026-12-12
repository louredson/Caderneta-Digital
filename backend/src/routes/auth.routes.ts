import { Router } from 'express'
import { login, me } from '../controllers/auth.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { loginLimiter } from '../middlewares/rateLimit.js'

export const authRouter = Router()

authRouter.post('/login', loginLimiter, login)
authRouter.get('/me', authenticate, me)
