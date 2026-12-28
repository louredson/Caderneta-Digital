import { mockQuery, request, app, auth, comoPerfil, limparMocks } from './helpers.js'

beforeEach(limparMocks)
const reuniao = { data: '2027-01-05', hora: '10:30', participantes: 'Coordenador e director de turma' }

describe('Reuniões', () => {
  it('cria uma reunião com data, hora e participantes', async () => {
    comoPerfil('coordenador')
    mockQuery.mockResolvedValueOnce([{ insertId: 4 }])
    const r = await request(app).post('/api/reunioes').set(auth('coordenador')).send(reuniao)
    expect(r.status).toBe(201)
    expect(r.body.id).toBe(4)
    expect(mockQuery.mock.calls[1][1]).toEqual([reuniao.data, reuniao.hora, reuniao.participantes])
  })

  it.each([
    { ...reuniao, data: '2027-02-30' },
    { ...reuniao, hora: '25:00' },
    { ...reuniao, participantes: ' ' },
  ])('recusa dados inválidos', async corpo => {
    comoPerfil('coordenador')
    const r = await request(app).post('/api/reunioes').set(auth('coordenador')).send(corpo)
    expect(r.status).toBe(400)
  })

  it('lista as reuniões por data e hora', async () => {
    comoPerfil('coordenador')
    mockQuery.mockResolvedValueOnce([[{ id: 4, ...reuniao, realizada: 0 }]])
    const r = await request(app).get('/api/reunioes').set(auth('coordenador'))
    expect(r.status).toBe(200)
    expect(r.body[0].id).toBe(4)
    expect(String(mockQuery.mock.calls[1][0])).toContain('ORDER BY data, hora')
  })

  it('marca uma reunião como realizada', async () => {
    comoPerfil('coordenador')
    mockQuery.mockResolvedValueOnce([{ affectedRows: 1 }])
    const r = await request(app).patch('/api/reunioes/4/realizar').set(auth('coordenador'))
    expect(r.status).toBe(200)
  })

  it('indica quando a reunião não existe', async () => {
    comoPerfil('coordenador')
    mockQuery.mockResolvedValueOnce([{ affectedRows: 0 }])
    const r = await request(app).patch('/api/reunioes/999/realizar').set(auth('coordenador'))
    expect(r.status).toBe(404)
  })
})
