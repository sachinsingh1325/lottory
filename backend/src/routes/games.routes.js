import express from 'express';
import { getGames, getGameById, getGameDraws } from '../controllers/gameController.js';
import { optionalAuth } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * Game Routes
 * Base path: /api/v1/games
 */

// Public routes (optional auth for personalized results)
router.get('/', optionalAuth, getGames);
router.get('/:gameId', optionalAuth, getGameById);
router.get('/:gameId/draws', optionalAuth, getGameDraws);

export default router;

