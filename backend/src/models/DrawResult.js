import mongoose from 'mongoose';
import { DRAW_STATUS } from '../utils/constants.js';

/**
 * DrawResult Model
 * Represents completed lottery draws with winning numbers and results
 */
const drawResultSchema = new mongoose.Schema({
  drawNumber: {
    type: String,
    required: [true, 'Draw number is required'],
    unique: true,
  },
  gameId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Game',
    required: [true, 'Game ID is required'],
  },
  gameType: {
    type: String,
    required: true,
  },
  drawDate: {
    type: Date,
    required: [true, 'Draw date is required'],
  },
  drawTime: {
    type: Date,
    // Actual draw execution time
  },
  status: {
    type: String,
    enum: Object.values(DRAW_STATUS),
    default: DRAW_STATUS.SCHEDULED,
  },
  winningNumbers: [{
    type: Number,
    required: true,
  }],
  bonusNumbers: [{
    type: Number,
  }],
  totalTicketsSold: {
    type: Number,
    default: 0,
  },
  totalPrizePool: {
    type: Number,
    default: 0,
  },
  winners: [{
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ticket',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    rank: {
      type: Number,
      required: true,
    },
    prizeAmount: {
      type: Number,
      required: true,
    },
    claimed: {
      type: Boolean,
      default: false,
    },
    claimedAt: Date,
  }],
  prizeDistribution: {
    totalDistributed: {
      type: Number,
      default: 0,
    },
    unclaimedAmount: {
      type: Number,
      default: 0,
    },
    distributionBreakdown: [{
      rank: Number,
      count: Number,
      totalAmount: Number,
    }],
  },
  rngProof: {
    seed: String,
    hash: String,
    algorithm: String,
    timestamp: Date,
  },
  executedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    // Admin who triggered (if manual)
  },
  executionType: {
    type: String,
    enum: ['automatic', 'manual'],
    default: 'automatic',
  },
}, {
  timestamps: true,
});

// Indexes
drawResultSchema.index({ drawNumber: 1 }, { unique: true });
drawResultSchema.index({ gameId: 1, drawDate: -1 });
drawResultSchema.index({ status: 1 });
drawResultSchema.index({ drawDate: -1 });

// Method to mark as completed
drawResultSchema.methods.markCompleted = async function() {
  this.status = DRAW_STATUS.COMPLETED;
  this.drawTime = new Date();
  return this.save();
};

// Method to add winner
drawResultSchema.methods.addWinner = function(ticketId, userId, rank, prizeAmount) {
  this.winners.push({
    ticketId,
    userId,
    rank,
    prizeAmount,
    claimed: false,
  });
  return this.save();
};

// Static method to generate draw number
drawResultSchema.statics.generateDrawNumber = function(gameType, drawDate) {
  const dateStr = drawDate.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStr = drawDate.toTimeString().slice(0, 5).replace(':', '');
  return `DRW-${gameType.toUpperCase()}-${dateStr}-${timeStr}`;
};

const DrawResult = mongoose.model('DrawResult', drawResultSchema);

export default DrawResult;

