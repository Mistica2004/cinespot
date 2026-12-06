import { pool } from '../db.js';

export async function listarPlanes(_req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT id, clave, nombre, precio, duracion_meses FROM planes ORDER BY id ASC'
    );
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function crearCompra(req, res, next) {
  const usuarioId = req.userId;
  const rawContenidoId = req.body?.contenidoId ?? req.body?.contenido_id ?? null;
  const rawPlanId = req.body?.planId ?? req.body?.plan_id ?? null;

  const tieneContenido = rawContenidoId !== null && rawContenidoId !== undefined && String(rawContenidoId).trim() !== '';
  const tienePlan = rawPlanId !== null && rawPlanId !== undefined && String(rawPlanId).trim() !== '';

  if ((tieneContenido && tienePlan) || (!tieneContenido && !tienePlan)) {
    return res.status(400).json({
      error: 'Debes enviar exactamente uno: contenidoId (compra individual) o planId (membresía)'
    });
  }

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    if (tieneContenido) {
      const contenidoId = Number(rawContenidoId);
      if (!Number.isInteger(contenidoId) || contenidoId <= 0) {
        await conn.rollback();
        return res.status(400).json({ error: 'contenidoId debe ser un entero positivo' });
      }

      const [[contenido]] = await conn.execute(
        'SELECT id, titulo, precio FROM contenidos WHERE id = ? LIMIT 1',
        [contenidoId]
      );

      if (!contenido) {
        await conn.rollback();
        return res.status(404).json({ error: 'Contenido no encontrado' });
      }

      const [result] = await conn.execute(
        'INSERT INTO compras (usuario_id, contenido_id, precio) VALUES (?, ?, ?)',
        [usuarioId, contenido.id, contenido.precio]
      );

      await conn.commit();
      return res.status(201).json({
        mensaje: 'Compra individual registrada',
        compra: {
          id: result.insertId,
          usuario_id: usuarioId,
          contenido_id: contenido.id,
          titulo: contenido.titulo,
          precio: contenido.precio,
          tipo_compra: 'individual'
        }
      });
    }

    const planId = Number(rawPlanId);
    if (!Number.isInteger(planId) || planId <= 0) {
      await conn.rollback();
      return res.status(400).json({ error: 'planId debe ser un entero positivo' });
    }

    const [[plan]] = await conn.execute(
      'SELECT id, clave, nombre, precio, duracion_meses FROM planes WHERE id = ? LIMIT 1',
      [planId]
    );

    if (!plan) {
      await conn.rollback();
      return res.status(404).json({ error: 'Plan no encontrado' });
    }

    const [result] = await conn.execute(
      `INSERT INTO compras (usuario_id, plan_id, precio, vigente_hasta)
       VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MONTH))`,
      [usuarioId, plan.id, plan.precio, plan.duracion_meses]
    );

    const [[compraCreada]] = await conn.execute(
      'SELECT id, usuario_id, plan_id, precio, fecha, vigente_hasta FROM compras WHERE id = ? LIMIT 1',
      [result.insertId]
    );

    await conn.commit();
    return res.status(201).json({
      mensaje: 'Membresía adquirida correctamente',
      compra: {
        ...compraCreada,
        titulo: plan.nombre,
        tipo_compra: plan.clave
      }
    });
  } catch (err) {
    if (conn) {
      try {
        await conn.rollback();
      } catch {
        // Ignorar fallo secundario en rollback
      }
    }

    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: 'Ya cuentas con una compra registrada para este contenido'
      });
    }

    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        error: 'El usuario, contenido o plan referenciado no existe'
      });
    }

    return next(err);
  } finally {
    if (conn) {
      conn.release();
    }
  }
}

export async function obtenerHistorial(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT id, usuario_id, titulo, tipo_compra, precio, fecha, vigente_hasta
       FROM vista_historial
       WHERE usuario_id = ?
       ORDER BY fecha DESC, id DESC`,
      [req.userId]
    );

    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}