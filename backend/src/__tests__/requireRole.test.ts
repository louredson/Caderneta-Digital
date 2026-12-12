import { jest } from '@jest/globals'
import type { Request, Response } from 'express'

const { requireRole } = await import('../middlewares/requireRole.js')

const resposta = () => {
  const res = { status: jest.fn(), json: jest.fn() }
  res.status.mockReturnValue(res)
  return res
}
const pedido = (role?: string) => ({ user: role ? { userId: 1, email: 'a@b.ao', role } : undefined }) as unknown as Request

describe('requireRole', () => {
  it('devolve 401 sem utilizador autenticado', () => {
    const res = resposta(); const next = jest.fn()
    requireRole('administrador')(pedido(), res as unknown as Response, next)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })

  it('devolve 403 para um perfil não permitido', () => {
    const res = resposta(); const next = jest.fn()
    requireRole('administrador')(pedido('coordenador'), res as unknown as Response, next)
    expect(res.status).toHaveBeenCalledWith(403)
    expect(next).not.toHaveBeenCalled()
  })

  it('deixa passar um dos perfis permitidos', () => {
    const res = resposta(); const next = jest.fn()
    requireRole('administrador', 'coordenador')(pedido('coordenador'), res as unknown as Response, next)
    expect(next).toHaveBeenCalled()
  })
})
