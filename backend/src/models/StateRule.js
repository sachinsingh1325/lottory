import mongoose from 'mongoose';

/**
 * StateRule Model
 * Represents legal compliance rules for each state
 */
const stateRuleSchema = new mongoose.Schema({
  stateCode: {
    type: String,
    required: [true, 'State code is required'],
    unique: true,
    uppercase: true,
  },
  stateName: {
    type: String,
    required: [true, 'State name is required'],
  },
  isAllowed: {
    type: Boolean,
    default: false,
  },
  allowedGameTypes: [{
    type: String,
    // e.g., ['daily', 'weekly', 'scratch_card']
  }],
  restrictions: {
    minAge: {
      type: Number,
      default: 18,
    },
    maxDailySpend: {
      type: Number,
      // In paise
    },
    maxWeeklySpend: {
      type: Number,
    },
    maxMonthlySpend: {
      type: Number,
    },
    requireKYC: {
      type: Boolean,
      default: true,
    },
    requireAddressVerification: {
      type: Boolean,
      default: false,
    },
  },
  legalCompliance: {
    licenseNumber: String,
    licenseExpiry: Date,
    regulatoryBody: String,
    complianceStatus: {
      type: String,
      enum: ['compliant', 'pending', 'expired'],
      default: 'pending',
      index: true,
    },
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Indexes
stateRuleSchema.index({ stateCode: 1 }, { unique: true });
stateRuleSchema.index({ isAllowed: 1 });
stateRuleSchema.index({ 'legalCompliance.complianceStatus': 1 });

// Method to check if game type is allowed
stateRuleSchema.methods.isGameTypeAllowed = function(gameType) {
  if (!this.isAllowed) {
    return false;
  }
  if (this.allowedGameTypes.length === 0) {
    return true; // All games allowed if list is empty
  }
  return this.allowedGameTypes.includes(gameType);
};

const StateRule = mongoose.model('StateRule', stateRuleSchema);

export default StateRule;

