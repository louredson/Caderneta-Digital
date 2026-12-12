import type { Request, Response, NextFunction } from 'express'
import type { Perfil } from '../types/index.js'

/** Usar DEPOIS de authenticate(). */
export function requireRole(...perfis: Perfil[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'Inicie sessão para continuar.' })
    if (!perfis.includes(req.user.role as Perfil)) return res.status(403).json({ message: 'O seu perfil não tem permissão para esta acção.' })
    next()
  }
}

export const soAdmin = requireRole('administrador')
export const podeEscrever = requireRole('administrador', 'coordenador') // a direcção só consulta
