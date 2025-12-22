import StateRule from '../../models/StateRule.js';
import Game from '../../models/Game.js';
import { NotFoundError, GameNotAvailableError } from '../../utils/errors.js';
import logger from '../../utils/logger.js';

/**
 * Geo Restriction Service
 * Handles state-based access control and game availability
 */
class GeoRestrictionService {
  /**
   * Get state rule by state code
   */
  async getStateRule(stateCode) {
    try {
      const stateRule = await StateRule.findOne({
        stateCode: stateCode.toUpperCase(),
      });

      return stateRule;
    } catch (error) {
      logger.error('Get state rule error:', error);
      return null;
    }
  }

  /**
   * Check if state is allowed
   */
  async isStateAllowed(stateCode) {
    try {
      const stateRule = await this.getStateRule(stateCode);

      if (!stateRule) {
        // If no rule exists, default to not allowed (strict mode)
        return false;
      }

      return stateRule.isAllowed && stateRule.legalCompliance.complianceStatus === 'compliant';
    } catch (error) {
      logger.error('Check state allowed error:', error);
      return false;
    }
  }

  /**
   * Check if game is available in state
   */
  async isGameAvailableInState(gameId, stateCode) {
    try {
      const game = await Game.findById(gameId);

      if (!game) {
        throw new NotFoundError('Game');
      }

      // Check state rule
      const stateRule = await this.getStateRule(stateCode);

      if (!stateRule || !stateRule.isAllowed) {
        return {
          available: false,
          reason: `Gaming not allowed in ${stateCode}`,
        };
      }

      // Check if game type is allowed in state
      if (!stateRule.isGameTypeAllowed(game.type)) {
        return {
          available: false,
          reason: `${game.type} games not allowed in ${stateCode}`,
        };
      }

      // Check game's allowed/blocked states
      if (game.blockedStates.includes(stateCode.toUpperCase())) {
        return {
          available: false,
          reason: 'Game not available in your state',
        };
      }

      if (game.allowedStates.length > 0 && !game.allowedStates.includes(stateCode.toUpperCase())) {
        return {
          available: false,
          reason: 'Game not available in your state',
        };
      }

      return {
        available: true,
      };
    } catch (error) {
      logger.error('Check game availability error:', error);
      return {
        available: false,
        reason: 'Error checking game availability',
      };
    }
  }

  /**
   * Get available games for state
   */
  async getAvailableGamesForState(stateCode) {
    try {
      const stateRule = await this.getStateRule(stateCode);

      if (!stateRule || !stateRule.isAllowed) {
        return [];
      }

      // Get all active games
      const allGames = await Game.find({ status: 'active' });

      // Filter games available in state
      const availableGames = [];

      for (const game of allGames) {
        const availability = await this.isGameAvailableInState(game._id, stateCode);
        if (availability.available) {
          availableGames.push(game);
        }
      }

      return availableGames;
    } catch (error) {
      logger.error('Get available games error:', error);
      return [];
    }
  }

  /**
   * Get state restrictions
   */
  async getStateRestrictions(stateCode) {
    try {
      const stateRule = await this.getStateRule(stateCode);

      if (!stateRule) {
        return {
          isAllowed: false,
          restrictions: {
            minAge: 18,
            requireKYC: true,
          },
        };
      }

      return {
        isAllowed: stateRule.isAllowed,
        allowedGameTypes: stateRule.allowedGameTypes,
        restrictions: stateRule.restrictions,
        compliance: stateRule.legalCompliance,
      };
    } catch (error) {
      logger.error('Get state restrictions error:', error);
      return {
        isAllowed: false,
        restrictions: {
          minAge: 18,
          requireKYC: true,
        },
      };
    }
  }
}

export default new GeoRestrictionService();

