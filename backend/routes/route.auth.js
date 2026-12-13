import { Router } from 'express';
import { loginAdmin, verifyAdmin } from '../controllers/controller.auth.js';
import { requireAdmin } from '../middleware/middleware.auth.js';

const router = Router();

router.post('/login', loginAdmin);
router.get('/verify', requireAdmin, verifyAdmin);

export default router;
