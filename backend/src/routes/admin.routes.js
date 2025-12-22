import express from 'express';
import {
  getDashboard,
  getUsers,
  getUserDetails,
  toggleUserBlock,
  verifyKYC,
  createGame,
  updateGame,
  deleteGame,
  triggerDraw,
  approveWithdrawal,
  rejectWithdrawal,
  getStateRules,
  updateStateRule,
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { USER_ROLES } from '../utils/constants.js';
import { adminLimiter } from '../middleware/rateLimiter.middleware.js';

const router = express.Router();

/**
 * Admin Routes
 * Base path: /api/v1/admin
 * All routes require admin authentication
 */

router.use(authenticate);
router.use(authorize(USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN));
router.use(adminLimiter);

// Dashboard
router.get('/dashboard', getDashboard);

// User Management
router.get('/users', getUsers);
router.get('/users/:userId', getUserDetails);
router.put('/users/:userId/block', toggleUserBlock);
router.put('/users/:userId/verify-kyc', verifyKYC);

// Game Management
router.post('/games', createGame);
router.put('/games/:gameId', updateGame);
router.delete('/games/:gameId', deleteGame);
router.post('/games/:gameId/draw', triggerDraw);

// Transaction Management
router.put('/transactions/:transactionId/approve', approveWithdrawal);
router.put('/transactions/:transactionId/reject', rejectWithdrawal);

// State Rules
router.get('/state-rules', getStateRules);
router.put('/state-rules/:stateCode', updateStateRule);

export default router;

