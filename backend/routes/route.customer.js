import { Router } from 'express';
import {
  getCustomerProfile,
  sendOtp,
  updateCustomerProfile,
  verifyOtp,
} from '../controllers/controller.customer.js';
import { requireCustomer } from '../middleware/middleware.auth.js';

const router = Router();

router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.get('/me', requireCustomer, getCustomerProfile);
router.put('/me', requireCustomer, updateCustomerProfile);

export default router;
