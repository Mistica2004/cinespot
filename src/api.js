const API = '/api'

export async function api(ruta, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token')
  const res = await fetch(API + ruta, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.mensaje || 'Error del servidor')
    err.status = res.status
    throw err
  }
  return data
}
