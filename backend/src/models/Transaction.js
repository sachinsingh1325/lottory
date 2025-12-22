import mongoose from 'mongoose';
import {
  TRANSACTION_TYPES,
  TRANSACTION_STATUS,
  PAYMENT_METHODS,
} from '../utils/constants.js';

/**
 * Transaction Model
 * Represents all financial transactions (deposits, withdrawals, purchases, prizes)
 */
const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
  },
  walletId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Wallet',
    required: [true, 'Wallet ID is required'],
  },
  type: {
    type: String,
    enum: Object.values(TRANSACTION_TYPES),
    required: [true, 'Transaction type is required'],
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount must be positive'],
  },
  currency: {
    type: String,
    default: 'INR',
    uppercase: true,
  },
  status: {
    type: String,
    enum: Object.values(TRANSACTION_STATUS),
    default: TRANSACTION_STATUS.PENDING,
  },
  paymentMethod: {
    type: String,
    enum: Object.values(PAYMENT_METHODS),
  },
  paymentGateway: {
    type: String,
    // e.g., 'razorpay', 'stripe', 'paytm'
  },
  gatewayTransactionId: {
    type: String,
    sparse: true, // Allow null values but enforce uniqueness when present
  },
  gatewayResponse: {
    type: mongoose.Schema.Types.Mixed,
    // Store full gateway response for audit
  },
  description: String,
  metadata: {
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ticket',
    },
    gameId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Game',
    },
    drawId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DrawResult',
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  failureReason: String,
  processedAt: Date,
}, {
  timestamps: true,
});

// Indexes
transactionSchema.index({ userId: 1, createdAt: -1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ createdAt: -1 });
transactionSchema.index({ gatewayTransactionId: 1 }, { unique: true, sparse: true });

// Compound index for user transaction history
transactionSchema.index({ userId: 1, type: 1, status: 1 });

// Method to mark as success
transactionSchema.methods.markSuccess = async function(processedAt = new Date()) {
  this.status = TRANSACTION_STATUS.SUCCESS;
  this.processedAt = processedAt;
  return this.save();
};

// Method to mark as failed
transactionSchema.methods.markFailed = async function(reason) {
  this.status = TRANSACTION_STATUS.FAILED;
  this.failureReason = reason;
  this.processedAt = new Date();
  return this.save();
};

// Method to mark as processing
transactionSchema.methods.markProcessing = async function() {
  this.status = TRANSACTION_STATUS.PROCESSING;
  return this.save();
};

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;

