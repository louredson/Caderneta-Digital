import type { Request, Response } from 'express'
import type { PoolConnection } from 'mysql2/promise'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../config/database.js'
import { comTransaccao } from '../utils/transaccao.js'
import { ErroHttp, eDuplicado } from '../utils/erros.js'
import { ehInteiroPositivo, exigirTexto, texto } from '../utils/validacao.js'

// ── Consulta ────────────────────────────────────────────────────────────────
export async function listarAlunos(req: Request, res: Response) {
  const { q, turma, todos } = req.query // todos=1 inclui os desactivados (para mostrar o histórico)
  const where: string[] = [todos ? '1=1' : 'a.ativo=1']
  const args: unknown[] = []
  if (q) { where.push('a.nome LIKE ?'); args.push(`%${String(q)}%`) }
  if (turma) { where.push('a.turma_id=?'); args.push(Number(turma)) }
  const [rows] = await pool.query(
    `SELECT a.id, a.numero_processo, a.nome, t.nome AS turma, c.nome AS curso, tn.nome AS turno,
            (SELECT e.nome FROM encarregado e JOIN aluno_encarregado ae ON ae.encarregado_id=e.id WHERE ae.aluno_id=a.id LIMIT 1) AS encarregado,
            (SELECT e.telefone FROM encarregado e JOIN aluno_encarregado ae ON ae.encarregado_id=e.id WHERE ae.aluno_id=a.id LIMIT 1) AS telefone
       FROM aluno a JOIN turma t ON t.id=a.turma_id JOIN curso c ON c.id=t.curso_id JOIN turno tn ON tn.id=t.turno_id
      WHERE ${where.join(' AND ')} ORDER BY a.nome`, args) // `where` só junta condições fixas; os valores vão em `args`
  res.json(rows)
}

export async function obterAluno(req: Request, res: Response) {
  const id = Number(req.params.id)
  const [al] = await pool.query<RowDataPacket[]>(
    `SELECT a.id, a.numero_processo, a.nome, t.nome AS turma, c.nome AS curso, tn.nome AS turno
       FROM aluno a JOIN turma t ON t.id=a.turma_id JOIN curso c ON c.id=t.curso_id JOIN turno tn ON tn.id=t.turno_id WHERE a.id=?`, [id])
  if (!al[0]) throw new ErroHttp(404, 'Aluno não encontrado.')
  const [enc] = await pool.query('SELECT e.id, e.nome, e.telefone, ae.parentesco FROM encarregado e JOIN aluno_encarregado ae ON ae.encarregado_id=e.id WHERE ae.aluno_id=?', [id])
  // Histórico individual: ocorrências do aluno e respectivas medidas.
  const [historico] = await pool.query(
    `SELECT o.id, o.data, o.tipo, o.gravidade, o.estado, o.descricao,
            m.id AS medida_id, m.descricao AS medida, m.prazo, m.estado AS medida_estado
       FROM ocorrencia o JOIN ocorrencia_aluno oa ON oa.ocorrencia_id=o.id
       LEFT JOIN medida m ON m.ocorrencia_id=o.id AND m.aluno_id=oa.aluno_id
      WHERE oa.aluno_id=? ORDER BY o.data DESC, o.id DESC`, [id])
  res.json({ ...al[0], encarregados: enc, historico })
}

// ── Escrita ─────────────────────────────────────────────────────────────────
async function exigirTurma(turmaId: unknown) {
  if (!ehInteiroPositivo(turmaId)) throw new ErroHttp(400, 'Escolha a turma do aluno.')
  const [t] = await pool.query<RowDataPacket[]>('SELECT id FROM turma WHERE id=?', [Number(turmaId)])
  if (!t[0]) throw new ErroHttp(400, 'A turma escolhida não existe.')
}

interface Encarregado { nome: string; telefone: string | null; parentesco: string | null }
function lerEncarregado(valor: unknown): Encarregado | null {
  const e = valor as { nome?: unknown; telefone?: unknown; parentesco?: unknown } | undefined
  if (!e || !texto(e.nome)) return null
  const telefone = texto(e.telefone)
  if (telefone.length > 25) throw new ErroHttp(400, 'O telefone do encarregado é demasiado longo (máximo 25 caracteres).')
  const parentesco = texto(e.parentesco)
  if (parentesco.length > 30) throw new ErroHttp(400, 'O parentesco deve ter até 30 caracteres.')
  return { nome: exigirTexto(e.nome, 'O nome do encarregado é demasiado longo (máximo 120 caracteres).', 120), telefone: telefone || null, parentesco: parentesco || null }
}

const MSG_NOME = 'Indique o nome completo do aluno (entre 3 e 120 caracteres).'
const nomeAluno = (v: unknown) => {
  const n = exigirTexto(v, MSG_NOME, 120)
  if (n.length < 3) throw new ErroHttp(400, MSG_NOME)
  return n
}

export async function criarAluno(req: Request, res: Response) {
  const { nome, turmaId, numeroProcesso, encarregado } = req.body ?? {}
  // Primeiro as validações que não precisam da base de dados
  const nomeLimpo = nomeAluno(nome)
  const numero = texto(numeroProcesso)
  if (numero.length > 20) throw new ErroHttp(400, 'O número de processo é demasiado longo (máximo 20 caracteres).')
  const enc = lerEncarregado(encarregado)
  await exigirTurma(turmaId)

  try {
    const id = await comTransaccao(async (conn) => {
      const [r] = await conn.query<ResultSetHeader>('INSERT INTO aluno (numero_processo, nome, turma_id) VALUES (?,?,?)', [numero || null, nomeLimpo, Number(turmaId)])
      if (!numero) await conn.query("UPDATE aluno SET numero_processo = CONCAT('A-', LPAD(id, 3, '0')) WHERE id = ?", [r.insertId])
      if (enc) await ligarEncarregado(conn, r.insertId, enc)
      return r.insertId
    })
    res.status(201).json({ id })
  } catch (e) {
    if (eDuplicado(e)) throw new ErroHttp(409, 'Já existe um aluno com este número de processo.')
    throw e
  }
}

async function ligarEncarregado(conn: PoolConnection, alunoId: number, enc: Encarregado) {
  const [e] = await conn.query<ResultSetHeader>('INSERT INTO encarregado (nome, telefone) VALUES (?,?)', [enc.nome, enc.telefone])
  await conn.query('INSERT INTO aluno_encarregado (aluno_id, encarregado_id, parentesco) VALUES (?,?,?)', [alunoId, e.insertId, enc.parentesco])
}

export async function actualizarAluno(req: Request, res: Response) {
  const id = Number(req.params.id)
  const { nome, turmaId, ativo, encarregado } = req.body ?? {}
  const [ex] = await pool.query<RowDataPacket[]>('SELECT id FROM aluno WHERE id=?', [id])
  if (!ex[0]) throw new ErroHttp(404, 'Aluno não encontrado.')

  const sets: string[] = []
  const args: unknown[] = []
  if (nome !== undefined) { sets.push('nome=?'); args.push(nomeAluno(nome)) }
  if (ativo !== undefined) { sets.push('ativo=?'); args.push(ativo ? 1 : 0) } // desactivar mantém o histórico
  const enc = lerEncarregado(encarregado)
  if (turmaId !== undefined) { await exigirTurma(turmaId); sets.push('turma_id=?'); args.push(Number(turmaId)) }

  await comTransaccao(async (conn) => {
    // Os nomes das colunas vêm da lista fixa acima, nunca do pedido
    if (sets.length) await conn.query(`UPDATE aluno SET ${sets.join(', ')} WHERE id=?`, [...args, id])
    if (enc) {
      const [lig] = await conn.query<RowDataPacket[]>('SELECT encarregado_id FROM aluno_encarregado WHERE aluno_id=? LIMIT 1', [id])
      if (lig[0]) {
        const [contagem] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) AS total FROM aluno_encarregado WHERE encarregado_id=?', [lig[0].encarregado_id])
        if (Number(contagem[0]?.total) > 1) throw new ErroHttp(409, 'Este encarregado está associado a outros alunos. Os dados partilhados não foram alterados.')
        await conn.query('UPDATE encarregado SET nome=?, telefone=? WHERE id=?', [enc.nome, enc.telefone, lig[0].encarregado_id])
        if (enc.parentesco) await conn.query('UPDATE aluno_encarregado SET parentesco=? WHERE aluno_id=? AND encarregado_id=?', [enc.parentesco, id, lig[0].encarregado_id])
      }
      else await ligarEncarregado(conn, id, enc)
    }
  })
  res.json({ ok: true })
}
