import mysql from 'mysql2/promise'
import { env } from './env.js'

export const pool = mysql.createPool({
  host: env.dbHost,
  port: env.dbPort,
  user: env.dbUser,
  password: env.dbPassword,
  database: env.dbName,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined, // DATE chega ao frontend como 'AAAA-MM-DD', sem deslocamento de fuso
})

export async function testDatabaseConnection() {
  const connection = await pool.getConnection()
  connection.release()
  return true
}
