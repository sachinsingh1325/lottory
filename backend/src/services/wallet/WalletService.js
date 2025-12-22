import Wallet from '../../models/Wallet.js';
import Transaction from '../../models/Transaction.js';
import User from '../../models/User.js';
import {
  ValidationError,
  NotFoundError,
  InsufficientBalanceError,
} from '../../utils/errors.js';
import {
  TRANSACTION_TYPES,
  TRANSACTION_STATUS,
  DEFAULT_CURRENCY,
} from '../../utils/constants.js';
import logger from '../../utils/logger.js';

/**
 * Wallet Service
 * Handles wallet operations and balance management
 */
class WalletService {
  /**
   * Get wallet by user ID
   */
  async getWalletByUserId(userId) {
    try {
      const wallet = await Wallet.findOne({ userId });

      if (!wallet) {
        throw new NotFoundError('Wallet');
      }

      return wallet;
    } catch (error) {
      logger.error('Get wallet error:', error);
      throw error;
    }
  }

  /**
   * Get wallet balance
   */
  async getBalance(userId) {
    try {
      const wallet = await this.getWalletByUserId(userId);

      return {
        balance: wallet.balance,
        currency: wallet.currency,
        status: wallet.status,
        limits: wallet.limits,
      };
    } catch (error) {
      logger.error('Get balance error:', error);
      throw error;
    }
  }

  /**
   * Credit wallet (add money)
   */
  async credit(userId, amount, transactionId = null) {
    try {
      if (amount <= 0) {
        throw new ValidationError('Amount must be positive');
      }

      const wallet = await this.getWalletByUserId(userId);

      if (wallet.status !== 'active') {
        throw new ValidationError(`Wallet is ${wallet.status}`);
      }

      // Credit wallet
      await wallet.credit(amount);

      // Create transaction record if transactionId provided
      if (transactionId) {
        const transaction = await Transaction.findById(transactionId);
        if (transaction) {
          await transaction.markSuccess();
        }
      }

      logger.info(`Wallet credited: User ${userId}, Amount: ${amount}`);

      return {
        success: true,
        balance: wallet.balance,
        message: 'Amount credited successfully',
      };
    } catch (error) {
      logger.error('Credit wallet error:', error);
      throw error;
    }
  }

  /**
   * Debit wallet (deduct money)
   */
  async debit(userId, amount, description = '', metadata = {}) {
    try {
      if (amount <= 0) {
        throw new ValidationError('Amount must be positive');
      }

      const wallet = await this.getWalletByUserId(userId);

      if (wallet.status !== 'active') {
        throw new ValidationError(`Wallet is ${wallet.status}`);
      }

      if (!wallet.hasSufficientBalance(amount)) {
        throw new InsufficientBalanceError(amount, wallet.balance);
      }

      // Debit wallet
      await wallet.debit(amount);

      // Create transaction record
      const transaction = new Transaction({
        userId,
        walletId: wallet._id,
        type: TRANSACTION_TYPES.TICKET_PURCHASE,
        amount,
        currency: wallet.currency,
        status: TRANSACTION_STATUS.SUCCESS,
        description,
        metadata,
      });
      await transaction.save();

      logger.info(`Wallet debited: User ${userId}, Amount: ${amount}`);

      return {
        success: true,
        balance: wallet.balance,
        transactionId: transaction._id,
        message: 'Amount debited successfully',
      };
    } catch (error) {
      logger.error('Debit wallet error:', error);
      throw error;
    }
  }

  /**
   * Create deposit transaction
   */
  async createDeposit(userId, amount, paymentMethod, paymentGateway) {
    try {
      if (amount <= 0) {
        throw new ValidationError('Amount must be positive');
      }

      const wallet = await this.getWalletByUserId(userId);

      // Check limits
      if (amount < wallet.limits.minDeposit) {
        throw new ValidationError(
          `Minimum deposit amount is ${wallet.limits.minDeposit / 100} ${wallet.currency}`
        );
      }

      if (amount > wallet.limits.maxDeposit) {
        throw new ValidationError(
          `Maximum deposit amount is ${wallet.limits.maxDeposit / 100} ${wallet.currency}`
        );
      }

      // Create pending transaction
      const transaction = new Transaction({
        userId,
        walletId: wallet._id,
        type: TRANSACTION_TYPES.DEPOSIT,
        amount,
        currency: wallet.currency,
        status: TRANSACTION_STATUS.PENDING,
        paymentMethod,
        paymentGateway,
        description: `Deposit via ${paymentMethod}`,
      });

      await transaction.save();

      logger.info(`Deposit created: User ${userId}, Amount: ${amount}`);

      return {
        success: true,
        transactionId: transaction._id,
        amount,
        currency: wallet.currency,
      };
    } catch (error) {
      logger.error('Create deposit error:', error);
      throw error;
    }
  }

  /**
   * Create withdrawal request
   */
  async createWithdrawal(userId, amount, accountDetails) {
    try {
      if (amount <= 0) {
        throw new ValidationError('Amount must be positive');
      }

      const wallet = await this.getWalletByUserId(userId);

      // Check limits
      if (amount < wallet.limits.minWithdrawal) {
        throw new ValidationError(
          `Minimum withdrawal amount is ${wallet.limits.minWithdrawal / 100} ${wallet.currency}`
        );
      }

      if (amount > wallet.limits.maxWithdrawal) {
        throw new ValidationError(
          `Maximum withdrawal amount is ${wallet.limits.maxWithdrawal / 100} ${wallet.currency}`
        );
      }

      if (!wallet.hasSufficientBalance(amount)) {
        throw new InsufficientBalanceError(amount, wallet.balance);
      }

      // Check user KYC status
      const user = await User.findById(userId);
      if (user.kyc.status !== 'verified') {
        throw new ValidationError('KYC verification required for withdrawal');
      }

      // Create pending transaction
      const transaction = new Transaction({
        userId,
        walletId: wallet._id,
        type: TRANSACTION_TYPES.WITHDRAWAL,
        amount,
        currency: wallet.currency,
        status: TRANSACTION_STATUS.PENDING,
        description: 'Withdrawal request',
        metadata: {
          accountDetails,
        },
      });

      await transaction.save();

      logger.info(`Withdrawal requested: User ${userId}, Amount: ${amount}`);

      return {
        success: true,
        transactionId: transaction._id,
        message: 'Withdrawal request submitted for admin approval',
        amount,
        currency: wallet.currency,
      };
    } catch (error) {
      logger.error('Create withdrawal error:', error);
      throw error;
    }
  }

  /**
   * Process withdrawal (admin only)
   */
  async processWithdrawal(transactionId, adminId, approved = true) {
    try {
      const transaction = await Transaction.findById(transactionId)
        .populate('walletId');

      if (!transaction) {
        throw new NotFoundError('Transaction');
      }

      if (transaction.type !== TRANSACTION_TYPES.WITHDRAWAL) {
        throw new ValidationError('Transaction is not a withdrawal');
      }

      if (transaction.status !== TRANSACTION_STATUS.PENDING) {
        throw new ValidationError('Transaction is not pending');
      }

      if (approved) {
        // Debit wallet
        const wallet = transaction.walletId;
        if (!wallet.hasSufficientBalance(transaction.amount)) {
          throw new InsufficientBalanceError(transaction.amount, wallet.balance);
        }

        await wallet.debit(transaction.amount);
        await transaction.markSuccess();
        transaction.metadata.adminId = adminId;
        await transaction.save();

        logger.info(`Withdrawal approved: Transaction ${transactionId}`);
      } else {
        await transaction.markFailed('Rejected by admin');
        transaction.metadata.adminId = adminId;
        await transaction.save();

        logger.info(`Withdrawal rejected: Transaction ${transactionId}`);
      }

      return {
        success: true,
        transaction,
      };
    } catch (error) {
      logger.error('Process withdrawal error:', error);
      throw error;
    }
  }

  /**
   * Get transaction history
   */
  async getTransactionHistory(userId, filters = {}) {
    try {
      const {
        type,
        status,
        page = 1,
        limit = 20,
      } = filters;

      const query = { userId };

      if (type) {
        query.type = type;
      }

      if (status) {
        query.status = status;
      }

      const skip = (page - 1) * limit;

      const [transactions, total] = await Promise.all([
        Transaction.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('metadata.gameId', 'name type')
          .populate('metadata.ticketId', 'ticketNumber'),
        Transaction.countDocuments(query),
      ]);

      return {
        transactions,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
          hasNext: skip + limit < total,
          hasPrev: page > 1,
        },
      };
    } catch (error) {
      logger.error('Get transaction history error:', error);
      throw error;
    }
  }
}

export default new WalletService();

