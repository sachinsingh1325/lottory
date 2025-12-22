import mongoose from 'mongoose';
import { DEFAULT_CURRENCY, DEFAULT_LIMITS } from '../utils/constants.js';

/**
 * Wallet Model
 * Represents user's internal wallet with balance and limits
 */
const walletSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true,
  },
  balance: {
    type: Number,
    default: 0,
    min: [0, 'Balance cannot be negative'],
    required: true,
  },
  currency: {
    type: String,
    default: DEFAULT_CURRENCY,
    uppercase: true,
  },
  limits: {
    minDeposit: {
      type: Number,
      default: DEFAULT_LIMITS.MIN_DEPOSIT,
    },
    maxDeposit: {
      type: Number,
      default: DEFAULT_LIMITS.MAX_DEPOSIT,
    },
    minWithdrawal: {
      type: Number,
      default: DEFAULT_LIMITS.MIN_WITHDRAWAL,
    },
    maxWithdrawal: {
      type: Number,
      default: DEFAULT_LIMITS.MAX_WITHDRAWAL,
    },
    dailyDepositLimit: {
      type: Number,
      default: DEFAULT_LIMITS.MAX_DEPOSIT,
    },
    dailyWithdrawalLimit: {
      type: Number,
      default: DEFAULT_LIMITS.MAX_WITHDRAWAL,
    },
  },
  status: {
    type: String,
    enum: ['active', 'frozen', 'suspended'],
    default: 'active',
  },
  frozenReason: String,
}, {
  timestamps: true,
});

// Indexes
walletSchema.index({ userId: 1 }, { unique: true });
walletSchema.index({ status: 1 });

// Method to credit wallet
walletSchema.methods.credit = async function(amount) {
  if (amount <= 0) {
    throw new Error('Credit amount must be positive');
  }
  this.balance += amount;
  return this.save();
};

// Method to debit wallet
walletSchema.methods.debit = async function(amount) {
  if (amount <= 0) {
    throw new Error('Debit amount must be positive');
  }
  if (this.balance < amount) {
    throw new Error('Insufficient balance');
  }
  this.balance -= amount;
  return this.save();
};

// Method to check if balance is sufficient
walletSchema.methods.hasSufficientBalance = function(amount) {
  return this.balance >= amount;
};

// Method to freeze wallet
walletSchema.methods.freeze = async function(reason) {
  this.status = 'frozen';
  this.frozenReason = reason;
  return this.save();
};

// Method to unfreeze wallet
walletSchema.methods.unfreeze = async function() {
  this.status = 'active';
  this.frozenReason = undefined;
  return this.save();
};

const Wallet = mongoose.model('Wallet', walletSchema);

export default Wallet;

