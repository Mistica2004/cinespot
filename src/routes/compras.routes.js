import { Router } from 'express';
import { authUser } from '../middlewares/authUser.js';
import {
  listarPlanes,
  crearCompra,
  obtenerHistorial
} from '../controllers/compras.controller.js';

const router = Router();

router.get('/planes', listarPlanes);
router.post('/compras', authUser, crearCompra);
router.get('/compras/historial', authUser, obtenerHistorial);
router.get('/compras', authUser, obtenerHistorial);

export default router;