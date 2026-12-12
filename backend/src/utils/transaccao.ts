import type { PoolConnection } from 'mysql2/promise'
import { pool } from '../config/database.js'

/**
 * Corre várias consultas como uma só operação: ou gravam todas ou nenhuma.
 * Ex.: a ocorrência e as ligações aos alunos.
 */
export async function comTransaccao<T>(fn: (conn: PoolConnection) => Promise<T>): Promise<T> {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const resultado = await fn(conn)
    await conn.commit()
    return resultado
  } catch (e) {
    await conn.rollback()
    throw e
  } finally {
    conn.release()
  }
}
