import Game from '../../models/Game.js';
import GeoRestrictionService from '../compliance/GeoRestrictionService.js';
import { GAME_STATUS, GAME_TYPES } from '../../utils/constants.js';
import { NotFoundError, ValidationError } from '../../utils/errors.js';
import logger from '../../utils/logger.js';

/**
 * Game Service
 * Handles game CRUD operations and availability checks
 */
class GameService {
  /**
   * Get all available games
   */
  async getAvailableGames(filters = {}) {
    const { type, state } = filters;

    const query = { status: GAME_STATUS.ACTIVE };
    if (type) {
      query.type = type;
    }

    let games = await Game.find(query).sort({ createdAt: -1 });

    // Filter by state if provided
    if (state) {
      const availableGames = [];
      for (const game of games) {
        const availability = await GeoRestrictionService.isGameAvailableInState(
          game._id,
          state
        );
        if (availability.available) {
          availableGames.push(game);
        }
      }
      games = availableGames;
    }

    // Enrich with next draw info
    const enrichedGames = games.map(game => {
      const gameObj = game.toObject();
      gameObj.nextDraw = game.getNextDrawDateTime();
      return gameObj;
    });

    return enrichedGames;
  }

  /**
   * Get game by ID
   */
  async getGameById(gameId, userId = null) {
    const game = await Game.findById(gameId);

    if (!game) {
      throw new NotFoundError('Game');
    }

    const gameObj = game.toObject();

    // Add next draw info
    gameObj.nextDraw = game.getNextDrawDateTime();

    // Check availability if user provided
    if (userId) {
      const User = (await import('../../models/User.js')).default;
      const user = await User.findById(userId);
      if (user) {
        const availability = await GeoRestrictionService.isGameAvailableInState(
          gameId,
          user.profile.state
        );
        gameObj.available = availability.available;
        if (!availability.available) {
          gameObj.availabilityReason = availability.reason;
        }
      }
    }

    // Get recent draws
    const DrawResult = (await import('../../models/DrawResult.js')).default;
    const recentDraws = await DrawResult.find({ gameId })
      .sort({ drawDate: -1 })
      .limit(5)
      .select('drawNumber winningNumbers drawDate');

    gameObj.recentDraws = recentDraws;

    return gameObj;
  }

  /**
   * Create new game (Admin only)
   */
  async createGame(gameData, adminId) {
    try {
      const {
        name,
        type,
        ticketPrice,
        maxTicketsPerUser,
        drawTime,
        drawDay,
        drawDate,
        prizeDistribution,
        allowedStates,
        isSkillBased,
      } = gameData;

      if (!Object.values(GAME_TYPES).includes(type)) {
        throw new ValidationError('Invalid game type');
      }

      const game = new Game({
        name,
        type,
        status: GAME_STATUS.DRAFT,
        config: {
          ticketPrice: ticketPrice * 100, // Convert to paise
          maxTicketsPerUser: maxTicketsPerUser || 10,
          drawTime,
          drawDay,
          drawDate,
          prizeDistribution: prizeDistribution || [],
          autoCloseBeforeDraw: 30,
        },
        allowedStates: allowedStates || [],
        isSkillBased: isSkillBased || false,
        createdBy: adminId,
      });

      await game.save();

      logger.info(`Game created: ${name} by admin ${adminId}`);

      return game;
    } catch (error) {
      logger.error('Create game error:', error);
      throw error;
    }
  }

  /**
   * Update game (Admin only)
   */
  async updateGame(gameId, updateData, adminId) {
    try {
      const game = await Game.findById(gameId);
      if (!game) {
        throw new NotFoundError('Game');
      }

      // Update allowed fields
      if (updateData.name) game.name = updateData.name;
      if (updateData.status) game.status = updateData.status;
      if (updateData.config) {
        game.config = { ...game.config, ...updateData.config };
        // Convert ticket price to paise if provided
        if (updateData.config.ticketPrice) {
          game.config.ticketPrice = updateData.config.ticketPrice * 100;
        }
      }
      if (updateData.allowedStates) game.allowedStates = updateData.allowedStates;
      if (updateData.isSkillBased !== undefined) game.isSkillBased = updateData.isSkillBased;

      await game.save();

      logger.info(`Game updated: ${gameId} by admin ${adminId}`);

      return game;
    } catch (error) {
      logger.error('Update game error:', error);
      throw error;
    }
  }

  /**
   * Delete game (Admin only)
   */
  async deleteGame(gameId, adminId) {
    try {
      const game = await Game.findById(gameId);
      if (!game) {
        throw new NotFoundError('Game');
      }

      // Check if game has active tickets
      const Ticket = (await import('../../models/Ticket.js')).default;
      const activeTickets = await Ticket.countDocuments({
        gameId,
        status: 'active',
      });

      if (activeTickets > 0) {
        throw new ValidationError('Cannot delete game with active tickets');
      }

      await Game.findByIdAndDelete(gameId);

      logger.info(`Game deleted: ${gameId} by admin ${adminId}`);

      return { success: true };
    } catch (error) {
      logger.error('Delete game error:', error);
      throw error;
    }
  }
}

export default new GameService();

