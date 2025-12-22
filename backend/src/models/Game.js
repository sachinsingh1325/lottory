import mongoose from 'mongoose';
import {
  GAME_TYPES,
  GAME_STATUS,
} from '../utils/constants.js';

/**
 * Game Model
 * Represents different types of lottery games with configurations
 */
const gameSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Game name is required'],
    trim: true,
  },
  type: {
    type: String,
    enum: Object.values(GAME_TYPES),
    required: [true, 'Game type is required'],
  },
  status: {
    type: String,
    enum: Object.values(GAME_STATUS),
    default: GAME_STATUS.DRAFT,
  },
  config: {
    ticketPrice: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Ticket price must be positive'],
    },
    maxTicketsPerUser: {
      type: Number,
      default: 10, // Per draw/period
    },
    // For daily/weekly lotteries
    drawTime: {
      type: String,
      // Format: "HH:mm" (e.g., "18:00")
    },
    drawDay: {
      type: Number,
      // 0-6 for weekly (0 = Sunday)
      min: 0,
      max: 6,
    },
    // For bumper/one-time draws
    drawDate: {
      type: Date,
    },
    autoCloseBeforeDraw: {
      type: Number,
      default: 30, // Minutes before draw to close sales
    },
    prizeDistribution: [{
      rank: {
        type: Number,
        required: true,
      },
      percentage: {
        type: Number,
        min: 0,
        max: 100,
      },
      fixedAmount: {
        type: Number,
        min: 0,
      },
    }],
    // Scratch card specific
    scratchCardConfig: {
      dailyLimit: {
        type: Number,
        default: 5, // Max scratch cards per day
      },
      prizeProbabilities: [{
        prizeAmount: {
          type: Number,
          required: true,
        },
        probability: {
          type: Number,
          required: true,
          min: 0,
          max: 1,
        },
      }],
    },
    // Bumper specific
    festivalTheme: String,
    salesStartDate: Date,
    salesEndDate: Date,
    progressBarEnabled: {
      type: Boolean,
      default: false,
    },
  },
  prizePool: {
    current: {
      type: Number,
      default: 0,
      min: 0,
    },
    guaranteed: {
      type: Number,
      default: 0,
      min: 0,
    },
    contributionPerTicket: {
      type: Number,
      default: 0,
      // Amount added to pool per ticket sold
    },
  },
  allowedStates: [{
    type: String,
    uppercase: true,
  }],
  blockedStates: [{
    type: String,
    uppercase: true,
  }],
  isSkillBased: {
    type: Boolean,
    default: false,
  },
  rngProvider: {
    type: String,
    enum: ['internal', 'blockchain', 'third_party'],
    default: 'internal',
  },
  rngSeed: String, // For provably fair
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Indexes
gameSchema.index({ type: 1, status: 1 });
gameSchema.index({ status: 1 });
gameSchema.index({ allowedStates: 1 });
gameSchema.index({ 'config.drawDate': 1 });

// Method to check if game is available in state
gameSchema.methods.isAvailableInState = function(stateCode) {
  // Check if state is explicitly blocked
  if (this.blockedStates.includes(stateCode)) {
    return false;
  }

  // If allowedStates is empty, game is available everywhere (unless blocked)
  if (this.allowedStates.length === 0) {
    return true;
  }

  // Check if state is in allowed list
  return this.allowedStates.includes(stateCode);
};

// Method to check if ticket sales are open
gameSchema.methods.isSalesOpen = function() {
  if (this.status !== GAME_STATUS.ACTIVE) {
    return false;
  }

  // For bumper lotteries with sales dates
  if (this.type === GAME_TYPES.BUMPER) {
    const now = new Date();
    if (this.config.salesStartDate && now < this.config.salesStartDate) {
      return false;
    }
    if (this.config.salesEndDate && now > this.config.salesEndDate) {
      return false;
    }
  }

  return true;
};

// Method to get next draw date/time
gameSchema.methods.getNextDrawDateTime = function() {
  const now = new Date();
  let nextDraw = new Date();

  if (this.type === GAME_TYPES.DAILY) {
    // Set to today's draw time
    const [hours, minutes] = this.config.drawTime.split(':').map(Number);
    nextDraw.setHours(hours, minutes, 0, 0);
    
    // If draw time has passed today, set for tomorrow
    if (nextDraw <= now) {
      nextDraw.setDate(nextDraw.getDate() + 1);
    }
  } else if (this.type === GAME_TYPES.WEEKLY) {
    // Find next occurrence of draw day
    const [hours, minutes] = this.config.drawTime.split(':').map(Number);
    const currentDay = now.getDay();
    const drawDay = this.config.drawDay;
    
    let daysUntilDraw = drawDay - currentDay;
    if (daysUntilDraw < 0 || (daysUntilDraw === 0 && now.getHours() >= hours)) {
      daysUntilDraw += 7;
    }
    
    nextDraw.setDate(now.getDate() + daysUntilDraw);
    nextDraw.setHours(hours, minutes, 0, 0);
  } else if (this.type === GAME_TYPES.BUMPER) {
    nextDraw = new Date(this.config.drawDate);
  }

  return nextDraw;
};

// Method to add to prize pool
gameSchema.methods.addToPrizePool = async function(amount) {
  this.prizePool.current += amount;
  return this.save();
};

const Game = mongoose.model('Game', gameSchema);

export default Game;

