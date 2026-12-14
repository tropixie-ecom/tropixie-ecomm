import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/controller.product.js';
import {
  createProductReview,
  deleteProductReview,
  getProductReviews,
} from '../controllers/controller.productReview.js';
import {
  optionalCustomerAuth,
  requireAdmin,
  requireCustomer,
} from '../middleware/middleware.auth.js';
import { uploadImage } from '../middleware/middleware.upload.js';

const router = Router();

const productUploads = uploadImage.fields([
  { name: 'image', maxCount: 1 },
  { name: 'sideImages', maxCount: 3 },
]);

router.get('/', getProducts);
router.get('/:id/reviews', getProductReviews);
router.post('/:id/reviews', requireCustomer, createProductReview);
router.delete(
  '/:id/reviews/:reviewId',
  optionalCustomerAuth,
  (req, res, next) => {
    if (req.customer) return next();
    return requireAdmin(req, res, next);
  },
  deleteProductReview
);
router.get('/:id', getProductById);
router.post('/', requireAdmin, productUploads, createProduct);
router.put('/:id', requireAdmin, productUploads, updateProduct);
router.delete('/:id', requireAdmin, deleteProduct);

export default router;
