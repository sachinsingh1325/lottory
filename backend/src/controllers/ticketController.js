import TicketService from '../services/tickets/TicketService.js';
import { ValidationError } from '../utils/errors.js';

/**
 * Ticket Controller
 * Handles HTTP requests for ticket endpoints
 */

/**
 * Purchase tickets
 * POST /api/v1/tickets/purchase
 */
export const purchaseTickets = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { gameId, quantity, numbers } = req.body;

    if (!gameId) {
      throw new ValidationError('Game ID is required');
    }

    if (!quantity || quantity < 1) {
      throw new ValidationError('Quantity must be at least 1');
    }

    const result = await TicketService.purchaseTickets(
      userId,
      gameId,
      quantity,
      numbers
    );

    res.status(201).json({
      success: true,
      message: 'Tickets purchased successfully',
      data: {
        tickets: result.tickets,
        totalAmount: result.totalAmount / 100, // Convert to rupees
        transactionId: result.transactionId,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user tickets
 * GET /api/v1/tickets
 */
export const getUserTickets = async (req, res, next) => {
  try {
    const userId = req.userId;
    const filters = {
      gameId: req.query.gameId,
      status: req.query.status,
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
    };

    const result = await TicketService.getUserTickets(userId, filters);

    res.status(200).json({
      success: true,
      data: {
        tickets: result.tickets,
        pagination: result.pagination,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get ticket by ID
 * GET /api/v1/tickets/:ticketId
 */
export const getTicketById = async (req, res, next) => {
  try {
    const { ticketId } = req.params;
    const userId = req.userId;

    const ticket = await TicketService.getTicketById(ticketId, userId);

    res.status(200).json({
      success: true,
      data: {
        ticket,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Claim prize
 * POST /api/v1/tickets/:ticketId/claim
 */
export const claimPrize = async (req, res, next) => {
  try {
    const { ticketId } = req.params;
    const userId = req.userId;

    const result = await TicketService.claimPrize(ticketId, userId);

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        ticket: result.ticket,
      },
    });
  } catch (error) {
    next(error);
  }
};

