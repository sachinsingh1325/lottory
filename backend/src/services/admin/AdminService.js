import User from '../../models/User.js';
import Wallet from '../../models/Wallet.js';
import Transaction from '../../models/Transaction.js';
import Game from '../../models/Game.js';
import Ticket from '../../models/Ticket.js';
import DrawResult from '../../models/DrawResult.js';
import StateRule from '../../models/StateRule.js';
import GameService from '../games/GameService.js';
import DrawService from '../draws/DrawService.js';
import WalletService from '../wallet/WalletService.js';
import { TRANSACTION_TYPES, TRANSACTION_STATUS, GAME_STATUS } from '../../utils/constants.js';
import { NotFoundError, ValidationError } from '../../utils/errors.js';
import logger from '../../utils/logger.js';

/**
 * Admin Service
 * Handles admin operations and dashboard statistics
 */
class AdminService {
  /**
   * Get dashboard statistics
   */
  async getDashboardStats() {
    try {
      const [
        totalUsers,
        activeUsers,
        totalGames,
        activeGames,
        totalTransactions,
        pendingWithdrawals,
        totalRevenue,
        totalTickets,
      ] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ isActive: true, isBlocked: false }),
        Game.countDocuments(),
        Game.countDocuments({ status: GAME_STATUS.ACTIVE }),
        Transaction.countDocuments(),
        Transaction.countDocuments({
          type: TRANSACTION_TYPES.WITHDRAWAL,
          status: TRANSACTION_STATUS.PENDING,
        }),
        Transaction.aggregate([
          {
            $match: {
              type: { $in: [TRANSACTION_TYPES.DEPOSIT, TRANSACTION_TYPES.TICKET_PURCHASE] },
              status: TRANSACTION_STATUS.SUCCESS,
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: '$amount' },
            },
          },
        ]),
        Ticket.countDocuments(),
      ]);

      // Get state-wise activity
      const stateActivity = await User.aggregate([
        {
          $group: {
            _id: '$profile.state',
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]);

      // Get recent transactions
      const recentTransactions = await Transaction.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('userId', 'email profile')
        .select('type amount status createdAt');

      return {
        stats: {
          totalUsers,
          activeUsers,
          totalGames,
          activeGames,
          totalTransactions,
          pendingWithdrawals,
          totalRevenue: totalRevenue[0]?.total || 0,
          totalTickets,
        },
        stateWiseActivity: stateActivity,
        recentTransactions,
      };
    } catch (error) {
      logger.error('Get dashboard stats error:', error);
      throw error;
    }
  }

  /**
   * Get users with filters
   */
  async getUsers(filters = {}) {
    const { page = 1, limit = 20, search, status, role } = filters;
    const skip = (page - 1) * limit;

    const query = {};
    if (status) query.isActive = status === 'active';
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { email: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
        { 'profile.firstName': { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash -otp')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('walletId', 'balance status'),
      User.countDocuments(query),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get user details
   */
  async getUserDetails(userId) {
    const user = await User.findById(userId)
      .select('-passwordHash -otp')
      .populate('walletId');

    if (!user) {
      throw new NotFoundError('User');
    }

    // Get user transactions
    const transactions = await Transaction.find({ userId })
      .sort({ createdAt: -1 })
      .limit(20);

    // Get user tickets
    const tickets = await Ticket.find({ userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('gameId', 'name type');

    return {
      user,
      transactions,
      tickets,
    };
  }

  /**
   * Block/unblock user
   */
  async toggleUserBlock(userId, block, reason, adminId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    user.isBlocked = block;
    if (block) {
      user.blockedReason = reason;
    } else {
      user.blockedReason = undefined;
    }

    await user.save();

    // Log audit
    const AuditLog = (await import('../../models/AuditLog.js')).default;
    await AuditLog.create({
      action: block ? 'user_blocked' : 'user_unblocked',
      actorId: adminId,
      actorType: 'admin',
      targetType: 'user',
      targetId: userId,
      changes: { isBlocked: block, reason },
    });

    logger.info(`User ${block ? 'blocked' : 'unblocked'}: ${userId} by admin ${adminId}`);

    return user;
  }

  /**
   * Verify/reject KYC
   */
  async verifyKYC(userId, verified, adminId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    const KYC_STATUS = (await import('../../utils/constants.js')).default.KYC_STATUS;

    user.kyc.status = verified ? KYC_STATUS.VERIFIED : KYC_STATUS.REJECTED;
    user.kyc.verifiedAt = new Date();
    user.kyc.verifiedBy = adminId;

    await user.save();

    // Log audit
    const AuditLog = (await import('../../models/AuditLog.js')).default;
    await AuditLog.create({
      action: verified ? 'kyc_verified' : 'kyc_rejected',
      actorId: adminId,
      actorType: 'admin',
      targetType: 'user',
      targetId: userId,
    });

    return user;
  }

  /**
   * Approve/reject withdrawal
   */
  async processWithdrawal(transactionId, approved, adminId) {
    return await WalletService.processWithdrawal(transactionId, adminId, approved);
  }

  /**
   * Trigger manual draw
   */
  async triggerDraw(gameId, adminId) {
    return await DrawService.executeDraw(gameId, adminId);
  }

  /**
   * Get all state rules
   */
  async getStateRules() {
    return await StateRule.find().sort({ stateCode: 1 });
  }

  /**
   * Update state rule
   */
  async updateStateRule(stateCode, updateData, adminId) {
    let stateRule = await StateRule.findOne({ stateCode: stateCode.toUpperCase() });

    if (!stateRule) {
      stateRule = new StateRule({
        stateCode: stateCode.toUpperCase(),
        stateName: updateData.stateName || stateCode,
        updatedBy: adminId,
      });
    }

    if (updateData.isAllowed !== undefined) stateRule.isAllowed = updateData.isAllowed;
    if (updateData.allowedGameTypes) stateRule.allowedGameTypes = updateData.allowedGameTypes;
    if (updateData.restrictions) {
      stateRule.restrictions = { ...stateRule.restrictions, ...updateData.restrictions };
    }
    if (updateData.legalCompliance) {
      stateRule.legalCompliance = { ...stateRule.legalCompliance, ...updateData.legalCompliance };
    }

    stateRule.updatedBy = adminId;
    await stateRule.save();

    return stateRule;
  }
}

export default new AdminService();

