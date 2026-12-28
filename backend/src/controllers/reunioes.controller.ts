import type { Request, Response } from 'express'
import type { ResultSetHeader } from 'mysql2'
import { pool } from '../config/database.js'
import { ErroHttp } from '../utils/erros.js'
import { ehDataValida, ehInteiroPositivo } from '../utils/validacao.js'

export async function listarReunioes(_req: Request, res: Response) {
  const [rows] = await pool.query('SELECT id, data, hora, participantes, realizada FROM reuniao ORDER BY data, hora, id')
  res.json(rows)
}

export async function criarReuniao(req: Request, res: Response) {
  const { data, hora, participantes } = req.body ?? {}
  if (!ehDataValida(data)) throw new ErroHttp(400, 'Indique uma data válida.')
  if (typeof hora !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) throw new ErroHttp(400, 'Indique uma hora válida.')
  if (typeof participantes !== 'string' || !participantes.trim() || participantes.trim().length > 1000) {
    throw new ErroHttp(400, 'Indique os participantes (até 1000 caracteres).')
  }
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO reuniao (data, hora, participantes) VALUES (?, ?, ?)', [data, hora, participantes.trim()])
  res.status(201).json({ id: result.insertId })
}

export async function realizarReuniao(req: Request, res: Response) {
  if (!ehInteiroPositivo(req.params.id)) throw new ErroHttp(400, 'Identificador inválido.')
  const [result] = await pool.query<ResultSetHeader>('UPDATE reuniao SET realizada=TRUE WHERE id=?', [Number(req.params.id)])
  if (!result.affectedRows) throw new ErroHttp(404, 'Reunião não encontrada.')
  res.json({ ok: true })
}
