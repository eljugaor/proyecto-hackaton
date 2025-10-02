import { Link } from 'react-router-dom'
import reactLogo from '../assets/react.svg'

export default function Home() {
  return (
    <div>
      <h1>Líneas de Profundización de Sistemas</h1>
      <p className="lead">Página de ejemplo que explica lineas de profundización, uso de APIs, IA y frameworks.</p>

      <div className="row">
        <div className="col-md-6">
          <h3>Ejemplos de código</h3>
          <pre><code>{`// ES8 async/await
async function ejemplo() {
  const res = await fetch('/api/hello')
  return res.json()
}`}</code></pre>
        </div>
        <div className="col-md-6">
          <h3>Uso de IA y APIs</h3>
          <p>Puedes integrar modelos de lenguaje para generar documentación, ejemplos, y asistentes.</p>
          <img src={reactLogo} alt="react" style={{height:120}} />
        </div>
      </div>

      <p className="mt-3">¿Quieres ver el dashboard privado? <Link to="/login">Inicia sesión</Link></p>
    </div>
  )
}
