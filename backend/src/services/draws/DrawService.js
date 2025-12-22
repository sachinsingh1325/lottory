import DrawResult from '../../models/DrawResult.js';
import Game from '../../models/Game.js';
import Ticket from '../../models/Ticket.js';
import Wallet from '../../models/Wallet.js';
import Transaction from '../../models/Transaction.js';
import RNGService from './RNGService.js';
import WalletService from '../wallet/WalletService.js';
import { DRAW_STATUS, TRANSACTION_TYPES, TRANSACTION_STATUS } from '../../utils/constants.js';
import { NotFoundError, ValidationError } from '../../utils/errors.js';
import logger from '../../utils/logger.js';

/**
 * Draw Service
 * Handles draw execution, winner calculation, and prize distribution
 */
class DrawService {
  /**
   * Execute draw for a game
   */
  async executeDraw(gameId, adminId = null) {
    try {
      const game = await Game.findById(gameId);
      if (!game) {
        throw new NotFoundError('Game');
      }

      if (game.status !== 'active') {
        throw new ValidationError('Game is not active');
      }

      // Get next draw date/time
      const nextDrawDateTime = game.getNextDrawDateTime();
      const now = new Date();

      // Check if draw time has arrived (allow 1 minute buffer)
      const timeDiff = nextDrawDateTime.getTime() - now.getTime();
      if (timeDiff > 60000 && !adminId) {
        throw new ValidationError('Draw time has not arrived yet');
      }

      // Get all active tickets for this game
      const tickets = await Ticket.find({
        gameId,
        status: 'active',
      }).populate('userId');

      if (tickets.length === 0) {
        throw new ValidationError('No tickets sold for this draw');
      }

      // Generate draw number
      const drawNumber = DrawResult.generateDrawNumber(game.type, nextDrawDateTime);

      // Create draw result
      const drawResult = new DrawResult({
        drawNumber,
        gameId,
        gameType: game.type,
        drawDate: nextDrawDateTime,
        status: DRAW_STATUS.IN_PROGRESS,
        totalTicketsSold: tickets.length,
        totalPrizePool: game.prizePool.current,
        executionType: adminId ? 'manual' : 'automatic',
        executedBy: adminId,
      });

      // Generate winning numbers based on game type
      let winningNumbers;
      let rngProof;

      if (game.rngProvider === 'internal' || !game.rngProvider) {
        // Use internal RNG
        if (game.isSkillBased) {
          // For skill-based, use provably fair
          const seed = game.rngSeed || RNGService.generateSeed();
          const nonce = Date.now();
          const result = RNGService.provablyFairLotteryNumbers(seed, nonce, 6, 1, 49);
          winningNumbers = result.numbers;
          rngProof = {
            seed: result.seed,
            hash: result.hash,
            algorithm: 'SHA-256',
            timestamp: new Date(),
          };
        } else {
          // Standard RNG
          winningNumbers = RNGService.generateLotteryNumbers(6, 1, 49);
          rngProof = {
            algorithm: 'crypto.randomBytes',
            timestamp: new Date(),
          };
        }
      } else {
        // Placeholder for third-party RNG
        winningNumbers = RNGService.generateLotteryNumbers(6, 1, 49);
        rngProof = {
          provider: game.rngProvider,
          timestamp: new Date(),
        };
      }

      drawResult.winningNumbers = winningNumbers;
      drawResult.rngProof = rngProof;
      await drawResult.save();

      // Calculate winners
      await this.calculateWinners(drawResult, tickets, game);

      // Distribute prizes
      await this.distributePrizes(drawResult, game);

      // Mark draw as completed
      await drawResult.markCompleted();

      // Update game prize pool
      game.prizePool.current = 0; // Reset after distribution
      await game.save();

      logger.info(`Draw executed: ${drawNumber}, Winners: ${drawResult.winners.length}`);

      return drawResult;
    } catch (error) {
      logger.error('Execute draw error:', error);
      throw error;
    }
  }

  /**
   * Calculate winners based on matching numbers
   */
  async calculateWinners(drawResult, tickets, game) {
    const winningNumbers = new Set(drawResult.winningNumbers);
    const winnersByRank = {};

    // Check each ticket
    for (const ticket of tickets) {
      const ticketNumbers = new Set(ticket.numbers);
      let matches = 0;

      // Count matching numbers
      for (const num of ticketNumbers) {
        if (winningNumbers.has(num)) {
          matches++;
        }
      }

      // Determine rank based on matches
      let rank = null;
      if (matches === 6) rank = 1; // First prize
      else if (matches === 5) rank = 2; // Second prize
      else if (matches === 4) rank = 3; // Third prize
      else if (matches === 3) rank = 4; // Fourth prize

      if (rank) {
        if (!winnersByRank[rank]) {
          winnersByRank[rank] = [];
        }
        winnersByRank[rank].push(ticket);
      } else {
        // Mark as lost
        await ticket.markAsLost();
        ticket.drawId = drawResult._id;
        await ticket.save();
      }
    }

    // Calculate prize amounts and update tickets
    for (const [rankStr, rankTickets] of Object.entries(winnersByRank)) {
      const rank = parseInt(rankStr);
      const prizeConfig = game.config.prizeDistribution.find(p => p.rank === rank);

      if (!prizeConfig) continue;

      let prizeAmount = 0;
      if (prizeConfig.fixedAmount) {
        prizeAmount = prizeConfig.fixedAmount;
      } else if (prizeConfig.percentage) {
        prizeAmount = Math.floor((drawResult.totalPrizePool * prizeConfig.percentage) / 100);
      }

      // Split prize among winners of same rank
      const prizePerWinner = Math.floor(prizeAmount / rankTickets.length);

      for (const ticket of rankTickets) {
        await ticket.markAsWon(rank, prizePerWinner);
        ticket.drawId = drawResult._id;
        await ticket.save();

        drawResult.winners.push({
          ticketId: ticket._id,
          userId: ticket.userId,
          rank,
          prizeAmount: prizePerWinner,
          claimed: false,
        });
      }
    }

    await drawResult.save();
  }

  /**
   * Distribute prizes to winners' wallets
   */
  async distributePrizes(drawResult, game) {
    let totalDistributed = 0;
    const distributionBreakdown = {};

    for (const winner of drawResult.winners) {
      try {
        // Credit wallet
        await WalletService.credit(winner.userId, winner.prizeAmount);

        // Create transaction
        const transaction = new Transaction({
          userId: winner.userId,
          walletId: (await Wallet.findOne({ userId: winner.userId }))._id,
          type: TRANSACTION_TYPES.PRIZE_WIN,
          amount: winner.prizeAmount,
          status: TRANSACTION_STATUS.SUCCESS,
          description: `Prize won - Rank ${winner.rank}`,
          metadata: {
            ticketId: winner.ticketId,
            drawId: drawResult._id,
            gameId: game._id,
          },
        });
        await transaction.save();

        totalDistributed += winner.prizeAmount;

        // Track distribution by rank
        if (!distributionBreakdown[winner.rank]) {
          distributionBreakdown[winner.rank] = {
            rank: winner.rank,
            count: 0,
            totalAmount: 0,
          };
        }
        distributionBreakdown[winner.rank].count++;
        distributionBreakdown[winner.rank].totalAmount += winner.prizeAmount;
      } catch (error) {
        logger.error(`Error distributing prize to user ${winner.userId}:`, error);
      }
    }

    // Update draw result with distribution info
    drawResult.prizeDistribution = {
      totalDistributed,
      unclaimedAmount: drawResult.totalPrizePool - totalDistributed,
      distributionBreakdown: Object.values(distributionBreakdown),
    };

    await drawResult.save();
  }

  /**
   * Get draw by ID
   */
  async getDrawById(drawId) {
    const draw = await DrawResult.findById(drawId)
      .populate('gameId')
      .populate('winners.userId', 'email profile')
      .populate('winners.ticketId', 'ticketNumber numbers');

    if (!draw) {
      throw new NotFoundError('Draw');
    }

    return draw;
  }

  /**
   * Get draws for a game
   */
  async getDrawsByGame(gameId, filters = {}) {
    const { page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const query = { gameId };

    const [draws, total] = await Promise.all([
      DrawResult.find(query)
        .sort({ drawDate: -1 })
        .skip(skip)
        .limit(limit)
        .populate('gameId', 'name type'),
      DrawResult.countDocuments(query),
    ]);

    return {
      draws,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get upcoming draws
   */
  async getUpcomingDraws() {
    const now = new Date();
    const draws = await DrawResult.find({
      status: DRAW_STATUS.SCHEDULED,
      drawDate: { $gte: now },
    })
      .sort({ drawDate: 1 })
      .limit(10)
      .populate('gameId', 'name type');

    return draws;
  }
}

export default new DrawService();

