import { useEffect, useState } from 'react'
import { api } from '../api'

const opciones = [
  { valor: 'individual', etiqueta: 'Comprar' },
  { valor: 'mensual', etiqueta: 'Membresía mensual' },
  { valor: 'anual', etiqueta: 'Membresía anual' },
]

function DetalleModal({ item, esFavorito, onToggleFav, onCerrar, usuario, onSesionExpirada }) {
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  useEffect(() => {
    const cerrarConEsc = (e) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', cerrarConEsc)
    return () => window.removeEventListener('keydown', cerrarConEsc)
  }, [onCerrar])

  const comprar = async (tipoCompra) => {
    setCargando(true)
    setMensaje('')
    try {
      await api('/compras', { method: 'POST', body: { contenidoId: item.id, tipoCompra } })
      setMensaje('¡Compra simulada realizada!')
    } catch (err) {
      if (err.status === 401) onSesionExpirada()
      else setMensaje(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="overlay" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="cerrar" onClick={onCerrar} aria-label="Cerrar">✕</button>
        <h2>{item.titulo}</h2>
        <p className="meta">
          {item.tipo === 'pelicula' ? 'Película' : 'Serie'} · {item.genero} · {item.anio} ·{' '}
          {item.tipo === 'pelicula' ? item.duracion : `${item.temporadas} temporadas`}
        </p>
        <p>{item.sinopsis}</p>
        <button
          className={`btn-fav ${esFavorito ? 'activo' : ''}`}
          onClick={() => onToggleFav(item.id)}
        >
          {esFavorito ? '♥ Quitar de favoritos' : '♡ Agregar a favoritos'}
        </button>

        <div className="compra">
          {usuario ? (
            opciones.map((o) => (
              <button key={o.valor} disabled={cargando} onClick={() => comprar(o.valor)}>
                {o.etiqueta}
              </button>
            ))
          ) : (
            <p className="meta">Inicia sesión para comprar.</p>
          )}
          {mensaje && <p className="meta">{mensaje}</p>}
        </div>
      </div>
    </div>
  )
}

export default DetalleModal
