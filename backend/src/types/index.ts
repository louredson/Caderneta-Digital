import type { RowDataPacket } from 'mysql2'
import type { JwtPayload } from '../config/jwt.js'

declare global {
  namespace Express {
    interface Request { user?: JwtPayload }
  }
}

export const PERFIS = ['administrador', 'coordenador', 'direcao'] as const
export type Perfil = (typeof PERFIS)[number]

export interface UserRecord extends RowDataPacket {
  id: number; nome: string; email: string; senha_hash: string
  perfil: Perfil; ativo: 0 | 1; criado_em: string; ultimo_acesso: string | null
}

/** Utilizador sem o hash da palavra-passe: é este que se envia ao cliente. */
export const toPublicUser = ({ senha_hash: _s, ...u }: UserRecord) => u
