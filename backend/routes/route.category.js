import { Router } from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/controller.category.js';
import { requireAdmin } from '../middleware/middleware.auth.js';
import { uploadImage } from '../middleware/middleware.upload.js';

const router = Router();

router.get('/', getCategories);
router.post('/', requireAdmin, uploadImage.single('image'), createCategory);
router.put('/:id', requireAdmin, uploadImage.single('image'), updateCategory);
router.delete('/:id', requireAdmin, deleteCategory);

export default router;
