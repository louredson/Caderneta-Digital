import { mockQuery, mockConn, request, app, auth, comoPerfil, limparMocks } from './helpers.js'

beforeEach(limparMocks)
const coord = () => comoPerfil('coordenador')
const valido = { nome: 'Aluno Exemplo', turmaId: 1, encarregado: { nome: 'Encarregado Exemplo', telefone: '900000000' } }

describe('POST /api/alunos', () => {
  it.each([
    ['nome curto', { ...valido, nome: 'Jo' }],
    ['nome demasiado longo', { ...valido, nome: 'x'.repeat(121) }],
    ['sem turma', { ...valido, turmaId: undefined }],
    ['turma que não é número', { ...valido, turmaId: 'abc' }],
    ['telefone demasiado longo', { ...valido, encarregado: { nome: 'E', telefone: '9'.repeat(26) } }],
  ])('rejeita %s (400)', async (_d, corpo) => {
    coord()
    const r = await request(app).post('/api/alunos').set(auth('coordenador')).send(corpo)
    expect(r.status).toBe(400)
  })

  it('rejeita uma turma que não existe (400, e não um erro 500 da base de dados)', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[]])
    const r = await request(app).post('/api/alunos').set(auth('coordenador')).send(valido)
    expect(r.status).toBe(400)
    expect(r.body.message).toMatch(/turma/i)
  })

  it('regista o aluno e o encarregado (201) numa transacção', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[{ id: 1 }]])
    mockConn.query
      .mockResolvedValueOnce([{ insertId: 9 }]) // INSERT aluno
      .mockResolvedValueOnce([{}])              // UPDATE número de processo
      .mockResolvedValueOnce([{ insertId: 4 }]) // INSERT encarregado
      .mockResolvedValueOnce([{}])              // INSERT ligação
    const r = await request(app).post('/api/alunos').set(auth('coordenador')).send(valido)
    expect(r.status).toBe(201)
    expect(r.body.id).toBe(9)
    expect(mockConn.commit).toHaveBeenCalled()
  })

  it('devolve 409 se o número de processo já existe', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[{ id: 1 }]])
    mockConn.query.mockRejectedValueOnce({ code: 'ER_DUP_ENTRY' })
    const r = await request(app).post('/api/alunos').set(auth('coordenador')).send({ ...valido, numeroProcesso: 'A-001' })
    expect(r.status).toBe(409)
    expect(mockConn.rollback).toHaveBeenCalled()
  })
})

describe('GET /api/alunos/:id (histórico do aluno)', () => {
  it('devolve 404 se o aluno não existe', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[]])
    const r = await request(app).get('/api/alunos/99').set(auth('coordenador'))
    expect(r.status).toBe(404)
  })

  it('devolve o aluno com encarregados e histórico', async () => {
    comoPerfil('direcao')
    mockQuery
      .mockResolvedValueOnce([[{ id: 1, nome: 'Aluno Exemplo' }]])
      .mockResolvedValueOnce([[{ id: 1, nome: 'Encarregado' }]])
      .mockResolvedValueOnce([[{ id: 5, tipo: 'Atraso', medida: 'Conversa' }]])
    const r = await request(app).get('/api/alunos/1').set(auth('direcao'))
    expect(r.status).toBe(200)
    expect(r.body.encarregados).toHaveLength(1)
    expect(r.body.historico[0].tipo).toBe('Atraso')
  })
})

describe('PATCH /api/alunos/:id', () => {
  it('devolve 404 se o aluno não existe', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[]])
    const r = await request(app).patch('/api/alunos/99').set(auth('coordenador')).send({ nome: 'Novo Nome' })
    expect(r.status).toBe(404)
  })

  it('rejeita uma turma inexistente (400)', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[{ id: 1 }]]).mockResolvedValueOnce([[]])
    const r = await request(app).patch('/api/alunos/1').set(auth('coordenador')).send({ turmaId: 999 })
    expect(r.status).toBe(400)
  })

  it('desactiva o aluno sem apagar o histórico', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[{ id: 1 }]])
    mockConn.query.mockResolvedValue([{}])
    const r = await request(app).patch('/api/alunos/1').set(auth('coordenador')).send({ ativo: false })
    expect(r.status).toBe(200)
    expect(String(mockConn.query.mock.calls[0][0])).toContain('UPDATE aluno SET ativo=?')
    expect(String(mockConn.query.mock.calls[0][0])).not.toMatch(/DELETE/i)
  })
})
