import User from '../../models/User.js';
import { SPENDING_LIMIT_TYPES } from '../../utils/constants.js';
import { SpendingLimitExceededError } from '../../utils/errors.js';
import logger from '../../utils/logger.js';

/**
 * Spending Limit Service
 * Handles responsible gaming spending limits
 */
class SpendingLimitService {
  /**
   * Check if transaction is allowed within spending limits
   */
  async checkSpendingLimit(userId, amount, limitType = SPENDING_LIMIT_TYPES.DAILY) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      // Check spending limits
      const canMakeTransaction = user.canMakeTransaction(amount, limitType);

      if (!canMakeTransaction.allowed) {
        throw new SpendingLimitExceededError(
          limitType,
          canMakeTransaction.limit,
          canMakeTransaction.currentSpent
        );
      }

      return {
        allowed: true,
        currentSpent: canMakeTransaction.currentSpent,
        limit: canMakeTransaction.limit,
        remaining: canMakeTransaction.limit - canMakeTransaction.currentSpent - amount,
      };
    } catch (error) {
      logger.error('Check spending limit error:', error);
      throw error;
    }
  }

  /**
   * Update spending after transaction
   */
  async updateSpending(userId, amount) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      await user.updateSpending(amount);

      return {
        success: true,
        dailySpent: user.responsibleGaming.currentDailySpent,
        weeklySpent: user.responsibleGaming.currentWeeklySpent,
        monthlySpent: user.responsibleGaming.currentMonthlySpent,
      };
    } catch (error) {
      logger.error('Update spending error:', error);
      throw error;
    }
  }

  /**
   * Get spending limits for user
   */
  async getSpendingLimits(userId) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      return {
        daily: {
          limit: user.responsibleGaming.dailyLimit,
          spent: user.responsibleGaming.currentDailySpent,
          remaining: user.responsibleGaming.dailyLimit - user.responsibleGaming.currentDailySpent,
        },
        weekly: {
          limit: user.responsibleGaming.weeklyLimit,
          spent: user.responsibleGaming.currentWeeklySpent,
          remaining: user.responsibleGaming.weeklyLimit - user.responsibleGaming.currentWeeklySpent,
        },
        monthly: {
          limit: user.responsibleGaming.monthlyLimit,
          spent: user.responsibleGaming.currentMonthlySpent,
          remaining: user.responsibleGaming.monthlyLimit - user.responsibleGaming.currentMonthlySpent,
        },
      };
    } catch (error) {
      logger.error('Get spending limits error:', error);
      throw error;
    }
  }

  /**
   * Reset daily spending (called by cron job)
   */
  async resetDailySpending() {
    try {
      const users = await User.find({
        'responsibleGaming.currentDailySpent': { $gt: 0 },
      });

      let resetCount = 0;

      for (const user of users) {
        const lastReset = new Date(user.responsibleGaming.lastResetDate);
        const today = new Date();
        
        // Reset if last reset was not today
        if (lastReset.toDateString() !== today.toDateString()) {
          await user.resetDailySpending();
          resetCount++;
        }
      }

      logger.info(`Daily spending reset for ${resetCount} users`);

      return {
        success: true,
        resetCount,
      };
    } catch (error) {
      logger.error('Reset daily spending error:', error);
      throw error;
    }
  }

  /**
   * Reset weekly spending (called by cron job)
   */
  async resetWeeklySpending() {
    try {
      const users = await User.find({
        'responsibleGaming.currentWeeklySpent': { $gt: 0 },
      });

      let resetCount = 0;
      const today = new Date();
      const dayOfWeek = today.getDay(); // 0 = Sunday

      // Reset on Sunday
      if (dayOfWeek === 0) {
        for (const user of users) {
          user.responsibleGaming.currentWeeklySpent = 0;
          await user.save();
          resetCount++;
        }
      }

      logger.info(`Weekly spending reset for ${resetCount} users`);

      return {
        success: true,
        resetCount,
      };
    } catch (error) {
      logger.error('Reset weekly spending error:', error);
      throw error;
    }
  }

  /**
   * Reset monthly spending (called by cron job)
   */
  async resetMonthlySpending() {
    try {
      const users = await User.find({
        'responsibleGaming.currentMonthlySpent': { $gt: 0 },
      });

      let resetCount = 0;
      const today = new Date();
      const dayOfMonth = today.getDate();

      // Reset on 1st of month
      if (dayOfMonth === 1) {
        for (const user of users) {
          user.responsibleGaming.currentMonthlySpent = 0;
          await user.save();
          resetCount++;
        }
      }

      logger.info(`Monthly spending reset for ${resetCount} users`);

      return {
        success: true,
        resetCount,
      };
    } catch (error) {
      logger.error('Reset monthly spending error:', error);
      throw error;
    }
  }
}

export default new SpendingLimitService();

