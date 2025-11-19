import express from 'express';
import {
	register,
	login,
	getProfile,
	updateProfile,
	addAddress,
	forgotPassword,
	resetPassword
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { loginLimiterMiddleware } from '../middleware/loginLimiter.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', loginLimiterMiddleware, login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/address', protect, addAddress);

export default router;
