import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/controller.settings.js';
import { requireAdmin } from '../middleware/middleware.auth.js';
import { uploadImage } from '../middleware/middleware.upload.js';

const router = Router();

router.get('/', getSettings);
router.put('/', requireAdmin, uploadImage.single('offerImage'), updateSettings);

export default router;
