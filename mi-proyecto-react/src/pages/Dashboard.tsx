import { useEffect, useState } from 'react'
import { useAuth } from '../services/auth'

export default function Dashboard() {
  const { user, token } = useAuth()
  const [data, setData] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await fetch('/api/secure', { headers: { Authorization: `Bearer ${token}` } })
        if (!mounted) return
        if (!res.ok) throw new Error(await res.text())
        const json = await res.json()
        setData(JSON.stringify(json))
      } catch (err: any) {
        setData('Error al obtener datos: ' + err?.message)
      }
    })()
    return () => { mounted = false }
  }, [token])

  return (
    <div>
      <h2>Dashboard privado</h2>
      <p>Usuario: {user?.email}</p>
      <h4>Demostración de concurrencia</h4>
      <p>El servidor puede manejar peticiones concurrentes; se muestra una petición segura:</p>
      <pre className="bg-light p-3">{data ?? 'Cargando...'}</pre>
      <h4>Excepciones</h4>
      <p>El servidor devuelve errores controlados y el cliente los maneja aquí mostrando mensajes.</p>
    </div>
  )
}
