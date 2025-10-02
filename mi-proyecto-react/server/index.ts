import express from 'express'
// local declaration to avoid TS errors in editor until @types/node is installed
declare const process: any
import cors from 'cors'
import bodyParser from 'body-parser'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const app = express()
app.use(cors())
app.use(bodyParser.json())

const PORT = process.env.PORT || 5175
const JWT_SECRET = 'dev-secret'

type User = { email: string; passwordHash: string }

// In-memory user store (for demo only)
const users = new Map<string, User>()

// create a demo user
;(async () => {
  const hash = await bcrypt.hash('password123', 8)
  users.set('user@example.com', { email: 'user@example.com', passwordHash: hash })
})()

// helper to simulate concurrency (delay)
function delay(ms: number) {
  return new Promise((res) => setTimeout(res, ms))
}

app.get('/api/hello', (req: any, res: any) => {
  res.json({ hello: 'world', time: Date.now() })
})

app.post('/api/login', async (req: any, res: any) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).send('Email y password requeridos')
    const user = users.get(email)
    if (!user) return res.status(401).send('Usuario no encontrado')
    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) return res.status(401).send('Credenciales invalidas')
    const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: '1h' })
    res.json({ token })
  } catch (err) {
    console.error(err)
    res.status(500).send('Error interno')
  }
})

app.post('/api/register', async (req: any, res: any) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).send('Email y password requeridos')
    if (users.has(email)) return res.status(400).send('Usuario ya existe')
    const hash = await bcrypt.hash(password, 8)
    users.set(email, { email, passwordHash: hash })
    res.json({ ok: true })
  } catch (err) {
    console.error(err)
    res.status(500).send('Error interno')
  }
})

// secure endpoint that demonstrates concurrency handling and exceptions
app.get('/api/secure', async (req: any, res: any) => {
  try {
    const auth = req.headers.authorization
    if (!auth) return res.status(401).send('No autorizado')
    const parts = auth.split(' ')
    if (parts.length !== 2) return res.status(401).send('Token mal formado')
    const token = parts[1]
    try {
      const payload: any = jwt.verify(token, JWT_SECRET)
      // simulate async work and concurrency
      await delay(500)
      // on purpose throw for certain users to show exception handling
      if (payload.email === 'explode@example.com') throw new Error('Excepción forzada')
      return res.json({ secret: 'datos privados', user: payload.email, now: Date.now() })
    } catch (err: any) {
      return res.status(401).send('Token inválido: ' + err.message)
    }
  } catch (err) {
    console.error('secure error', err)
    res.status(500).send('Error interno')
  }
})

// global error example route
app.get('/api/error', (req: any, res: any) => {
  throw new Error('Error sin control')
})

// basic express error handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error('Unhandled error', err)
  res.status(500).json({ error: err.message || 'server error' })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
