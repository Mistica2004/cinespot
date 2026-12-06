import { useState, useEffect, useCallback } from 'react'
import { api } from './api'
import Header from './components/Header'
import Filtros from './components/Filtros'
import ListaContenido from './components/ListaContenido'
import DetalleModal from './components/DetalleModal'
import Auth from './components/Auth'
import Historial from './components/Historial'

function App() {
  const [vista, setVista] = useState('catalogo')
  const [busqueda, setBusqueda] = useState('')
  const [tipo, setTipo] = useState('todos')
  const [genero, setGenero] = useState('todos')
  const [seleccionado, setSeleccionado] = useState(null)
  const [catalogo, setCatalogo] = useState([])
  const [generos, setGeneros] = useState(['todos'])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('usuario')) || null
    } catch {
      return null
    }
  })
  const [favoritos, setFavoritos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('favoritos')) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('favoritos', JSON.stringify(favoritos))
  }, [favoritos])

  // Carga el catálogo desde el backend (con búsqueda/filtros)
  useEffect(() => {
    const params = new URLSearchParams()
    if (busqueda) params.set('q', busqueda)
    if (tipo !== 'todos') params.set('tipo', tipo)
    if (genero !== 'todos') params.set('genero', genero)
    const sinFiltros = params.toString() === ''

    const timer = setTimeout(() => {
      setCargando(true)
      api(`/catalogo?${params}`)
        .then((data) => {
          setCatalogo(data)
          setError('')
          if (sinFiltros) setGeneros(['todos', ...new Set(data.map((i) => i.genero))])
        })
        .catch((err) => setError(err.message))
        .finally(() => setCargando(false))
    }, 300)
    return () => clearTimeout(timer)
  }, [busqueda, tipo, genero])

  const entrar = (token, user) => {
    localStorage.setItem('token', token)
    localStorage.setItem('usuario', JSON.stringify(user))
    setUsuario(user)
    setVista('catalogo')
  }

  const salir = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
    setSeleccionado(null)
    setVista('auth')
  }, [])

  const toggleFav = (id) => {
    setFavoritos((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    )
  }

  const visibles =
    vista === 'favoritos' ? catalogo.filter((i) => favoritos.includes(i.id)) : catalogo
  const hayCatalogo = vista === 'catalogo' || vista === 'favoritos'

  return (
    <div className="app">
      <Header
        vista={vista}
        setVista={setVista}
        totalFavs={favoritos.length}
        usuario={usuario}
        onSalir={salir}
      />

      {vista === 'auth' && <Auth onEntrar={entrar} />}
      {vista === 'historial' && usuario && <Historial onSesionExpirada={salir} />}

      {hayCatalogo && (
        <>
          <Filtros
            busqueda={busqueda}
            setBusqueda={setBusqueda}
            tipo={tipo}
            setTipo={setTipo}
            genero={genero}
            setGenero={setGenero}
            generos={generos}
          />
          {error ? (
            <p className="error">No se pudo conectar con el servidor: {error}</p>
          ) : cargando ? (
            <p className="vacio">Cargando...</p>
          ) : (
            <ListaContenido
              items={visibles}
              favoritos={favoritos}
              onSeleccionar={setSeleccionado}
              onToggleFav={toggleFav}
              mensajeVacio={
                vista === 'favoritos'
                  ? 'Aún no tienes favoritos. Marca algunos con el corazón.'
                  : 'No se encontraron resultados.'
              }
            />
          )}
        </>
      )}

      {seleccionado && (
        <DetalleModal
          item={seleccionado}
          esFavorito={favoritos.includes(seleccionado.id)}
          onToggleFav={toggleFav}
          onCerrar={() => setSeleccionado(null)}
          usuario={usuario}
          onSesionExpirada={salir}
        />
      )}
    </div>
  )
}

export default App
