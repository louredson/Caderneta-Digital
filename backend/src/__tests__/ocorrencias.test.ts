import { mockQuery, mockConn, request, app, auth, comoPerfil, limparMocks } from './helpers.js'

beforeEach(limparMocks)
const coord = () => comoPerfil('coordenador')
const valida = { data: '2026-12-02', local: 'Pátio', tipo: 'Discussão', gravidade: 'Grave', descricao: 'Discussão durante o intervalo.', alunos: [1, 3] }
const enviar = (corpo: unknown) => request(app).post('/api/ocorrencias').set(auth('coordenador')).send(corpo as object)

describe('POST /api/ocorrencias: validação', () => {
  it.each([
    ['data inexistente no calendário', { ...valida, data: '2026-02-31' }],
    ['data em formato errado', { ...valida, data: '02/12/2026' }],
    ['data futura', { ...valida, data: '2999-01-01' }],
    ['sem local', { ...valida, local: '' }],
    ['local maior do que a coluna', { ...valida, local: 'x'.repeat(101) }],
    ['sem tipo', { ...valida, tipo: ' ' }],
    ['sem descrição', { ...valida, descricao: '' }],
    ['gravidade inválida', { ...valida, gravidade: 'Enorme' }],
    ['sem alunos', { ...valida, alunos: [] }],
    ['alunos que não são números', { ...valida, alunos: ['a', 2] }],
  ])('rejeita %s (400)', async (_d, corpo) => {
    coord()
    const r = await enviar(corpo)
    expect(r.status).toBe(400)
    expect(mockConn.query).not.toHaveBeenCalled()
  })

  it('explica em português como corrigir uma data futura', async () => {
    coord()
    const r = await enviar({ ...valida, data: '2999-01-01' })
    expect(r.status).toBe(400)
    expect(r.body.message).toBe('A data da ocorrência não pode ser futura. Escolha hoje ou uma data anterior.')
    expect(mockConn.query).not.toHaveBeenCalled()
  })

  it('rejeita alunos que não existem ou estão desactivados (400)', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[{ id: 1 }]]) // só encontrou 1 dos 2
    const r = await enviar(valida)
    expect(r.status).toBe(400)
    expect(r.body.message).toMatch(/aluno/i)
  })
})

describe('POST /api/ocorrencias: gravar', () => {
  it('regista a ocorrência com vários alunos (201), sem repetir alunos', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[{ id: 1 }, { id: 3 }]])
    mockConn.query.mockResolvedValueOnce([{ insertId: 11 }]).mockResolvedValueOnce([{}])
    const r = await enviar({ ...valida, alunos: [1, 3, 3, '1'] })
    expect(r.status).toBe(201)
    expect(r.body.id).toBe(11)
    // a segunda consulta liga a ocorrência 11 aos alunos 1 e 3, uma vez cada
    expect(mockConn.query.mock.calls[1][1]).toEqual([[[11, 1], [11, 3]]])
    expect(mockConn.commit).toHaveBeenCalled()
  })

  it('desfaz tudo se falhar a ligação aos alunos (nada fica a meio)', async () => {
    coord()
    const original = console.error
    console.error = () => {} // o errorHandler regista o erro 500; silenciamos esse ruído
    mockQuery.mockResolvedValueOnce([[{ id: 1 }, { id: 3 }]])
    mockConn.query.mockResolvedValueOnce([{ insertId: 11 }]).mockRejectedValueOnce(new Error('falha na BD'))
    const r = await enviar(valida)
    console.error = original
    expect(r.status).toBe(500)
    expect(r.body.message).not.toMatch(/falha na BD/) // não revela detalhes internos
    expect(mockConn.rollback).toHaveBeenCalled()
    expect(mockConn.commit).not.toHaveBeenCalled()
    expect(mockConn.release).toHaveBeenCalled()
  })
})

describe('Estado da ocorrência e listagem', () => {
  it('rejeita estado inválido (400)', async () => {
    coord()
    const r = await request(app).patch('/api/ocorrencias/1/estado').set(auth('coordenador')).send({ estado: 'Fechada' })
    expect(r.status).toBe(400)
  })

  it('devolve 404 se a ocorrência não existe', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([{ affectedRows: 0 }])
    const r = await request(app).patch('/api/ocorrencias/99/estado').set(auth('coordenador')).send({ estado: 'Resolvida' })
    expect(r.status).toBe(404)
  })

  it('muda o estado', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([{ affectedRows: 1 }])
    const r = await request(app).patch('/api/ocorrencias/1/estado').set(auth('coordenador')).send({ estado: 'Em curso' })
    expect(r.status).toBe(200)
  })

  it.each(['?estado=Fechada', '?gravidade=Enorme', '?desde=ontem', '?ate=2026-13-45'])('a listagem rejeita o filtro %s (400)', async (filtro) => {
    coord()
    const r = await request(app).get(`/api/ocorrencias${filtro}`).set(auth('coordenador'))
    expect(r.status).toBe(400)
  })

  it('devolve 404 ao consultar uma ocorrência que não existe', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[]])
    const r = await request(app).get('/api/ocorrencias/99').set(auth('coordenador'))
    expect(r.status).toBe(404)
  })
})
