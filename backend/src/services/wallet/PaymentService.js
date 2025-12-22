import axios from 'axios';
import crypto from 'crypto';
import config from '../../config/env.js';
import WalletService from './WalletService.js';
import Transaction from '../../models/Transaction.js';
import { TRANSACTION_STATUS, PAYMENT_METHODS } from '../../utils/constants.js';
import { PaymentError } from '../../utils/errors.js';
import logger from '../../utils/logger.js';

/**
 * Payment Service
 * Handles payment gateway integrations (Razorpay, Stripe, etc.)
 */
class PaymentService {
  /**
   * Initialize payment with Razorpay
   */
  async initializeRazorpayPayment(transactionId, amount, currency = 'INR') {
    try {
      // TODO: Integrate with actual Razorpay SDK
      // const razorpay = new Razorpay({
      //   key_id: config.razorpay.keyId,
      //   key_secret: config.razorpay.keySecret,
      // });

      // For now, return mock response
      const orderId = `order_${transactionId}_${Date.now()}`;
      const paymentUrl = `https://checkout.razorpay.com/v1/checkout.js?key=${config.razorpay.keyId}&order_id=${orderId}`;

      // Update transaction with gateway order ID
      const transaction = await Transaction.findById(transactionId);
      if (transaction) {
        transaction.gatewayTransactionId = orderId;
        await transaction.save();
      }

      logger.info(`Razorpay payment initialized: Transaction ${transactionId}`);

      return {
        success: true,
        orderId,
        paymentUrl,
        amount: amount / 100, // Convert from paise to rupees
        currency,
      };
    } catch (error) {
      logger.error('Initialize Razorpay payment error:', error);
      throw new PaymentError('Failed to initialize payment', error);
    }
  }

  /**
   * Verify Razorpay webhook signature
   */
  verifyRazorpaySignature(orderId, paymentId, signature) {
    try {
      const secret = config.razorpay.keySecret;
      const payload = `${orderId}|${paymentId}`;
      const generatedSignature = crypto
        .createHmac('sha256', secret)
        .update(payload)
        .digest('hex');

      return generatedSignature === signature;
    } catch (error) {
      logger.error('Verify Razorpay signature error:', error);
      return false;
    }
  }

  /**
   * Handle Razorpay webhook
   */
  async handleRazorpayWebhook(webhookData) {
    try {
      const { order_id, payment_id, signature, status } = webhookData;

      // Verify signature
      if (!this.verifyRazorpaySignature(order_id, payment_id, signature)) {
        throw new PaymentError('Invalid webhook signature');
      }

      // Find transaction by gateway order ID
      const transaction = await Transaction.findOne({
        gatewayTransactionId: order_id,
      }).populate('userId');

      if (!transaction) {
        throw new PaymentError('Transaction not found');
      }

      if (status === 'paid' || status === 'captured') {
        // Update transaction
        transaction.gatewayTransactionId = payment_id;
        transaction.gatewayResponse = webhookData;
        await transaction.markProcessing();

        // Credit wallet
        await WalletService.credit(
          transaction.userId._id,
          transaction.amount,
          transaction._id
        );

        logger.info(`Razorpay payment successful: Transaction ${transaction._id}`);
      } else {
        await transaction.markFailed(`Payment ${status}`);
        logger.warn(`Razorpay payment failed: Transaction ${transaction._id}, Status: ${status}`);
      }

      return {
        success: true,
        transactionId: transaction._id,
      };
    } catch (error) {
      logger.error('Handle Razorpay webhook error:', error);
      throw error;
    }
  }

  /**
   * Initialize payment with Stripe
   */
  async initializeStripePayment(transactionId, amount, currency = 'INR') {
    try {
      // TODO: Integrate with actual Stripe SDK
      // const stripe = require('stripe')(config.stripe.secretKey);
      // const paymentIntent = await stripe.paymentIntents.create({
      //   amount: amount,
      //   currency: currency.toLowerCase(),
      //   metadata: { transactionId },
      // });

      // For now, return mock response
      const clientSecret = `pi_mock_${transactionId}_${Date.now()}`;

      // Update transaction
      const transaction = await Transaction.findById(transactionId);
      if (transaction) {
        transaction.gatewayTransactionId = clientSecret;
        await transaction.save();
      }

      logger.info(`Stripe payment initialized: Transaction ${transactionId}`);

      return {
        success: true,
        clientSecret,
        amount: amount / 100, // Convert from paise to currency unit
        currency,
      };
    } catch (error) {
      logger.error('Initialize Stripe payment error:', error);
      throw new PaymentError('Failed to initialize payment', error);
    }
  }

  /**
   * Verify Stripe webhook signature
   */
  verifyStripeSignature(payload, signature) {
    try {
      const secret = config.stripe.webhookSecret;
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(payload)
        .digest('hex');

      return expectedSignature === signature;
    } catch (error) {
      logger.error('Verify Stripe signature error:', error);
      return false;
    }
  }

  /**
   * Handle Stripe webhook
   */
  async handleStripeWebhook(webhookData, signature) {
    try {
      // Verify signature
      const payload = JSON.stringify(webhookData);
      if (!this.verifyStripeSignature(payload, signature)) {
        throw new PaymentError('Invalid webhook signature');
      }

      const { type, data } = webhookData;

      if (type === 'payment_intent.succeeded') {
        const paymentIntent = data.object;
        const transactionId = paymentIntent.metadata?.transactionId;

        if (!transactionId) {
          throw new PaymentError('Transaction ID not found in webhook');
        }

        const transaction = await Transaction.findById(transactionId)
          .populate('userId');

        if (!transaction) {
          throw new PaymentError('Transaction not found');
        }

        // Update transaction
        transaction.gatewayTransactionId = paymentIntent.id;
        transaction.gatewayResponse = webhookData;
        await transaction.markProcessing();

        // Credit wallet
        await WalletService.credit(
          transaction.userId._id,
          transaction.amount,
          transaction._id
        );

        logger.info(`Stripe payment successful: Transaction ${transaction._id}`);
      }

      return {
        success: true,
      };
    } catch (error) {
      logger.error('Handle Stripe webhook error:', error);
      throw error;
    }
  }

  /**
   * Initialize payment based on payment method
   */
  async initializePayment(transactionId, paymentMethod, amount, currency = 'INR') {
    try {
      switch (paymentMethod) {
        case PAYMENT_METHODS.UPI:
        case PAYMENT_METHODS.CARD:
        case PAYMENT_METHODS.NETBANKING:
          return await this.initializeRazorpayPayment(transactionId, amount, currency);

        case PAYMENT_METHODS.STRIPE:
          return await this.initializeStripePayment(transactionId, amount, currency);

        default:
          throw new PaymentError(`Unsupported payment method: ${paymentMethod}`);
      }
    } catch (error) {
      logger.error('Initialize payment error:', error);
      throw error;
    }
  }

  /**
   * Handle payment webhook
   */
  async handlePaymentWebhook(gateway, webhookData, signature = null) {
    try {
      switch (gateway) {
        case 'razorpay':
          return await this.handleRazorpayWebhook(webhookData);

        case 'stripe':
          return await this.handleStripeWebhook(webhookData, signature);

        default:
          throw new PaymentError(`Unsupported payment gateway: ${gateway}`);
      }
    } catch (error) {
      logger.error('Handle payment webhook error:', error);
      throw error;
    }
  }
}

export default new PaymentService();

