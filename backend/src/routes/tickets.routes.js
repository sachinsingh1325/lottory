import express from 'express';
import {
  purchaseTickets,
  getUserTickets,
  getTicketById,
  claimPrize,
} from '../controllers/ticketController.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { complianceCheck, checkSpendingLimit } from '../middleware/compliance.middleware.js';

const router = express.Router();

/**
 * Ticket Routes
 * Base path: /api/v1/tickets
 */

// All routes require authentication
router.use(authenticate);
router.use(complianceCheck);

// Ticket operations
router.post('/purchase', checkSpendingLimit('daily'), purchaseTickets);
router.get('/', getUserTickets);
router.get('/:ticketId', getTicketById);
router.post('/:ticketId/claim', claimPrize);

export default router;

