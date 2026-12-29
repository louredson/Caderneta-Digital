import { mockQuery, request, app, auth, comoPerfil, limparMocks } from './helpers.js'

beforeEach(limparMocks)
const contacto = { data: '2020-01-02', meio: 'Telefone', resumo: 'Contacto fictício sobre a ocorrência.' }

describe('Contactos com encarregados', () => {
  it('regista um contacto associado à ocorrência', async () => {
    comoPerfil('coordenador')
    mockQuery.mockResolvedValueOnce([[{ id: 7 }]]).mockResolvedValueOnce([{ insertId: 9 }])
    const r = await request(app).post('/api/ocorrencias/7/contactos').set(auth('coordenador')).send(contacto)
    expect(r.status).toBe(201)
    expect(r.body.id).toBe(9)
    expect(mockQuery.mock.calls[2][1]).toEqual([7, contacto.data, contacto.meio, contacto.resumo])
  })

  it('lista os contactos da ocorrência', async () => {
    comoPerfil('coordenador')
    mockQuery.mockResolvedValueOnce([[{ id: 7 }]]).mockResolvedValueOnce([[{ id: 9, ...contacto }]])
    const r = await request(app).get('/api/ocorrencias/7/contactos').set(auth('coordenador'))
    expect(r.status).toBe(200)
    expect(r.body).toEqual([{ id: 9, ...contacto }])
    expect(mockQuery.mock.calls[2][1]).toEqual([7])
  })

  it('indica quando ainda não há contactos', async () => {
    comoPerfil('coordenador')
    mockQuery.mockResolvedValueOnce([[{ id: 7 }]]).mockResolvedValueOnce([[]])
    const r = await request(app).get('/api/ocorrencias/7/contactos').set(auth('coordenador'))
    expect(r.status).toBe(200)
    expect(r.body).toEqual([])
  })

  it.each([
    { ...contacto, data: '2020-02-30' },
    { ...contacto, data: '2999-01-01' },
    { ...contacto, meio: 'Outro' },
    { ...contacto, resumo: ' ' },
  ])('recusa dados inválidos', async corpo => {
    comoPerfil('coordenador')
    const r = await request(app).post('/api/ocorrencias/7/contactos').set(auth('coordenador')).send(corpo)
    expect(r.status).toBe(400)
  })

  it('recusa uma ocorrência inexistente', async () => {
    comoPerfil('coordenador')
    mockQuery.mockResolvedValueOnce([[]])
    const r = await request(app).post('/api/ocorrencias/7/contactos').set(auth('coordenador')).send(contacto)
    expect(r.status).toBe(404)
  })
})