import express from 'express';
import {
  getBalance,
  deposit,
  withdraw,
  getTransactions,
  paymentCallback,
} from '../controllers/walletController.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { paymentLimiter } from '../middleware/rateLimiter.middleware.js';

const router = express.Router();

/**
 * Wallet Routes
 * Base path: /api/v1/wallet
 */

// All routes require authentication
router.use(authenticate);

// Wallet operations
router.get('/balance', getBalance);
router.get('/transactions', getTransactions);

// Payment operations (with rate limiting)
router.post('/deposit', paymentLimiter, deposit);
router.post('/withdraw', paymentLimiter, withdraw);

// Payment gateway webhook (no auth required, verified by signature)
router.post('/payment-callback', paymentCallback);

export default router;

