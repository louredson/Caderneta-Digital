import type { Request, Response, NextFunction } from 'express'

interface Entrada {
  contagem: number
  expiraEm: number
}

/**
 * Limita o número de pedidos por IP numa janela de tempo (em memória).
 * Cada limitador tem o seu próprio contador.
 *
 * Usa req.ip e NÃO o cabeçalho X-Forwarded-For: esse cabeçalho é enviado pelo
 * cliente e qualquer pessoa o podia mudar a cada pedido para fugir ao limite.
 * Atrás de um proxy real, ligar app.set('trust proxy', ...) no app.ts.
 */
export function criarLimitador(maximo: number, janelaMs: number, mensagem: string) {
  const registo = new Map<string, Entrada>()

  // Limpeza periódica de entradas expiradas (evita crescer sem fim)
  const limpeza = setInterval(() => {
    const agora = Date.now()
    for (const [ip, entrada] of registo) if (entrada.expiraEm <= agora) registo.delete(ip)
  }, janelaMs)
  limpeza.unref?.()

  return function limitador(req: Request, res: Response, next: NextFunction) {
    const ip = req.ip ?? 'desconhecido'
    const agora = Date.now()
    const entrada = registo.get(ip)

    if (!entrada || entrada.expiraEm <= agora) {
      registo.set(ip, { contagem: 1, expiraEm: agora + janelaMs })
      return next()
    }
    if (entrada.contagem < maximo) {
      entrada.contagem++
      return next()
    }

    res.setHeader('Retry-After', String(Math.ceil((entrada.expiraEm - agora) / 1000)))
    return res.status(429).json({ message: mensagem })
  }
}

/** Login: 10 tentativas por IP em 15 minutos. */
export const loginLimiter = criarLimitador(
  10,
  15 * 60 * 1000,
  'Demasiadas tentativas de entrada. Aguarde 15 minutos e tente novamente.',
)
