import express from 'express';
import {
  updateOrderStatus,
  getAllOrders,
  updateItemAvailability,
  createCategory,
  createItem,
  sendSpecialEmails // ✅ add this
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect, authorize('admin'));

router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.put('/items/:id/availability', updateItemAvailability);
router.post('/categories', createCategory);
router.post('/items', createItem);
router.post('/send-special-emails', sendSpecialEmails); // ✅ now defined

export default router;
