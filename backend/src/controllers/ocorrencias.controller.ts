import type { Request, Response } from 'express'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../config/database.js'
import { comTransaccao } from '../utils/transaccao.js'
import { ErroHttp } from '../utils/erros.js'
import {
  ESTADOS_OCORRENCIA, GRAVIDADES, ehDataValida, ehInteiroPositivo, exigirTexto, exigirUm, hojeEmLuanda, texto,
} from '../utils/validacao.js'

export async function listarOcorrencias(req: Request, res: Response) {
  const { turma, estado, gravidade, desde, ate } = req.query
  const where: string[] = ['1=1']
  const args: unknown[] = []
  if (estado) { exigirUm(estado, ESTADOS_OCORRENCIA, 'Estado inválido.'); where.push('o.estado=?'); args.push(estado) }
  if (gravidade) { exigirUm(gravidade, GRAVIDADES, 'Gravidade inválida.'); where.push('o.gravidade=?'); args.push(gravidade) }
  if (desde) { if (!ehDataValida(desde)) throw new ErroHttp(400, 'Data inicial inválida. Use AAAA-MM-DD.'); where.push('o.data>=?'); args.push(desde) }
  if (ate) { if (!ehDataValida(ate)) throw new ErroHttp(400, 'Data final inválida. Use AAAA-MM-DD.'); where.push('o.data<=?'); args.push(ate) }
  if (turma) { where.push('EXISTS (SELECT 1 FROM ocorrencia_aluno oa JOIN aluno a ON a.id=oa.aluno_id WHERE oa.ocorrencia_id=o.id AND a.turma_id=?)'); args.push(Number(turma)) }
  const [rows] = await pool.query(
    `SELECT o.id, o.data, o.local, o.tipo, o.gravidade, o.estado, o.descricao, o.intervenientes, o.testemunhas,
            (SELECT GROUP_CONCAT(a.nome SEPARATOR ', ') FROM ocorrencia_aluno oa JOIN aluno a ON a.id=oa.aluno_id WHERE oa.ocorrencia_id=o.id) AS alunos,
            (SELECT CONCAT('[', GROUP_CONCAT(JSON_OBJECT('id', a.id, 'numero', a.numero_processo, 'nome', a.nome, 'turma', t.nome)), ']')
               FROM ocorrencia_aluno oa JOIN aluno a ON a.id=oa.aluno_id JOIN turma t ON t.id=a.turma_id WHERE oa.ocorrencia_id=o.id) AS alunos_json
       FROM ocorrencia o WHERE ${where.join(' AND ')} ORDER BY o.data DESC, o.id DESC`, args) // `where` só junta condições fixas
  res.json(rows)
}

export async function obterOcorrencia(req: Request, res: Response) {
  const id = Number(req.params.id)
  const [o] = await pool.query<RowDataPacket[]>('SELECT * FROM ocorrencia WHERE id=?', [id])
  if (!o[0]) throw new ErroHttp(404, 'Ocorrência não encontrada.')
  const [alunos] = await pool.query('SELECT a.id, a.nome, t.nome AS turma FROM ocorrencia_aluno oa JOIN aluno a ON a.id=oa.aluno_id JOIN turma t ON t.id=a.turma_id WHERE oa.ocorrencia_id=?', [id])
  const [medidas] = await pool.query('SELECT m.id, m.descricao, m.prazo, m.estado, a.nome AS aluno FROM medida m JOIN aluno a ON a.id=m.aluno_id WHERE m.ocorrencia_id=?', [id])
  res.json({ ...o[0], alunos, medidas })
}

export async function criarOcorrencia(req: Request, res: Response) {
  const { data, local, tipo, gravidade, descricao, intervenientes, testemunhas, alunos } = req.body ?? {}

  if (!ehDataValida(data)) throw new ErroHttp(400, 'Indique uma data válida no formato AAAA-MM-DD.')
  if (data > hojeEmLuanda()) throw new ErroHttp(400, 'A data da ocorrência não pode ser futura. Escolha hoje ou uma data anterior.')
  const localLimpo = exigirTexto(local, 'Indique o local (até 100 caracteres).', 100)
  const tipoLimpo = exigirTexto(tipo, 'Indique o tipo de ocorrência (até 100 caracteres).', 100)
  const descricaoLimpa = exigirTexto(descricao, 'Indique a descrição da ocorrência.', 20000)
  exigirUm(gravidade, GRAVIDADES, 'Gravidade inválida. Use Leve, Grave ou Muito grave.')

  if (!Array.isArray(alunos) || !alunos.length) throw new ErroHttp(400, 'Seleccione pelo menos um aluno envolvido.')
  if (!alunos.every(ehInteiroPositivo)) throw new ErroHttp(400, 'Lista de alunos inválida.')
  const ids = [...new Set(alunos.map(Number))]

  // Todos os alunos têm de existir e estar activos
  const [encontrados] = await pool.query<RowDataPacket[]>('SELECT id FROM aluno WHERE ativo=1 AND id IN (?)', [ids])
  if (encontrados.length !== ids.length) throw new ErroHttp(400, 'Um dos alunos escolhidos não existe ou está desactivado.')

  const id = await comTransaccao(async (conn) => {
    // A ocorrência e as ligações aos alunos gravam-se juntas ou não se grava nada
    const [r] = await conn.query<ResultSetHeader>(
      'INSERT INTO ocorrencia (data, local, tipo, gravidade, descricao, intervenientes, testemunhas, registado_por) VALUES (?,?,?,?,?,?,?,?)',
      [data, localLimpo, tipoLimpo, gravidade, descricaoLimpa, texto(intervenientes) || null, texto(testemunhas) || null, req.user!.userId])
    await conn.query('INSERT INTO ocorrencia_aluno (ocorrencia_id, aluno_id) VALUES ?', [ids.map((a) => [r.insertId, a])])
    return r.insertId
  })
  res.status(201).json({ id })
}

export async function mudarEstado(req: Request, res: Response) {
  const estado = exigirUm(req.body?.estado, ESTADOS_OCORRENCIA, 'Estado inválido. Use Nova, Em curso ou Resolvida.')
  const [r] = await pool.query<ResultSetHeader>('UPDATE ocorrencia SET estado=? WHERE id=?', [estado, Number(req.params.id)])
  if (!r.affectedRows) throw new ErroHttp(404, 'Ocorrência não encontrada.')
  res.json({ ok: true })
}
