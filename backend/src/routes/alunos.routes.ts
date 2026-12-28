import { Router } from 'express'
import { authenticate } from '../middlewares/authenticate.js'
import { associarEncarregado, listarEncarregados } from '../controllers/encarregados.controller.js'
import { podeEscrever } from '../middlewares/requireRole.js'
import { actualizarAluno, criarAluno, listarAlunos, obterAluno } from '../controllers/alunos.controller.js'

// Leitura (incluindo o histórico do aluno, issue #10): todos os perfis.
// Escrita (issue #5): administrador e coordenador.
export const alunosRouter = Router()
alunosRouter.use(authenticate)

alunosRouter.get('/', listarAlunos)
alunosRouter.get('/encarregados', listarEncarregados)
alunosRouter.post('/:id/encarregados', podeEscrever, associarEncarregado)
alunosRouter.get('/:id', obterAluno)
alunosRouter.post('/', podeEscrever, criarAluno)
alunosRouter.patch('/:id', podeEscrever, actualizarAluno)
