const required = (name: string, fallback?: string) => {
  const v = process.env[name] ?? fallback
  if (v === undefined) throw new Error(`Variável de ambiente em falta: ${name}`)
  return v
}
const nodeEnv = process.env.NODE_ENV ?? 'development'

export const env = {
  port: Number(process.env.PORT ?? 5000),
  nodeEnv,
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  dbHost: process.env.DB_HOST ?? 'localhost',
  dbPort: Number(process.env.DB_PORT ?? 3306),
  dbUser: process.env.DB_USER ?? 'root',
  dbPassword: process.env.DB_PASSWORD ?? '',
  dbName: process.env.DB_NAME ?? 'caderneta_digital',
  // Em produção o segredo é obrigatório (o antigo tinha um valor por defeito inseguro).
  jwtSecret: nodeEnv === 'production' ? required('JWT_SECRET') : (process.env.JWT_SECRET ?? 'segredo-so-para-desenvolvimento'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
  isDev: nodeEnv === 'development',
}
