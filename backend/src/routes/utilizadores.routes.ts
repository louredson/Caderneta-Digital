import { Router } from 'express'
import { authenticate } from '../middlewares/authenticate.js'
import { soAdmin } from '../middlewares/requireRole.js'
import { actualizar, criar, listar } from '../controllers/utilizadores.controller.js'

// Só o administrador gere utilizadores (issue #18)
export const utilizadoresRouter = Router()
utilizadoresRouter.use(authenticate, soAdmin)

utilizadoresRouter.get('/', listar)
utilizadoresRouter.post('/', criar)
utilizadoresRouter.patch('/:id', actualizar)
