function Header({ vista, setVista, totalFavs, usuario, onSalir }) {
  const boton = (v, texto) => (
    <button className={vista === v ? 'activo' : ''} onClick={() => setVista(v)}>
      {texto}
    </button>
  )

  return (
    <header className="header">
      <h1>CineSpot</h1>
      <nav>
        {boton('catalogo', 'Catálogo')}
        {boton('favoritos', `Favoritos (${totalFavs})`)}
        {usuario ? (
          <>
            {boton('historial', 'Historial')}
            <span className="usuario">Hola, {usuario.nombre}</span>
            <button onClick={onSalir}>Cerrar sesión</button>
          </>
        ) : (
          boton('auth', 'Iniciar sesión')
        )}
      </nav>
    </header>
  )
}

export default Header
