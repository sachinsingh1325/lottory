import express from 'express';
import {
  register,
  sendOTP,
  verifyOTP,
  refreshToken,
  getCurrentUser,
  updateProfile,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authLimiter, otpLimiter } from '../middleware/rateLimiter.middleware.js';

const router = express.Router();

/**
 * Authentication Routes
 * Base path: /api/v1/auth
 */

// Public routes
router.post('/register', authLimiter, register);
router.post('/send-otp', otpLimiter, sendOTP);
router.post('/verify-otp', authLimiter, verifyOTP);
router.post('/refresh', refreshToken);

// Protected routes (require authentication)
router.get('/me', authenticate, getCurrentUser);
router.put('/profile', authenticate, updateProfile);

export default router;

