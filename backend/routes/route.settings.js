import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/controller.settings.js';
import { requireAdmin } from '../middleware/middleware.auth.js';

const router = Router();

router.get('/', getSettings);
router.put('/', requireAdmin, updateSettings);

export default router;
