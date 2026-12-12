import { mockQuery, request, app, auth, comoPerfil, limparMocks } from './helpers.js'
const bcrypt = (await import('bcryptjs')).default

const utilizador = async (extra: Record<string, unknown> = {}) => ({
  id: 2, nome: 'Celina', email: 'c@escola.ao', perfil: 'coordenador', ativo: 1,
  senha_hash: await bcrypt.hash('Caderneta2026!', 4), ...extra,
})

beforeEach(limparMocks)

describe('POST /api/auth/login', () => {
  it('rejeita pedido sem campos', async () => {
    const r = await request(app).post('/api/auth/login').send({})
    expect(r.status).toBe(400)
  })

  it('rejeita e-mail ou palavra-passe que não sejam texto', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: { $ne: '' }, password: 123 })
    expect(r.status).toBe(400)
    expect(mockQuery).not.toHaveBeenCalled()
  })

  it('responde igual para e-mail inexistente e para palavra-passe errada (não revela contas)', async () => {
    mockQuery.mockResolvedValueOnce([[]])
    const a = await request(app).post('/api/auth/login').send({ email: 'nao@escola.ao', password: 'qualquer' })
    mockQuery.mockResolvedValueOnce([[await utilizador()]])
    const b = await request(app).post('/api/auth/login').send({ email: 'c@escola.ao', password: 'errada' })
    expect(a.status).toBe(401)
    expect(b.status).toBe(401)
    expect(a.body.message).toBe(b.body.message)
  })

  it('rejeita contas suspensas com a mesma resposta', async () => {
    mockQuery.mockResolvedValueOnce([[await utilizador({ ativo: 0 })]])
    const r = await request(app).post('/api/auth/login').send({ email: 'c@escola.ao', password: 'Caderneta2026!' })
    expect(r.status).toBe(401)
  })

  it('devolve token e nunca o hash da palavra-passe; procura o e-mail em minúsculas', async () => {
    mockQuery.mockResolvedValueOnce([[await utilizador()]]).mockResolvedValueOnce([{}])
    const r = await request(app).post('/api/auth/login').send({ email: '  C@Escola.AO ', password: 'Caderneta2026!' })
    expect(r.status).toBe(200)
    expect(r.body.token).toEqual(expect.any(String))
    expect(r.body.user.perfil).toBe('coordenador')
    expect(r.body.user.senha_hash).toBeUndefined()
    expect(mockQuery.mock.calls[0][1]).toEqual(['c@escola.ao'])
  })

  it('bloqueia com 429 depois de demasiadas tentativas e não se deixa enganar por X-Forwarded-For', async () => {
    mockQuery.mockResolvedValue([[]])
    let ultima = 0
    for (let i = 0; i < 15; i++) {
      const r = await request(app).post('/api/auth/login')
        .set('X-Forwarded-For', `10.0.0.${i}`) // um atacante tentaria mudar o IP a cada pedido
        .send({ email: 'a@escola.ao', password: 'x' })
      ultima = r.status
      if (r.status === 429) {
        expect(r.headers['retry-after']).toBeDefined()
        break
      }
    }
    expect(ultima).toBe(429)
  })
})

describe('GET /api/auth/me', () => {
  it('devolve 401 sem token', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401)
  })

  it('devolve o utilizador com token válido, sem o hash', async () => {
    comoPerfil('coordenador')
    mockQuery.mockResolvedValueOnce([[await utilizador()]])
    const r = await request(app).get('/api/auth/me').set(auth('coordenador'))
    expect(r.status).toBe(200)
    expect(r.body.user.email).toBe('c@escola.ao')
    expect(r.body.user.senha_hash).toBeUndefined()
  })
})
