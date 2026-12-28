import type { Request, Response } from 'express'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../config/database.js'
import { comTransaccao } from '../utils/transaccao.js'
import { eDuplicado, ErroHttp } from '../utils/erros.js'
import { ehInteiroPositivo, exigirTexto } from '../utils/validacao.js'

export async function listarEncarregados(_req: Request, res: Response) {
  const [rows] = await pool.query('SELECT id, nome, telefone FROM encarregado ORDER BY nome, id')
  res.json(rows)
}

export async function associarEncarregado(req: Request, res: Response) {
  const alunoId = Number(req.params.id)
  if (!ehInteiroPositivo(alunoId)) throw new ErroHttp(400, 'Aluno inválido.')
  const { encarregadoId, nome, telefone, parentesco } = req.body ?? {}
  const relacao = exigirTexto(parentesco, 'Indique o parentesco (até 30 caracteres).', 30)
  const existente = encarregadoId !== undefined && encarregadoId !== null
  if (existente && !ehInteiroPositivo(encarregadoId)) throw new ErroHttp(400, 'Encarregado inválido.')
  const nomeLimpo = existente ? '' : exigirTexto(nome, 'Indique o nome (até 120 caracteres).', 120)
  const telefoneLimpo = existente ? '' : exigirTexto(telefone, 'Indique o telefone (até 25 caracteres).', 25)

  try {
    const id = await comTransaccao(async conn => {
      const [alunos] = await conn.query<RowDataPacket[]>('SELECT id FROM aluno WHERE id=? AND ativo=1', [alunoId])
      if (!alunos[0]) throw new ErroHttp(404, 'Aluno activo não encontrado.')
      let encId: number
      if (existente) {
        const [rows] = await conn.query<RowDataPacket[]>('SELECT id FROM encarregado WHERE id=?', [Number(encarregadoId)])
        if (!rows[0]) throw new ErroHttp(404, 'Encarregado não encontrado.')
        encId = Number(encarregadoId)
      } else {
        const [row] = await conn.query<ResultSetHeader>('INSERT INTO encarregado (nome, telefone) VALUES (?,?)', [nomeLimpo, telefoneLimpo])
        encId = row.insertId
      }
      await conn.query('INSERT INTO aluno_encarregado (aluno_id, encarregado_id, parentesco) VALUES (?,?,?)', [alunoId, encId, relacao])
      return encId
    })
    res.status(201).json({ id })
  } catch (e) {
    if (eDuplicado(e)) throw new ErroHttp(409, 'Este encarregado já está associado ao aluno.')
    throw e
  }
}
