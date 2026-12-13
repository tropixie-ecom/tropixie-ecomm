import { Router } from 'express';
import {
  createInquiry,
  getPublicInvoice,
  getInquiries,
  getDueReminders,
  updateInquiry,
  deleteInquiry,
} from '../controllers/controller.inquiry.js';
import { optionalCustomerAuth, requireAdmin } from '../middleware/middleware.auth.js';

const router = Router();

router.post('/', optionalCustomerAuth, createInquiry);
router.get('/invoice/:invoiceNumber', getPublicInvoice);
router.get('/', requireAdmin, getInquiries);
router.get('/due-reminders', requireAdmin, getDueReminders);
router.patch('/:id', requireAdmin, updateInquiry);
router.delete('/:id', requireAdmin, deleteInquiry);

export default router;
