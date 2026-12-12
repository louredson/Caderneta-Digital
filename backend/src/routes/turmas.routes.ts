import { Router } from 'express'
import { authenticate } from '../middlewares/authenticate.js'
import { soAdmin } from '../middlewares/requireRole.js'
import { actualizarTurma, criarTurma, listarTurmas, opcoesTurma } from '../controllers/turmas.controller.js'

// Leitura: todos os perfis. Escrita: só o administrador (issue #4)
export const turmasRouter = Router()
turmasRouter.use(authenticate)

turmasRouter.get('/', listarTurmas)
turmasRouter.get('/opcoes', opcoesTurma)
turmasRouter.post('/', soAdmin, criarTurma)
turmasRouter.patch('/:id', soAdmin, actualizarTurma)
