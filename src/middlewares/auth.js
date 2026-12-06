import { pool } from '../db.js';

export async function requireUsuario(req, res, next) {
  try {
    const rawId = req.header('x-user-id');
    const usuarioId = Number(rawId);

    if (!rawId || !Number.isInteger(usuarioId) || usuarioId <= 0) {
      return res.status(401).json({
        error: 'Se requiere una cabecera x-user-id válida para acceder a favoritos'
      });
    }

    const [[usuario]] = await pool.execute(
      'SELECT id, nombre, email FROM usuarios WHERE id = ?',
      [usuarioId]
    );

    if (!usuario) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    req.usuario = usuario;
    return next();
  } catch (err) {
    return next(err);
  }
}