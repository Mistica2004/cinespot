import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { pool } from './db.js';
import authRoutes from './routes/auth.routes.js';
import contenidosRoutes from './routes/contenidos.routes.js';
import favoritosRoutes from './routes/favoritos.routes.js';
import comprasRoutes from './routes/compras.routes.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (_req, res, next) => {
  try {
    await pool.query('SELECT 1');
    return res.json({ ok: true, servicio: 'cinespot-backend', bd: 'conectada' });
  } catch (err) {
    return next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/contenidos', contenidosRoutes);
app.use('/api/favoritos', favoritosRoutes);
app.use('/api', comprasRoutes);

app.use((_req, res) => {
  return res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido en el cuerpo de la petición' });
  }

  if (err?.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return res.status(400).json({ error: 'Los datos enviados no cumplen las reglas de la base de datos' });
  }

  console.error('Error en servidor:', err);
  return res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`Servidor CineSpot corriendo en http://localhost:${PORT}`);
});