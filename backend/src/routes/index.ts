import { Router } from 'express'
import { authRouter } from './auth.routes.js'
import { utilizadoresRouter } from './utilizadores.routes.js'
import { turmasRouter } from './turmas.routes.js'
import { alunosRouter } from './alunos.routes.js'
import { ocorrenciasRouter } from './ocorrencias.routes.js'
import { medidasRouter } from './medidas.routes.js'
import { reunioesRouter } from './reunioes.routes.js'

// Um ficheiro de rotas e um controller por módulo (cada módulo = uma issue).
export const router = Router()

router.use('/auth', authRouter)
router.use('/utilizadores', utilizadoresRouter)
router.use('/turmas', turmasRouter)
router.use('/alunos', alunosRouter)
router.use('/ocorrencias', ocorrenciasRouter)
router.use('/medidas', medidasRouter)
router.use('/reunioes', reunioesRouter)
