import GameService from '../services/games/GameService.js';
import { ValidationError } from '../utils/errors.js';

/**
 * Game Controller
 * Handles HTTP requests for game endpoints
 */

/**
 * Get all available games
 * GET /api/v1/games
 */
export const getGames = async (req, res, next) => {
  try {
    const filters = {
      type: req.query.type,
      state: req.user?.profile?.state,
    };

    const games = await GameService.getAvailableGames(filters);

    res.status(200).json({
      success: true,
      data: {
        games,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get game by ID
 * GET /api/v1/games/:gameId
 */
export const getGameById = async (req, res, next) => {
  try {
    const { gameId } = req.params;
    const userId = req.userId || null;

    const game = await GameService.getGameById(gameId, userId);

    res.status(200).json({
      success: true,
      data: {
        game,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get game draws
 * GET /api/v1/games/:gameId/draws
 */
export const getGameDraws = async (req, res, next) => {
  try {
    const { gameId } = req.params;
    const DrawService = (await import('../services/draws/DrawService.js')).default;

    const filters = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
    };

    const result = await DrawService.getDrawsByGame(gameId, filters);

    res.status(200).json({
      success: true,
      data: {
        draws: result.draws,
        pagination: result.pagination,
      },
    });
  } catch (error) {
    next(error);
  }
};

