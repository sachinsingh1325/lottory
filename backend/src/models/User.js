import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { USER_ROLES, KYC_STATUS, SPENDING_LIMIT_TYPES, MINIMUM_AGE } from '../utils/constants.js';

/**
 * User Model
 * Represents platform users with authentication, profile, and compliance data
 */
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
  },
  mobile: {
    type: String,
    required: [true, 'Mobile number is required'],
    unique: true,
    trim: true,
  },
  passwordHash: {
    type: String,
    select: false, // Don't return password by default
  },
  otp: {
    code: String,
    expiresAt: Date,
    attempts: {
      type: Number,
      default: 0,
    },
  },
  profile: {
    firstName: {
      type: String,
      trim: true,
    },
    lastName: {
      type: String,
      trim: true,
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required for age verification'],
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      uppercase: true,
    },
    address: {
      street: String,
      city: String,
      pincode: String,
      state: String,
    },
  },
  kyc: {
    status: {
      type: String,
      enum: Object.values(KYC_STATUS),
      default: KYC_STATUS.NOT_SUBMITTED,
    },
    pan: {
      type: String,
      // Encrypted in application layer
    },
    aadhaar: {
      type: String,
      // Encrypted in application layer
    },
    documents: [{
      type: {
        type: String,
        enum: ['pan', 'aadhaar', 'address_proof'],
      },
      url: String,
      uploadedAt: Date,
      verifiedAt: Date,
    }],
    verifiedAt: Date,
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  walletId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Wallet',
  },
  role: {
    type: String,
    enum: Object.values(USER_ROLES),
    default: USER_ROLES.USER,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isBlocked: {
    type: Boolean,
    default: false,
  },
  blockedReason: String,
  responsibleGaming: {
    dailyLimit: {
      type: Number,
      default: 100000, // ₹1,000 in paise
    },
    weeklyLimit: {
      type: Number,
      default: 500000, // ₹5,000 in paise
    },
    monthlyLimit: {
      type: Number,
      default: 2000000, // ₹20,000 in paise
    },
    currentDailySpent: {
      type: Number,
      default: 0,
    },
    currentWeeklySpent: {
      type: Number,
      default: 0,
    },
    currentMonthlySpent: {
      type: Number,
      default: 0,
    },
    lastResetDate: {
      type: Date,
      default: Date.now,
    },
  },
  preferences: {
    notifications: {
      email: {
        type: Boolean,
        default: true,
      },
      sms: {
        type: Boolean,
        default: true,
      },
      push: {
        type: Boolean,
        default: true,
      },
    },
    language: {
      type: String,
      default: 'en',
    },
  },
  lastLoginAt: Date,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ mobile: 1 });
userSchema.index({ 'profile.state': 1 });
userSchema.index({ 'kyc.status': 1 });
userSchema.index({ role: 1 });

// Virtual for age calculation
userSchema.virtual('age').get(function() {
  if (!this.profile.dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(this.profile.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

// Virtual for isAdult
userSchema.virtual('isAdult').get(function() {
  return this.age >= MINIMUM_AGE;
});

// Method to check if user can make transaction
userSchema.methods.canMakeTransaction = function(amount, limitType = SPENDING_LIMIT_TYPES.DAILY) {
  // Check if blocked or inactive
  if (!this.isActive || this.isBlocked) {
    return { allowed: false, reason: 'Account is blocked or inactive' };
  }

  // Check age
  if (!this.isAdult) {
    return { allowed: false, reason: 'Must be 18+ to use this platform' };
  }

  // Check spending limits
  let currentSpent, limit;
  switch (limitType) {
    case SPENDING_LIMIT_TYPES.DAILY:
      currentSpent = this.responsibleGaming.currentDailySpent;
      limit = this.responsibleGaming.dailyLimit;
      break;
    case SPENDING_LIMIT_TYPES.WEEKLY:
      currentSpent = this.responsibleGaming.currentWeeklySpent;
      limit = this.responsibleGaming.weeklyLimit;
      break;
    case SPENDING_LIMIT_TYPES.MONTHLY:
      currentSpent = this.responsibleGaming.currentMonthlySpent;
      limit = this.responsibleGaming.monthlyLimit;
      break;
    default:
      currentSpent = this.responsibleGaming.currentDailySpent;
      limit = this.responsibleGaming.dailyLimit;
  }

  if (currentSpent + amount > limit) {
    return {
      allowed: false,
      reason: `${limitType} spending limit exceeded`,
      currentSpent,
      limit,
    };
  }

  return { allowed: true };
};

// Method to update spending
userSchema.methods.updateSpending = function(amount) {
  this.responsibleGaming.currentDailySpent += amount;
  this.responsibleGaming.currentWeeklySpent += amount;
  this.responsibleGaming.currentMonthlySpent += amount;
  return this.save();
};

// Method to reset daily spending (called by cron job)
userSchema.methods.resetDailySpending = function() {
  this.responsibleGaming.currentDailySpent = 0;
  this.responsibleGaming.lastResetDate = new Date();
  return this.save();
};

// Pre-save middleware to hash password if provided
userSchema.pre('save', async function(next) {
  // Only hash password if it's modified
  if (!this.isModified('passwordHash') || !this.passwordHash) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
  } catch (error) {
    next(error);
  }
});

const User = mongoose.model('User', userSchema);

export default User;

