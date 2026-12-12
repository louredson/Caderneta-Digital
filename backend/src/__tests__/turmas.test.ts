import { mockQuery, mockConn, request, app, auth, comoPerfil, limparMocks } from './helpers.js'

beforeEach(limparMocks)
const admin = () => comoPerfil('administrador')
const turma = { nome: '10ª A', curso: 'Informática', turno: 'Manhã', classe: '10ª classe' }

// Simula as consultas da transacção: SELECT id devolve um id, INSERT INTO turma devolve insertId
const transaccaoOk = () => mockConn.query.mockImplementation(async (sql: unknown) =>
  String(sql).startsWith('SELECT id FROM') ? [[{ id: 1 }]] : String(sql).startsWith('INSERT INTO turma') ? [{ insertId: 7 }] : [{}])

describe('GET /api/turmas', () => {
  it('lista as turmas', async () => {
    comoPerfil('coordenador')
    mockQuery.mockResolvedValueOnce([[{ id: 1, nome: '10ª A', alunos: 3 }]])
    const r = await request(app).get('/api/turmas').set(auth('coordenador'))
    expect(r.status).toBe(200)
    expect(r.body[0].nome).toBe('10ª A')
  })
})

describe('POST /api/turmas', () => {
  it.each(['nome', 'curso', 'turno', 'classe'])('rejeita pedido sem %s (400)', async (campo) => {
    admin()
    const r = await request(app).post('/api/turmas').set(auth()).send({ ...turma, [campo]: '  ' })
    expect(r.status).toBe(400)
    expect(mockConn.query).not.toHaveBeenCalled()
  })

  it('rejeita um nome de turma maior do que a coluna da base de dados (400)', async () => {
    admin()
    const r = await request(app).post('/api/turmas').set(auth()).send({ ...turma, nome: 'x'.repeat(21) })
    expect(r.status).toBe(400)
  })

  it('cria a turma (201) numa transacção', async () => {
    admin(); transaccaoOk()
    const r = await request(app).post('/api/turmas').set(auth()).send(turma)
    expect(r.status).toBe(201)
    expect(r.body.id).toBe(7)
    expect(mockConn.commit).toHaveBeenCalled()
    expect(mockConn.release).toHaveBeenCalled()
  })

  it('devolve 409 e desfaz a transacção se o nome já existe', async () => {
    admin()
    mockConn.query.mockImplementation(async (sql: unknown) => {
      if (String(sql).startsWith('INSERT INTO turma')) throw { code: 'ER_DUP_ENTRY' }
      return String(sql).startsWith('SELECT id FROM') ? [[{ id: 1 }]] : [{}]
    })
    const r = await request(app).post('/api/turmas').set(auth()).send(turma)
    expect(r.status).toBe(409)
    expect(mockConn.rollback).toHaveBeenCalled()
    expect(mockConn.release).toHaveBeenCalled()
  })
})

describe('PATCH /api/turmas/:id', () => {
  it('devolve 404 se a turma não existe', async () => {
    admin()
    mockQuery.mockResolvedValueOnce([[]])
    const r = await request(app).patch('/api/turmas/99').set(auth()).send(turma)
    expect(r.status).toBe(404)
  })

  it('actualiza a turma', async () => {
    admin(); transaccaoOk()
    mockQuery.mockResolvedValueOnce([[{ id: 3 }]])
    const r = await request(app).patch('/api/turmas/3').set(auth()).send(turma)
    expect(r.status).toBe(200)
  })
})
