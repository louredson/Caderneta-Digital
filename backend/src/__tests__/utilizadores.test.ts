import { mockQuery, request, app, auth, comoPerfil, limparMocks } from './helpers.js'

beforeEach(limparMocks)
const admin = () => comoPerfil('administrador')
const valido = { nome: 'Novo Utilizador', email: 'novo@escola.ao', perfil: 'coordenador', password: 'Palavra123' }

describe('POST /api/utilizadores', () => {
  it.each([
    ['sem nome', { ...valido, nome: ' ' }],
    ['e-mail inválido', { ...valido, email: 'sem-arroba' }],
    ['perfil inválido', { ...valido, perfil: 'super' }],
    ['palavra-passe curta', { ...valido, password: '1234567' }],
  ])('rejeita %s com 400', async (_d, corpo) => {
    admin()
    const r = await request(app).post('/api/utilizadores').set(auth()).send(corpo)
    expect(r.status).toBe(400)
  })

  it('cria o utilizador (201) e grava o e-mail em minúsculas, com hash', async () => {
    admin()
    mockQuery.mockResolvedValueOnce([{ insertId: 5 }])
    const r = await request(app).post('/api/utilizadores').set(auth()).send({ ...valido, email: 'Novo@Escola.AO' })
    expect(r.status).toBe(201)
    expect(r.body.email).toBe('novo@escola.ao')
    const args = mockQuery.mock.calls[1][1] as string[]
    expect(args[1]).toBe('novo@escola.ao')
    expect(args[2]).not.toBe('Palavra123') // guardou o hash, não a palavra-passe
  })

  it('devolve 409 se o e-mail já existe', async () => {
    admin()
    mockQuery.mockRejectedValueOnce({ code: 'ER_DUP_ENTRY' })
    const r = await request(app).post('/api/utilizadores').set(auth()).send(valido)
    expect(r.status).toBe(409)
  })
})

describe('PATCH /api/utilizadores/:id', () => {
  it('devolve 404 se o utilizador não existe', async () => {
    admin()
    mockQuery.mockResolvedValueOnce([[]])
    const r = await request(app).patch('/api/utilizadores/99').set(auth()).send({ nome: 'X Y' })
    expect(r.status).toBe(404)
  })

  it.each([
    ['suspender-se com ativo: false', { ativo: false }],
    ['suspender-se com ativo: 0', { ativo: 0 }],
    ['retirar a si próprio o perfil de administrador', { perfil: 'coordenador' }],
  ])('o administrador não pode %s', async (_d, corpo) => {
    admin()
    mockQuery.mockResolvedValueOnce([[{ id: 1 }]])
    const r = await request(app).patch('/api/utilizadores/1').set(auth()).send(corpo)
    expect(r.status).toBe(400)
  })

  it('rejeita pedido sem nada para actualizar', async () => {
    admin()
    mockQuery.mockResolvedValueOnce([[{ id: 2 }]])
    const r = await request(app).patch('/api/utilizadores/2').set(auth()).send({})
    expect(r.status).toBe(400)
  })

  it('suspende outro utilizador', async () => {
    admin()
    mockQuery.mockResolvedValueOnce([[{ id: 2 }]]).mockResolvedValueOnce([{}])
    const r = await request(app).patch('/api/utilizadores/2').set(auth()).send({ ativo: false })
    expect(r.status).toBe(200)
  })

  it('repõe a palavra-passe com hash e rejeita palavras-passe curtas', async () => {
    admin()
    mockQuery.mockResolvedValueOnce([[{ id: 2 }]])
    expect((await request(app).patch('/api/utilizadores/2').set(auth()).send({ password: 'curta' })).status).toBe(400)

    admin()
    mockQuery.mockResolvedValueOnce([[{ id: 2 }]]).mockResolvedValueOnce([{}])
    const r = await request(app).patch('/api/utilizadores/2').set(auth()).send({ password: 'NovaPalavra1' })
    expect(r.status).toBe(200)
    const args = mockQuery.mock.calls.at(-1)![1] as string[]
    expect(args[0]).not.toBe('NovaPalavra1')
  })
})
