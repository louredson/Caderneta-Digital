import { mockQuery, request, app, auth, comoPerfil, limparMocks } from './helpers.js'

beforeEach(limparMocks)

describe('Tratamento de erros', () => {
  it('responde 400 (e não 500) a JSON mal formado', async () => {
    const r = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"email": ')
    expect(r.status).toBe(400)
    expect(r.body.message).toMatch(/pedido/i)
  })

  it('responde 413 a um corpo demasiado grande', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: 'x'.repeat(1_200_000) })
    expect(r.status).toBe(413)
  })

  it('responde 404 a uma rota que não existe', async () => {
    const r = await request(app).get('/api/nao-existe')
    expect(r.status).toBe(404)
  })

  it('responde 500 com mensagem genérica quando a base de dados falha', async () => {
    const original = console.error
    console.error = () => {}
    comoPerfil('coordenador')
    mockQuery.mockRejectedValueOnce(new Error('ECONNREFUSED 127.0.0.1:3306'))
    const r = await request(app).get('/api/alunos').set(auth('coordenador'))
    console.error = original
    expect(r.status).toBe(500)
    expect(JSON.stringify(r.body)).not.toMatch(/ECONNREFUSED|3306/)
  })

  it('não revela a tecnologia do servidor (cabeçalho X-Powered-By)', async () => {
    const r = await request(app).get('/health')
    expect(r.headers['x-powered-by']).toBeUndefined()
  })
})
