import { pool } from '../db.js';

export async function listarFavoritos(req, res, next) {
  try {
    const usuarioId = req.usuario.id;

    const [rows] = await pool.execute(
      `SELECT vc.*, f.creado_en
       FROM favoritos f
       JOIN vista_catalogo vc ON vc.id = f.contenido_id
       WHERE f.usuario_id = ?
       ORDER BY f.creado_en DESC`,
      [usuarioId]
    );

    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function agregarFavorito(req, res, next) {
  try {
    const usuarioId = req.usuario.id;
    const rawContenidoId = req.body?.contenidoId ?? req.body?.contenido_id;
    const contenidoId = Number(rawContenidoId);

    if (!Number.isInteger(contenidoId) || contenidoId <= 0) {
      return res.status(400).json({ error: 'El campo contenidoId debe ser un entero positivo' });
    }

    const [[contenido]] = await pool.execute(
      'SELECT id FROM contenidos WHERE id = ?',
      [contenidoId]
    );

    if (!contenido) {
      return res.status(404).json({ error: 'El contenido indicado no existe' });
    }

    await pool.execute(
      'INSERT INTO favoritos (usuario_id, contenido_id) VALUES (?, ?)',
      [usuarioId, contenidoId]
    );

    return res.status(201).json({
      mensaje: 'Agregado a favoritos',
      usuario_id: usuarioId,
      contenido_id: contenidoId
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Este contenido ya está en tus favoritos' });
    }
    return next(err);
  }
}

export async function eliminarFavorito(req, res, next) {
  try {
    const usuarioId = req.usuario.id;
    const contenidoId = Number(req.params.contenidoId);

    if (!Number.isInteger(contenidoId) || contenidoId <= 0) {
      return res.status(400).json({ error: 'ID de contenido inválido' });
    }

    const [result] = await pool.execute(
      'DELETE FROM favoritos WHERE usuario_id = ? AND contenido_id = ?',
      [usuarioId, contenidoId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'El favorito no existe para este usuario' });
    }

    return res.json({
      mensaje: 'Eliminado de favoritos',
      usuario_id: usuarioId,
      contenido_id: contenidoId
    });
  } catch (err) {
    return next(err);
  }
}