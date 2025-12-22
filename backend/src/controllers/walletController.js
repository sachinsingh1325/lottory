import WalletService from '../services/wallet/WalletService.js';
import PaymentService from '../services/wallet/PaymentService.js';
import { ValidationError } from '../utils/errors.js';
import logger from '../utils/logger.js';

/**
 * Wallet Controller
 * Handles HTTP requests for wallet operations
 */

/**
 * Get wallet balance
 * GET /api/v1/wallet/balance
 */
export const getBalance = async (req, res, next) => {
  try {
    const userId = req.userId;
    const balance = await WalletService.getBalance(userId);

    res.status(200).json({
      success: true,
      data: balance,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Initiate deposit
 * POST /api/v1/wallet/deposit
 */
export const deposit = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { amount, paymentMethod, gateway } = req.body;

    if (!amount || !paymentMethod) {
      throw new ValidationError('Amount and payment method are required');
    }

    // Convert rupees to paise
    const amountInPaise = Math.round(amount * 100);

    // Create deposit transaction
    const depositResult = await WalletService.createDeposit(
      userId,
      amountInPaise,
      paymentMethod,
      gateway || 'razorpay'
    );

    // Initialize payment
    const paymentResult = await PaymentService.initializePayment(
      depositResult.transactionId,
      paymentMethod,
      amountInPaise
    );

    res.status(200).json({
      success: true,
      message: 'Payment initialized',
      data: {
        transactionId: depositResult.transactionId,
        ...paymentResult,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Request withdrawal
 * POST /api/v1/wallet/withdraw
 */
export const withdraw = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { amount, accountDetails } = req.body;

    if (!amount || !accountDetails) {
      throw new ValidationError('Amount and account details are required');
    }

    // Convert rupees to paise
    const amountInPaise = Math.round(amount * 100);

    const result = await WalletService.createWithdrawal(
      userId,
      amountInPaise,
      accountDetails
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        transactionId: result.transactionId,
        amount: result.amount / 100, // Convert back to rupees
        currency: result.currency,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get transaction history
 * GET /api/v1/wallet/transactions
 */
export const getTransactions = async (req, res, next) => {
  try {
    const userId = req.userId;
    const filters = {
      type: req.query.type,
      status: req.query.status,
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
    };

    const result = await WalletService.getTransactionHistory(userId, filters);

    res.status(200).json({
      success: true,
      data: {
        transactions: result.transactions,
        pagination: result.pagination,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Payment gateway webhook
 * POST /api/v1/wallet/payment-callback
 */
export const paymentCallback = async (req, res, next) => {
  try {
    const gateway = req.query.gateway || req.body.gateway || 'razorpay';
    const signature = req.headers['x-razorpay-signature'] || req.headers['stripe-signature'];

    const result = await PaymentService.handlePaymentWebhook(
      gateway,
      req.body,
      signature
    );

    // Return 200 immediately to acknowledge webhook
    res.status(200).json({
      success: true,
      message: 'Webhook processed',
    });
  } catch (error) {
    // Still return 200 to prevent gateway retries for invalid requests
    logger.error('Payment webhook error:', error);
    res.status(200).json({
      success: false,
      error: error.message,
    });
  }
};

