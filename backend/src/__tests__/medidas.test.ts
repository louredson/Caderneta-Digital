import { mockQuery, request, app, auth, comoPerfil, limparMocks } from './helpers.js'

beforeEach(limparMocks)
const coord = () => comoPerfil('coordenador')
const valida = { ocorrenciaId: 1, alunoId: 3, descricao: 'Conversa com o encarregado', prazo: '2026-12-12' }
const enviar = (corpo: unknown) => request(app).post('/api/medidas').set(auth('coordenador')).send(corpo as object)

describe('POST /api/medidas', () => {
  it.each([
    ['sem ocorrência', { ...valida, ocorrenciaId: undefined }],
    ['aluno que não é número', { ...valida, alunoId: 'x' }],
    ['sem descrição', { ...valida, descricao: ' ' }],
    ['descrição maior do que a coluna', { ...valida, descricao: 'x'.repeat(256) }],
    ['prazo inexistente no calendário', { ...valida, prazo: '2026-02-30' }],
  ])('rejeita %s (400)', async (_d, corpo) => {
    coord()
    const r = await enviar(corpo)
    expect(r.status).toBe(400)
  })

  it('rejeita uma medida para um aluno que não faz parte da ocorrência (400)', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[]])
    const r = await enviar(valida)
    expect(r.status).toBe(400)
    expect(r.body.message).toMatch(/associado/)
  })

  it('regista a medida (201) com o utilizador que a decidiu', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[{ data: '2026-12-10' }]]).mockResolvedValueOnce([{ insertId: 8 }])
    const r = await enviar(valida)
    expect(r.status).toBe(201)
    expect(r.body.id).toBe(8)
    expect(mockQuery.mock.calls[2][1]).toEqual([1, 3, 'Conversa com o encarregado', '2026-12-12', 1])
  })

  it('recusa prazo anterior à data da ocorrência (400)', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[{ data: '2026-12-25' }]])
    const r = await enviar({ ...valida, prazo: '2005-04-03' })
    expect(r.status).toBe(400)
    expect(r.body.message).toMatch(/anterior à data da ocorrência/)
    expect(mockQuery).toHaveBeenCalledTimes(2)
  })

  it('aceita prazo no próprio dia da ocorrência', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[{ data: '2026-12-12' }]]).mockResolvedValueOnce([{ insertId: 10 }])
    const r = await enviar(valida)
    expect(r.status).toBe(201)
  })

  it('aceita uma medida sem prazo', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([[{ data: '2026-12-10' }]]).mockResolvedValueOnce([{ insertId: 9 }])
    const r = await enviar({ ...valida, prazo: '' })
    expect(r.status).toBe(201)
  })
})

describe('PATCH /api/medidas/:id e GET /api/medidas', () => {
  it('rejeita estado inválido (400)', async () => {
    coord()
    const r = await request(app).patch('/api/medidas/1').set(auth('coordenador')).send({ estado: 'Feita' })
    expect(r.status).toBe(400)
  })

  it('devolve 404 se a medida não existe', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([{ affectedRows: 0 }])
    const r = await request(app).patch('/api/medidas/99').set(auth('coordenador')).send({ estado: 'Cumprida' })
    expect(r.status).toBe(404)
  })

  it('marca a medida como cumprida', async () => {
    coord()
    mockQuery.mockResolvedValueOnce([{ affectedRows: 1 }])
    const r = await request(app).patch('/api/medidas/1').set(auth('coordenador')).send({ estado: 'Cumprida' })
    expect(r.status).toBe(200)
  })

  it('a listagem rejeita um estado desconhecido (400)', async () => {
    coord()
    const r = await request(app).get('/api/medidas?estado=Feita').set(auth('coordenador'))
    expect(r.status).toBe(400)
  })
})
