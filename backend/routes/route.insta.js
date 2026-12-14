import { Router } from 'express';
import {
  getInstaPosts,
  createInstaPost,
  deleteInstaPost,
} from '../controllers/controller.insta.js';
import { requireAdmin } from '../middleware/middleware.auth.js';

const router = Router();

router.get('/', getInstaPosts);
router.post('/', requireAdmin, createInstaPost);
router.delete('/:id', requireAdmin, deleteInstaPost);

export default router;
