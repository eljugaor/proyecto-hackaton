import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../services/auth'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const { loginStatic, loginDynamic } = useAuth()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      // intentar login dinámico con backend
      const ok = await loginDynamic({ email, password })
      if (ok) navigate('/dashboard')
    } catch (err: any) {
      setError(err?.message || 'Error en login')
    }
  }

  return (
    <div>
      <h1 className="page-title text-center">Iniciar sesión</h1>
      <div className="auth-card">
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label">Contraseña</label>
            <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="btn btn-primary me-2" type="submit">Entrar (dinámico)</button>
          <button type="button" className="btn btn-secondary" onClick={() => loginStatic().then(() => navigate('/dashboard'))}>Entrar (estático)</button>
          <button type="button" className="btn btn-link" onClick={async () => {
            // quick register for testing
            try {
              const r = await fetch('/api/register', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ email: 'explode@example.com', password: 'whatever' }) })
              if (!r.ok) throw new Error(await r.text())
              setError('Cuenta explode@example.com creada. Usa esa cuenta para probar excepción.')
            } catch (err: any) { setError(err?.message) }
          }}>Crear cuenta de prueba (explode)</button>
        </form>
        <p className="mt-3 small text-muted">Nota: El login dinámico envía credenciales al servidor; las contraseñas en el servidor se almacenan hasheadas y se usa JWT.</p>
        <p className="mt-2">¿No tienes cuenta? <a href="/register">Regístrate</a> (o usa el botón para crear la cuenta explode@example.com).</p>
      </div>
    </div>
  )
}
