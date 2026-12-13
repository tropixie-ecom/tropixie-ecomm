import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/controller.product.js';
import { requireAdmin } from '../middleware/middleware.auth.js';
import { uploadImage } from '../middleware/middleware.upload.js';

const router = Router();

const productUploads = uploadImage.fields([
  { name: 'image', maxCount: 1 },
  { name: 'sideImages', maxCount: 3 },
]);

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', requireAdmin, productUploads, createProduct);
router.put('/:id', requireAdmin, productUploads, updateProduct);
router.delete('/:id', requireAdmin, deleteProduct);

export default router;
