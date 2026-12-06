import { useEffect, useState } from 'react'
import { api } from '../api'

function Historial({ onSesionExpirada }) {
  const [compras, setCompras] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/compras')
      .then(setCompras)
      .catch((err) => (err.status === 401 ? onSesionExpirada() : setError(err.message)))
  }, [onSesionExpirada])

  if (error) return <p className="error">{error}</p>
  if (!compras) return <p className="vacio">Cargando historial...</p>
  if (compras.length === 0) return <p className="vacio">Aún no tienes compras.</p>

  return (
    <section className="historial">
      <h2>Mis compras</h2>
      <table>
        <thead>
          <tr><th>Título</th><th>Tipo</th><th>Precio</th><th>Fecha</th></tr>
        </thead>
        <tbody>
          {compras.map((c) => (
            <tr key={c.id}>
              <td>{c.titulo}</td>
              <td>{c.tipo_compra}</td>
              <td>${c.precio}</td>
              <td>{new Date(c.fecha).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

export default Historial
