import app from './app.js'
import { env } from './config/env.js'
import { testDatabaseConnection } from './config/database.js'

testDatabaseConnection()
  .then(() => console.log('Base de dados ligada'))
  .catch((err) => { console.error('Falha ao ligar à base de dados:', err); process.exit(1) })

app.listen(env.port, () => console.log(`API a correr em http://localhost:${env.port}`))
