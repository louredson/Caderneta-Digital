import { listarContactos, criarContacto } from '../controllers/contactos.controller.js'
import { Router } from 'express'
import { authenticate } from '../middlewares/authenticate.js'
import { podeEscrever } from '../middlewares/requireRole.js'
import { criarOcorrencia, listarOcorrencias, mudarEstado, obterOcorrencia } from '../controllers/ocorrencias.controller.js'

// Issues #6, #7 e #8. Leitura: todos os perfis. Escrita: administrador e coordenador.
export const ocorrenciasRouter = Router()
ocorrenciasRouter.use(authenticate)

ocorrenciasRouter.get('/', listarOcorrencias)
ocorrenciasRouter.get('/:id/contactos', listarContactos)
ocorrenciasRouter.post('/:id/contactos', podeEscrever, criarContacto)
ocorrenciasRouter.get('/:id', obterOcorrencia)
ocorrenciasRouter.post('/', podeEscrever, criarOcorrencia)
ocorrenciasRouter.patch('/:id/estado', podeEscrever, mudarEstado)
