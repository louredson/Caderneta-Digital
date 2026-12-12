import { jest } from '@jest/globals'

/**
 * Ferramentas partilhadas pelos testes. Substituem a base de dados por funções
 * simuladas, por isso os testes correm sem MySQL.
 *
 *  - mockQuery: o que devolve `pool.query(...)`
 *  - mockConn:  a ligação usada nas transacções (`pool.getConnection()`)
 */
type Consulta = (...args: unknown[]) => Promise<unknown>

export const mockQuery = jest.fn<Consulta>()
export const mockConn = {
  query: jest.fn<Consulta>(),
  beginTransaction: jest.fn<() => Promise<void>>(),
  commit: jest.fn<() => Promise<void>>(),
  rollback: jest.fn<() => Promise<void>>(),
  release: jest.fn<() => void>(),
}

jest.unstable_mockModule('../config/database.js', () => ({
  pool: { query: mockQuery, getConnection: jest.fn(async () => mockConn) },
  testDatabaseConnection: jest.fn(async () => true),
}))

export const { default: request } = await import('supertest')
export const { default: app } = await import('../app.js')
const { signToken } = await import('../config/jwt.js')

/** Token válido para o utilizador 1 (o perfil verdadeiro vem da base de dados). */
export const tokenDe = (perfil = 'administrador', userId = 1) =>
  signToken({ userId, email: 'x@escola.ao', role: perfil })

/** O middleware authenticate() consulta a base de dados: simula um utilizador activo com este perfil. */
export const comoPerfil = (perfil: string, ativo = 1) =>
  mockQuery.mockResolvedValueOnce([[{ id: 1, perfil, ativo }]])

export const auth = (perfil = 'administrador') => ({ Authorization: `Bearer ${tokenDe(perfil)}` })

export function limparMocks() {
  mockQuery.mockReset()
  mockConn.query.mockReset()
  mockConn.beginTransaction.mockReset().mockResolvedValue(undefined)
  mockConn.commit.mockReset().mockResolvedValue(undefined)
  mockConn.rollback.mockReset().mockResolvedValue(undefined)
  mockConn.release.mockReset()
}
