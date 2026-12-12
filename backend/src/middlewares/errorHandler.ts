import type { Request, Response, NextFunction } from 'express'
import { env } from '../config/env.js'
import { ErroHttp } from '../utils/erros.js'

// O Express 5 encaminha para aqui os erros de funções async sem try/catch.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  // Erros previstos pelos controllers (404, 400, 409...)
  if (err instanceof ErroHttp) {
    return res.status(err.status).json({ message: err.message })
  }

  // Erros do próprio Express com código 4xx (JSON inválido, corpo demasiado grande)
  const status = (err as { status?: number })?.status
  if (typeof status === 'number' && status >= 400 && status < 500) {
    return res.status(status).json({
      message: status === 413
        ? 'O pedido é demasiado grande.'
        : 'O pedido não é válido. Verifique os dados enviados.',
    })
  }

  // Qualquer outro erro é um problema do servidor
  console.error('[ERRO]', err)
  const detalhe = env.isDev && err instanceof Error ? err.message : undefined
  res.status(500).json({
    message: 'Ocorreu um erro no servidor. Tente novamente mais tarde.',
    ...(detalhe ? { detalhe } : {}),
  })
}
