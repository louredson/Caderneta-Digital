import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { pool } from '../config/database.js'
import { signToken } from '../config/jwt.js'
import { toPublicUser, type UserRecord } from '../types/index.js'

// Hash usado só para gastar o mesmo tempo quando o e-mail não existe: sem isto,
// a resposta seria mais rápida para e-mails inexistentes e dava para descobrir
// quais e-mails estão registados.
const HASH_FICTICIO = bcrypt.hashSync('palavra-passe-fictícia', 10)

// Não há registo público: as contas são criadas pelo administrador.
export async function login(req: Request, res: Response) {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ message: 'Indique o e-mail e a palavra-passe.' })
  }

  const [rows] = await pool.query<UserRecord[]>('SELECT * FROM utilizador WHERE email = ? LIMIT 1', [email.toLowerCase().trim()])
  const user = rows[0]

  const valida = await bcrypt.compare(password, user?.senha_hash ?? HASH_FICTICIO)
  // Mesma resposta para e-mail inexistente, palavra-passe errada ou conta suspensa.
  if (!user || !user.ativo || !valida) {
    return res.status(401).json({ message: 'E-mail ou palavra-passe incorrectos. Verifique os dados e tente novamente.' })
  }

  await pool.query('UPDATE utilizador SET ultimo_acesso = NOW() WHERE id = ?', [user.id])
  const token = signToken({ userId: user.id, email: user.email, role: user.perfil })
  return res.json({ token, user: toPublicUser(user) })
}

export async function me(req: Request, res: Response) {
  const [rows] = await pool.query<UserRecord[]>('SELECT * FROM utilizador WHERE id = ? LIMIT 1', [req.user!.userId])
  if (!rows[0]) return res.status(404).json({ message: 'Utilizador não encontrado.' })
  return res.json({ user: toPublicUser(rows[0]) })
}
