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

const uploadBannerFields = uploadImage.fields([
  { name: 'image', maxCount: 1 },
  { name: 'mobileImage', maxCount: 1 },
]);

router.get('/', getBanners);
router.post('/', requireAdmin, uploadBannerFields, createBanner);
router.put('/:id', requireAdmin, uploadBannerFields, updateBanner);
router.delete('/:id', requireAdmin, deleteBanner);

export default router;
