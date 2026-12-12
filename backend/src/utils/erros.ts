/**
 * Erro com código HTTP. Qualquer controller pode fazer
 *   throw new ErroHttp(404, 'Aluno não encontrado.')
 * e o errorHandler responde com esse código e essa mensagem.
 */
export class ErroHttp extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

/** Violação de chave única da base de dados (valor duplicado). */
export const eDuplicado = (e: unknown) => (e as { code?: string })?.code === 'ER_DUP_ENTRY'
