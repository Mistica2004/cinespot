import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/registro', async (req, res, next) => {
  try {
    const nombre = typeof req.body?.nombre === 'string' ? req.body.nombre.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!nombre || !email || !password) {
      return res.status(400).json({
        error: 'Los campos nombre, email y password son obligatorios'
      });
    }

    if (nombre.length > 100) {
      return res.status(400).json({
        error: 'El nombre no puede exceder 100 caracteres'
      });
    }

    if (!EMAIL_REGEX.test(email) || email.length > 150) {
      return res.status(400).json({
        error: 'El formato del correo electrónico no es válido'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: 'La contraseña debe tener al menos 6 caracteres'
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      'INSERT INTO usuarios (nombre, email, password_hash) VALUES (?, ?, ?)',
      [nombre, email, passwordHash]
    );

    return res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: {
        id: result.insertId,
        nombre,
        email
      }
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: 'Ya existe un usuario registrado con ese correo electrónico'
      });
    }
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({
        error: 'Los campos email y password son obligatorios'
      });
    }

    const [rows] = await pool.execute(
      'SELECT id, nombre, email, password_hash, creado_en FROM usuarios WHERE email = ? LIMIT 1',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        error: 'Credenciales inválidas'
      });
    }

    const usuario = rows[0];
    const passwordOk = await bcrypt.compare(password, usuario.password_hash);

    if (!passwordOk) {
      return res.status(401).json({
        error: 'Credenciales inválidas'
      });
    }

    return res.json({
      mensaje: 'Inicio de sesión exitoso',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        creado_en: usuario.creado_en
      }
    });
  } catch (err) {
    return next(err);
  }
});

export default router;