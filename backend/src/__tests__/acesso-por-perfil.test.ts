import { mockQuery, request, app, auth, tokenDe, comoPerfil, limparMocks } from './helpers.js'

beforeEach(limparMocks)

describe('Autenticação em todas as rotas protegidas', () => {
  it.each(['/api/turmas', '/api/alunos', '/api/ocorrencias', '/api/medidas', '/api/utilizadores'])(
    '%s devolve 401 sem token', async (rota) => {
      expect((await request(app).get(rota)).status).toBe(401)
    })

  it('devolve 401 com token inválido', async () => {
    const r = await request(app).get('/api/alunos').set('Authorization', 'Bearer inventado')
    expect(r.status).toBe(401)
  })

  it('devolve 403 se a conta foi suspensa depois de iniciar sessão', async () => {
    comoPerfil('coordenador', 0)
    const r = await request(app).get('/api/alunos').set(auth('coordenador'))
    expect(r.status).toBe(403)
  })

  it('o perfil vem da base de dados e não do token', async () => {
    // O token diz "administrador", mas na base de dados o utilizador já é coordenador
    comoPerfil('coordenador')
    const r = await request(app).get('/api/utilizadores').set('Authorization', `Bearer ${tokenDe('administrador')}`)
    expect(r.status).toBe(403)
  })
})

describe('Quem pode fazer o quê', () => {
  // [descrição, método, rota, perfil que NÃO pode]
  it.each([
    ['direcção a criar aluno', 'post', '/api/alunos', 'direcao'],
    ['direcção a registar ocorrência', 'post', '/api/ocorrencias', 'direcao'],
    ['direcção a registar medida', 'post', '/api/medidas', 'direcao'],
    ['direcção a mudar estado da medida', 'patch', '/api/medidas/1', 'direcao'],
    ['coordenador a criar turma', 'post', '/api/turmas', 'coordenador'],
    ['coordenador a editar turma', 'patch', '/api/turmas/1', 'coordenador'],
    ['coordenador a listar utilizadores', 'get', '/api/utilizadores', 'coordenador'],
    ['coordenador a criar utilizador', 'post', '/api/utilizadores', 'coordenador'],
    ['direcção a listar utilizadores', 'get', '/api/utilizadores', 'direcao'],
  ] as const)('%s → 403', async (_d, metodo, rota, perfil) => {
    comoPerfil(perfil)
    const r = await request(app)[metodo](rota).set(auth(perfil)).send({})
    expect(r.status).toBe(403)
  })

  it.each(['administrador', 'coordenador', 'direcao'])('%s pode consultar alunos, ocorrências, medidas e turmas', async (perfil) => {
    for (const rota of ['/api/alunos', '/api/ocorrencias', '/api/medidas', '/api/turmas']) {
      comoPerfil(perfil)
      mockQuery.mockResolvedValueOnce([[]])
      const r = await request(app).get(rota).set(auth(perfil))
      expect(r.status).toBe(200)
    }
  })
})
