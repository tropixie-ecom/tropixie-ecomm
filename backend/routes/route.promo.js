import { Router } from 'express';
import {
  createPromoCode,
  deletePromoCode,
  getPromoCodes,
  updatePromoCode,
  validatePromoCode,
} from '../controllers/controller.promo.js';
import { requireAdmin } from '../middleware/middleware.auth.js';

const router = Router();

router.post('/validate', validatePromoCode);
router.get('/', requireAdmin, getPromoCodes);
router.post('/', requireAdmin, createPromoCode);
router.put('/:id', requireAdmin, updatePromoCode);
router.delete('/:id', requireAdmin, deletePromoCode);

export default router;
