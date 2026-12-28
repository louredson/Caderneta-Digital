import { Router } from 'express'
import { authenticate } from '../middlewares/authenticate.js'
import { podeEscrever } from '../middlewares/requireRole.js'
import { criarReuniao, listarReunioes, realizarReuniao } from '../controllers/reunioes.controller.js'

export const reunioesRouter = Router()
reunioesRouter.use(authenticate)
reunioesRouter.get('/', listarReunioes)
reunioesRouter.post('/', podeEscrever, criarReuniao)
reunioesRouter.patch('/:id/realizar', podeEscrever, realizarReuniao)
