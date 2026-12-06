import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Redirige /api al backend de Express (evita errores de CORS en desarrollo)
  server: { proxy: { '/api': 'http://localhost:3000' } },
})
