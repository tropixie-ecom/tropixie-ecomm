import { Router } from 'express';
import {
  getReviews,
  createReview,
  deleteReview,
} from '../controllers/controller.review.js';
import { requireAdmin } from '../middleware/middleware.auth.js';
import { uploadImage } from '../middleware/middleware.upload.js';

const router = Router();

router.get('/', getReviews);
router.post('/', requireAdmin, uploadImage.single('image'), createReview);
router.delete('/:id', requireAdmin, deleteReview);

export default router;
