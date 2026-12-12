// Cliente da API (backend Express). O token JWT fica em localStorage.
const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'
const KEY = 'caderneta_token'

export const getToken = () => localStorage.getItem(KEY)
export const setToken = (t: string) => localStorage.setItem(KEY, t)
export const clearToken = () => localStorage.removeItem(KEY)

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message) }
}

export async function api<T>(path: string, init: { method?: string; json?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (init.json !== undefined) headers['Content-Type'] = 'application/json'

  let res: Response
  try {
    res = await fetch(`${BASE}${path}`, { method: init.method ?? 'GET', headers, body: init.json !== undefined ? JSON.stringify(init.json) : undefined })
  } catch {
    throw new ApiError('Não foi possível contactar o servidor. Verifique se o backend está a correr.', 0)
  }
  const data = res.headers.get('content-type')?.includes('application/json') ? await res.json() : null

  // Sessão expirada (o login usa 401 para credenciais erradas, por isso fica de fora).
  if (res.status === 401 && path !== '/auth/login') {
    clearToken()
    if (!location.pathname.startsWith('/login')) location.assign('/login')
  }
  if (!res.ok) throw new ApiError(data?.message ?? 'Ocorreu um erro. Tente novamente.', res.status)
  return data as T
}
