import express from 'express';
import { getDrawById, getUpcomingDraws } from '../controllers/drawController.js';
import { optionalAuth } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * Draw Routes
 * Base path: /api/v1/draws
 */

// Public routes
router.get('/upcoming', optionalAuth, getUpcomingDraws);
router.get('/:drawId', optionalAuth, getDrawById);

export default router;

