import { pool } from '../db.js';

export async function listarContenidos(req, res, next) {
  try {
    const q = req.query.q?.trim() || null;
    const tipo = req.query.tipo?.trim() || null;
    const genero = req.query.genero?.trim() || null;

    if (tipo && !['pelicula', 'serie'].includes(tipo)) {
      return res.status(400).json({ error: 'Parámetro "tipo" inválido (debe ser pelicula o serie)' });
    }

    const [rows] = await pool.execute(
      `SELECT * FROM vista_catalogo
       WHERE (? IS NULL OR titulo LIKE CONCAT('%', ?, '%'))
         AND (? IS NULL OR tipo = ?)
         AND (? IS NULL OR genero = ?)
       ORDER BY id`,
      [q, q, tipo, tipo, genero, genero]
    );

    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function obtenerContenidoPorId(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de contenido inválido' });
    }

    const [[item]] = await pool.execute(
      'SELECT * FROM vista_catalogo WHERE id = ?',
      [id]
    );

    if (!item) {
      return res.status(404).json({ error: 'Contenido no encontrado' });
    }

    return res.json(item);
  } catch (err) {
    return next(err);
  }
}
