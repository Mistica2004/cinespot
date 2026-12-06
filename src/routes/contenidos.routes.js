import { Router } from 'express';
import {
  listarContenidos,
  obtenerContenidoPorId
} from '../controllers/contenidos.controller.js';

const router = Router();

router.get('/', listarContenidos);
router.get('/:id', obtenerContenidoPorId);

export default router;