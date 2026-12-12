import type { Request, Response } from 'express'
import type { PoolConnection } from 'mysql2/promise'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../config/database.js'
import { comTransaccao } from '../utils/transaccao.js'
import { ErroHttp, eDuplicado } from '../utils/erros.js'
import { ehInteiroPositivo, exigirTexto } from '../utils/validacao.js'

export async function listarTurmas(_req: Request, res: Response) {
  const [rows] = await pool.query(
    `SELECT t.id, t.nome, c.nome AS curso, tn.nome AS turno, cl.nome AS classe, COUNT(a.id) AS alunos
       FROM turma t JOIN curso c ON c.id=t.curso_id JOIN turno tn ON tn.id=t.turno_id JOIN classe cl ON cl.id=t.classe_id
       LEFT JOIN aluno a ON a.turma_id=t.id AND a.ativo=1 GROUP BY t.id, c.nome, tn.nome, cl.nome ORDER BY t.nome`)
  res.json(rows)
}

export async function opcoesTurma(_req: Request, res: Response) {
  const [cursos] = await pool.query<RowDataPacket[]>('SELECT nome FROM curso ORDER BY nome')
  const [turnos] = await pool.query<RowDataPacket[]>('SELECT nome FROM turno ORDER BY nome')
  const [classes] = await pool.query<RowDataPacket[]>('SELECT nome FROM classe ORDER BY nome')
  res.json({ cursos: cursos.map((x) => x.nome), turnos: turnos.map((x) => x.nome), classes: classes.map((x) => x.nome) })
}

// Curso, turno e classe novos criam-se ao indicar o nome; os que já existem reutilizam-se.
type Tabela = 'curso' | 'turno' | 'classe'
async function resolver(conn: PoolConnection, tabela: Tabela, nome: string): Promise<number> {
  // `tabela` só pode ser um dos três valores do tipo acima (nunca vem do pedido)
  await conn.query(`INSERT IGNORE INTO ${tabela} (nome) VALUES (?)`, [nome])
  const [r] = await conn.query<RowDataPacket[]>(`SELECT id FROM ${tabela} WHERE nome=?`, [nome])
  return r[0].id
}

async function gravarTurma(req: Request, res: Response, id?: number) {
  const { nome, curso, turno, classe } = req.body ?? {}
  const msg = 'Indique o nome, o curso, o turno e a classe da turma.'
  const dados = {
    nome: exigirTexto(nome, msg, 20),
    curso: exigirTexto(curso, msg, 80),
    turno: exigirTexto(turno, msg, 30),
    classe: exigirTexto(classe, msg, 30),
  }

  if (id !== undefined) {
    const [ex] = await pool.query<RowDataPacket[]>('SELECT id FROM turma WHERE id=?', [id])
    if (!ehInteiroPositivo(id) || !ex[0]) throw new ErroHttp(404, 'Turma não encontrada.')
  }

  try {
    const resultado = await comTransaccao(async (conn) => {
      const cursoId = await resolver(conn, 'curso', dados.curso)
      const turnoId = await resolver(conn, 'turno', dados.turno)
      const classeId = await resolver(conn, 'classe', dados.classe)
      if (id !== undefined) {
        await conn.query('UPDATE turma SET nome=?, curso_id=?, turno_id=?, classe_id=? WHERE id=?', [dados.nome, cursoId, turnoId, classeId, id])
        return { id }
      }
      const [r] = await conn.query<ResultSetHeader>('INSERT INTO turma (nome, curso_id, turno_id, classe_id) VALUES (?,?,?,?)', [dados.nome, cursoId, turnoId, classeId])
      return { id: r.insertId }
    })
    res.status(id === undefined ? 201 : 200).json(id === undefined ? resultado : { ok: true })
  } catch (e) {
    if (eDuplicado(e)) throw new ErroHttp(409, 'Já existe uma turma com este nome.')
    throw e
  }
}

export const criarTurma = (req: Request, res: Response) => gravarTurma(req, res)
export const actualizarTurma = (req: Request, res: Response) => gravarTurma(req, res, Number(req.params.id))
