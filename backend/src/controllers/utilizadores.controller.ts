import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../config/database.js'
import { ErroHttp, eDuplicado } from '../utils/erros.js'
import { ehEmail, ehInteiroPositivo, exigirTexto, exigirUm, texto } from '../utils/validacao.js'
import { PERFIS } from '../types/index.js'

const MSG_PASSE = 'A palavra-passe deve ter pelo menos 8 caracteres.'

export async function listar(_req: Request, res: Response) {
  const [rows] = await pool.query('SELECT id, nome, email, perfil, ativo, ultimo_acesso FROM utilizador ORDER BY nome')
  res.json(rows)
}

export async function criar(req: Request, res: Response) {
  const { nome, email, perfil, password } = req.body ?? {}
  const nomeLimpo = exigirTexto(nome, 'Indique o nome (até 100 caracteres).', 100)
  if (!ehEmail(email)) throw new ErroHttp(400, 'Indique um e-mail válido, por exemplo nome@escola.ao.')
  exigirUm(perfil, PERFIS, 'Perfil inválido. Use administrador, coordenador ou direcao.')
  if (typeof password !== 'string' || password.length < 8) throw new ErroHttp(400, MSG_PASSE)

  const emailLimpo = texto(email).toLowerCase()
  const hash = await bcrypt.hash(password, 10)
  try {
    const [r] = await pool.query<ResultSetHeader>('INSERT INTO utilizador (nome, email, senha_hash, perfil) VALUES (?,?,?,?)', [nomeLimpo, emailLimpo, hash, perfil])
    res.status(201).json({ id: r.insertId, nome: nomeLimpo, email: emailLimpo, perfil, ativo: 1 })
  } catch (e) {
    if (eDuplicado(e)) throw new ErroHttp(409, 'Já existe um utilizador com este e-mail.')
    throw e
  }
}

export async function actualizar(req: Request, res: Response) {
  const id = Number(req.params.id)
  const { nome, perfil, ativo, password } = req.body ?? {}
  if (!ehInteiroPositivo(id)) throw new ErroHttp(404, 'Utilizador não encontrado.')

  const [ex] = await pool.query<RowDataPacket[]>('SELECT id FROM utilizador WHERE id = ?', [id])
  if (!ex[0]) throw new ErroHttp(404, 'Utilizador não encontrado.')

  // Evita que o administrador fique sem acesso por engano.
  // (`ativo` pode chegar como false ou como 0: ambos significam suspender.)
  const aSuspender = ativo !== undefined && !ativo
  if (id === req.user!.userId && (aSuspender || (perfil !== undefined && perfil !== 'administrador'))) {
    throw new ErroHttp(400, 'Não pode suspender a sua conta nem retirar-lhe o perfil de administrador.')
  }

  const sets: string[] = []
  const args: unknown[] = []
  if (nome !== undefined) { sets.push('nome=?'); args.push(exigirTexto(nome, 'Indique o nome (até 100 caracteres).', 100)) }
  if (perfil !== undefined) { exigirUm(perfil, PERFIS, 'Perfil inválido.'); sets.push('perfil=?'); args.push(perfil) }
  if (ativo !== undefined) { sets.push('ativo=?'); args.push(ativo ? 1 : 0) }
  if (password !== undefined) {
    if (typeof password !== 'string' || password.length < 8) throw new ErroHttp(400, MSG_PASSE)
    sets.push('senha_hash=?'); args.push(await bcrypt.hash(password, 10))
  }
  if (!sets.length) throw new ErroHttp(400, 'Não há nada para actualizar.')

  // Os nomes das colunas vêm da lista fixa acima, nunca do pedido
  await pool.query(`UPDATE utilizador SET ${sets.join(', ')} WHERE id = ?`, [...args, id])
  res.json({ ok: true })
}
