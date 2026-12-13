import { Router } from 'express';
import {
  getInstaPosts,
  createInstaPost,
  deleteInstaPost,
} from '../controllers/controller.insta.js';
import { requireAdmin } from '../middleware/middleware.auth.js';
import { uploadImage } from '../middleware/middleware.upload.js';

const router = Router();

router.get('/', getInstaPosts);
router.post('/', requireAdmin, uploadImage.single('image'), createInstaPost);
router.delete('/:id', requireAdmin, deleteInstaPost);

export default router;
