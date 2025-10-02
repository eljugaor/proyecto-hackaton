import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../services/auth'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const navigate = useNavigate()
  const { loginDynamic, registerLocal } = useAuth()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setMsg(null)
    try {
      // try server register first
      const res = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text)
      }
      setMsg('Usuario creado en el servidor. Ahora puedes iniciar sesión.')
      // login automatically
      await loginDynamic({ email, password })
      navigate('/dashboard')
    } catch (err: any) {
      // fallback: register locally via auth context
      try {
        await registerLocal(email, password)
        setMsg('Registrado localmente. Puedes iniciar sesión (no es persistente en servidor).')
        await loginDynamic({ email, password })
        navigate('/dashboard')
      } catch (err2: any) {
        setMsg(err2?.message || 'Error al registrar')
      }
    }
  }

  return (
    <div>
      <h1 className="page-title text-center">Registro</h1>
      <div className="auth-card">
        {msg && <div className="alert alert-info">{msg}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label">Contraseña</label>
            <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="btn btn-primary" type="submit">Registrar</button>
        </form>
      </div>
    </div>
  )
}
