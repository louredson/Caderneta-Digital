import { createContext, useContext } from 'react'
import type { Klass } from './tipos'

export interface SessionUser { id: number; nome: string; email: string; perfil: 'administrador' | 'coordenador' | 'direcao' }
export const PERFIL_LABEL = { administrador: 'Administrador', coordenador: 'Coordenador', direcao: 'Direcção' } as const

interface Session { user: SessionUser | null; role: string; canWrite: boolean; isAdmin: boolean; logout: () => void }
export const SessionContext = createContext<Session>({ user: null, role: '', canWrite: false, isAdmin: false, logout: () => {} })
export const useSession = () => useContext(SessionContext)

// Dados partilhados pelo Shell: as turmas vindas da API e a função que as recarrega depois de gravar.
export const DataContext = createContext<{ reload: () => Promise<void>; classes: Klass[] }>({ reload: async () => {}, classes: [] })
export const useData = () => useContext(DataContext)
