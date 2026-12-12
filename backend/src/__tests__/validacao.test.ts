const { ehDataValida, ehEmail, ehInteiroPositivo, exigirTexto, exigirUm, texto } = await import('../utils/validacao.js')
const { ErroHttp } = await import('../utils/erros.js')

describe('validação', () => {
  it('ehDataValida aceita datas reais e rejeita as impossíveis', () => {
    expect(ehDataValida('2026-12-13')).toBe(true)
    expect(ehDataValida('2028-02-29')).toBe(true)   // ano bissexto
    expect(ehDataValida('2027-02-29')).toBe(false)
    expect(ehDataValida('2026-02-31')).toBe(false)
    expect(ehDataValida('13/12/2026')).toBe(false)
    expect(ehDataValida(20261213)).toBe(false)
  })

  it('ehEmail', () => {
    expect(ehEmail('nome@escola.ao')).toBe(true)
    expect(ehEmail('sem-arroba')).toBe(false)
    expect(ehEmail('a@b')).toBe(false)
    expect(ehEmail('com espaço@escola.ao')).toBe(false)
  })

  it('ehInteiroPositivo', () => {
    expect(ehInteiroPositivo(3)).toBe(true)
    expect(ehInteiroPositivo('7')).toBe(true)
    expect(ehInteiroPositivo(0)).toBe(false)
    expect(ehInteiroPositivo(-1)).toBe(false)
    expect(ehInteiroPositivo('1.5')).toBe(false)
    expect(ehInteiroPositivo('abc')).toBe(false)
  })

  it('texto e exigirTexto', () => {
    expect(texto('  olá ')).toBe('olá')
    expect(texto(42)).toBe('')
    expect(exigirTexto(' ok ', 'erro', 5)).toBe('ok')
    expect(() => exigirTexto('   ', 'vazio', 5)).toThrow(ErroHttp)
    expect(() => exigirTexto('demasiado longo', 'longo', 5)).toThrow('longo')
  })

  it('exigirUm só aceita valores da lista', () => {
    expect(exigirUm('Leve', ['Leve', 'Grave'] as const, 'x')).toBe('Leve')
    expect(() => exigirUm('Outra', ['Leve', 'Grave'] as const, 'x')).toThrow(ErroHttp)
  })
})
