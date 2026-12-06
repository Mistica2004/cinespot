import { Router } from 'express';
import { requireUsuario } from '../middlewares/auth.js';
import {
  listarFavoritos,
  agregarFavorito,
  eliminarFavorito
} from '../controllers/favoritos.controller.js';

const router = Router();

router.use(requireUsuario);

router.get('/', listarFavoritos);
router.post('/', agregarFavorito);
router.delete('/:contenidoId', eliminarFavorito);

export default router;