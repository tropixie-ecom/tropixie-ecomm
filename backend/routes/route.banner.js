import { Router } from 'express';
import {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} from '../controllers/controller.banner.js';
import { requireAdmin } from '../middleware/middleware.auth.js';
import { uploadImage } from '../middleware/middleware.upload.js';

const router = Router();

router.get('/', getBanners);
router.post('/', requireAdmin, uploadImage.single('image'), createBanner);
router.put('/:id', requireAdmin, uploadImage.single('image'), updateBanner);
router.delete('/:id', requireAdmin, deleteBanner);

export default router;
