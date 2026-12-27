import type { Request, Response } from 'express'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../config/database.js'
import { ErroHttp } from '../utils/erros.js'
import { ESTADOS_MEDIDA, ehDataValida, ehInteiroPositivo, exigirTexto, exigirUm } from '../utils/validacao.js'

export async function listarMedidas(req: Request, res: Response) {
  const estado = req.query.estado
  if (estado) exigirUm(estado, ESTADOS_MEDIDA, 'Estado inválido. Use Pendente, Cumprida ou Incumprida.')
  const [rows] = await pool.query(
    `SELECT m.id, m.ocorrencia_id, a.nome AS aluno, m.descricao, m.prazo, m.estado
       FROM medida m JOIN aluno a ON a.id=m.aluno_id ${estado ? 'WHERE m.estado=?' : ''} ORDER BY m.prazo`,
    estado ? [estado] : [])
  res.json(rows)
}

export async function criarMedida(req: Request, res: Response) {
  const { ocorrenciaId, alunoId, descricao, prazo } = req.body ?? {}
  if (!ehInteiroPositivo(ocorrenciaId) || !ehInteiroPositivo(alunoId)) throw new ErroHttp(400, 'Indique a ocorrência e o aluno.')
  const descricaoLimpa = exigirTexto(descricao, 'Indique a medida (até 255 caracteres).', 255)
  if (prazo !== undefined && prazo !== null && prazo !== '' && !ehDataValida(prazo)) throw new ErroHttp(400, 'Prazo inválido. Use AAAA-MM-DD.')

  // A medida aplica-se a um aluno que faz parte da ocorrência
  const [lig] = await pool.query<RowDataPacket[]>(
    'SELECT o.data FROM ocorrencia o JOIN ocorrencia_aluno oa ON oa.ocorrencia_id=o.id WHERE oa.ocorrencia_id=? AND oa.aluno_id=?', [Number(ocorrenciaId), Number(alunoId)])
  if (!lig[0]) throw new ErroHttp(400, 'Este aluno não está associado a esta ocorrência.')
  if (prazo && prazo < lig[0].data) throw new ErroHttp(400, 'O prazo não pode ser anterior à data da ocorrência.')

  const [r] = await pool.query<ResultSetHeader>(
    'INSERT INTO medida (ocorrencia_id, aluno_id, descricao, prazo, decidida_por) VALUES (?,?,?,?,?)',
    [Number(ocorrenciaId), Number(alunoId), descricaoLimpa, prazo || null, req.user!.userId])
  res.status(201).json({ id: r.insertId })
}

export async function actualizarMedida(req: Request, res: Response) {
  const estado = exigirUm(req.body?.estado, ESTADOS_MEDIDA, 'Estado inválido. Use Pendente, Cumprida ou Incumprida.')
  const [r] = await pool.query<ResultSetHeader>('UPDATE medida SET estado=? WHERE id=?', [estado, Number(req.params.id)])
  if (!r.affectedRows) throw new ErroHttp(404, 'Medida não encontrada.')
  res.json({ ok: true })
}
