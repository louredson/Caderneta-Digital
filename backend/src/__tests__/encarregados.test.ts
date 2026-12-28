import { mockQuery, mockConn, request, app, auth, comoPerfil, limparMocks } from './helpers.js'

beforeEach(limparMocks)
const associar = (aluno: number, dados: object) => request(app).post(`/api/alunos/${aluno}/encarregados`).set(auth('coordenador')).send(dados)

describe('Encarregados dos alunos', () => {
  it('regista nome, telefone e parentesco na associação', async () => {
    comoPerfil('coordenador')
    mockConn.query.mockResolvedValueOnce([[{ id: 1 }]]).mockResolvedValueOnce([{ insertId: 7 }]).mockResolvedValueOnce([{}])
    const r = await associar(1, { nome: 'Marta Exemplo', telefone: '900000000', parentesco: 'Mãe' })
    expect(r.status).toBe(201)
    expect(r.body.id).toBe(7)
    expect(mockConn.query.mock.calls[2][1]).toEqual([1, 7, 'Mãe'])
  })

  it('associa o mesmo encarregado a dois alunos sem criar duplicados', async () => {
    for (const aluno of [1, 2]) {
      comoPerfil('coordenador')
      mockConn.query.mockResolvedValueOnce([[{ id: aluno }]]).mockResolvedValueOnce([[{ id: 7 }]]).mockResolvedValueOnce([{}])
      const r = await associar(aluno, { encarregadoId: 7, parentesco: 'Mãe' })
      expect(r.status).toBe(201)
      expect(r.body.id).toBe(7)
    }
    const inserts = mockConn.query.mock.calls.filter(c => String(c[0]).includes('INSERT INTO aluno_encarregado'))
    expect(inserts.map(c => c[1])).toEqual([[1, 7, 'Mãe'], [2, 7, 'Mãe']])
  })

  it('rejeita parentesco em falta', async () => {
    comoPerfil('coordenador')
    const r = await associar(1, { encarregadoId: 7 })
    expect(r.status).toBe(400)
  })

  it('rejeita uma associação repetida', async () => {
    comoPerfil('coordenador')
    mockConn.query.mockResolvedValueOnce([[{ id: 1 }]]).mockResolvedValueOnce([[{ id: 7 }]]).mockRejectedValueOnce({ code: 'ER_DUP_ENTRY' })
    const r = await associar(1, { encarregadoId: 7, parentesco: 'Mãe' })
    expect(r.status).toBe(409)
    expect(mockConn.rollback).toHaveBeenCalled()
  })

  it('lista os encarregados existentes para associação', async () => {
    comoPerfil('coordenador')
    mockQuery.mockResolvedValueOnce([[{ id: 7, nome: 'Marta Exemplo', telefone: '900000000' }]])
    const r = await request(app).get('/api/alunos/encarregados').set(auth('coordenador'))
    expect(r.status).toBe(200)
    expect(r.body[0].id).toBe(7)
  })
})
