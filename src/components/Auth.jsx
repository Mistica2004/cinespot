import { useState } from 'react'
import { api } from '../api'

function Auth({ onEntrar }) {
  const [registro, setRegistro] = useState(false)
  const [form, setForm] = useState({ nombre: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    setError('')
    if (registro && !form.nombre.trim()) return setError('Escribe tu nombre.')
    if (!/\S+@\S+\.\S+/.test(form.email)) return setError('Correo no válido.')
    if (form.password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.')
    setCargando(true)
    try {
      const data = await api(registro ? '/registro' : '/login', { method: 'POST', body: form })
      onEntrar(data.token, data.usuario)
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <form className="auth" onSubmit={enviar}>
      <h2>{registro ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
      {registro && (
        <input name="nombre" placeholder="Nombre" value={form.nombre} onChange={cambiar} />
      )}
      <input name="email" type="email" placeholder="Correo" value={form.email} onChange={cambiar} />
      <input name="password" type="password" placeholder="Contraseña" value={form.password} onChange={cambiar} />
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={cargando}>
        {cargando ? 'Enviando...' : registro ? 'Registrarme' : 'Entrar'}
      </button>
      <button type="button" className="link" onClick={() => { setRegistro(!registro); setError('') }}>
        {registro ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate'}
      </button>
    </form>
  )
}

export default Auth
