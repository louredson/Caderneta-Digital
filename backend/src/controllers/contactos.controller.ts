import type { Request, Response } from 'express'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../config/database.js'
import { ErroHttp } from '../utils/erros.js'
import { ehDataValida, ehInteiroPositivo, exigirTexto, exigirUm, hojeEmLuanda } from '../utils/validacao.js'

const MEIOS = ['Telefone', 'Presencial'] as const

async function verificarOcorrencia(id: string | string[]) {
  if (typeof id !== 'string' || !ehInteiroPositivo(id)) throw new ErroHttp(400, 'Identificador de ocorrência inválido.')
  const [rows] = await pool.query<RowDataPacket[]>('SELECT id FROM ocorrencia WHERE id=?', [Number(id)])
  if (!rows.length) throw new ErroHttp(404, 'Ocorrência não encontrada.')
}

export async function listarContactos(req: Request, res: Response) {
  await verificarOcorrencia(req.params.id)
  const [rows] = await pool.query(
    'SELECT id, data, meio, resumo FROM contacto_encarregado WHERE ocorrencia_id=? ORDER BY data DESC, id DESC',
    [Number(req.params.id)])
  res.json(rows)
}

export async function criarContacto(req: Request, res: Response) {
  const { data, meio, resumo } = req.body ?? {}
  if (!ehDataValida(data)) throw new ErroHttp(400, 'Indique uma data de contacto válida.')
  if (data > hojeEmLuanda()) throw new ErroHttp(400, 'A data do contacto não pode ser futura.')
  const meioValido = exigirUm(meio, MEIOS, 'Escolha telefone ou presencial.')
  const resumoValido = exigirTexto(resumo, 'Indique um resumo (até 2000 caracteres).', 2000)
  await verificarOcorrencia(req.params.id)
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO contacto_encarregado (ocorrencia_id, data, meio, resumo) VALUES (?,?,?,?)',
    [Number(req.params.id), data, meioValido, resumoValido])
  res.status(201).json({ id: result.insertId })
}