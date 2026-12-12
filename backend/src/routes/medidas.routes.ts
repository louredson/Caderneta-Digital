import { Router } from 'express'
import { authenticate } from '../middlewares/authenticate.js'
import { podeEscrever } from '../middlewares/requireRole.js'
import { actualizarMedida, criarMedida, listarMedidas } from '../controllers/medidas.controller.js'

// Issue #9. Leitura: todos os perfis. Escrita: administrador e coordenador.
export const medidasRouter = Router()
medidasRouter.use(authenticate)

medidasRouter.get('/', listarMedidas)
medidasRouter.post('/', podeEscrever, criarMedida)
medidasRouter.patch('/:id', podeEscrever, actualizarMedida)
