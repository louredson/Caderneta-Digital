import type { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../config/jwt.js'
import { pool } from '../config/database.js'
import type { UserRecord } from '../types/index.js'

/** Lê "Authorization: Bearer <token>", valida e confirma que a conta continua activa. */
export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ message: 'Inicie sessão para continuar.' })
  try {
    const payload = verifyToken(header.slice(7))
    const [rows] = await pool.query<UserRecord[]>('SELECT id, perfil, ativo FROM utilizador WHERE id = ? LIMIT 1', [payload.userId])
    const user = rows[0]
    if (!user) return res.status(401).json({ message: 'Conta inexistente.' })
    if (!user.ativo) return res.status(403).json({ message: 'Conta suspensa. Contacte o administrador.' })
    // O perfil vem da base de dados, não do token: uma mudança de perfil aplica-se logo.
    req.user = { ...payload, role: user.perfil }
    next()
  } catch {
    return res.status(401).json({ message: 'Sessão inválida ou expirada. Inicie sessão novamente.' })
  }
}
