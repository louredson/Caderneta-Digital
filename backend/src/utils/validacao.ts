import { ErroHttp } from './erros.js'

export const ESTADOS_OCORRENCIA = ['Nova', 'Em curso', 'Resolvida'] as const
export const GRAVIDADES = ['Leve', 'Grave', 'Muito grave'] as const
export const ESTADOS_MEDIDA = ['Pendente', 'Cumprida', 'Incumprida'] as const

/** Texto sem espaços nas pontas; devolve '' se não for texto. */
export const texto = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')

export const ehInteiroPositivo = (v: unknown): boolean => Number.isInteger(Number(v)) && Number(v) > 0

export const ehEmail = (v: unknown): boolean =>
  typeof v === 'string' && v.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

/** Data no formato AAAA-MM-DD e existente no calendário (rejeita 2026-02-31). */
export function ehDataValida(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T12:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}

/** Data de hoje em Luanda (AAAA-MM-DD). */
export const hojeEmLuanda = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Luanda' })

/** Lança 400 se o texto estiver vazio ou for maior do que o limite da coluna. */
export function exigirTexto(valor: unknown, mensagem: string, max: number): string {
  const t = texto(valor)
  if (!t || t.length > max) throw new ErroHttp(400, mensagem)
  return t
}

/** Lança 400 se o valor não for um dos permitidos. */
export function exigirUm<T extends string>(valor: unknown, permitidos: readonly T[], mensagem: string): T {
  if (!permitidos.includes(valor as T)) throw new ErroHttp(400, mensagem)
  return valor as T
}
