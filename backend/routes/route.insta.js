import { Router } from 'express';
import {
  getInstaPosts,
  createInstaPost,
  deleteInstaPost,
} from '../controllers/controller.insta.js';
import { requireAdmin } from '../middleware/middleware.auth.js';
import { uploadMedia } from '../middleware/middleware.upload.js';

const router = Router();

const reelUploads = uploadMedia.fields([
  { name: 'image', maxCount: 1 },
  { name: 'video', maxCount: 1 },
]);

router.get('/', getInstaPosts);
router.post('/', requireAdmin, reelUploads, createInstaPost);
router.delete('/:id', requireAdmin, deleteInstaPost);

export default router;
