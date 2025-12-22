import AdminService from '../services/admin/AdminService.js';
import GameService from '../services/games/GameService.js';
import { ValidationError } from '../utils/errors.js';

/**
 * Admin Controller
 * Handles HTTP requests for admin endpoints
 */

/**
 * Get dashboard statistics
 * GET /api/v1/admin/dashboard
 */
export const getDashboard = async (req, res, next) => {
  try {
    const stats = await AdminService.getDashboardStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get users
 * GET /api/v1/admin/users
 */
export const getUsers = async (req, res, next) => {
  try {
    const filters = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      search: req.query.search,
      status: req.query.status,
      role: req.query.role,
    };

    const result = await AdminService.getUsers(filters);

    res.status(200).json({
      success: true,
      data: {
        users: result.users,
        pagination: result.pagination,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user details
 * GET /api/v1/admin/users/:userId
 */
export const getUserDetails = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const result = await AdminService.getUserDetails(userId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Block/unblock user
 * PUT /api/v1/admin/users/:userId/block
 */
export const toggleUserBlock = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { block, reason } = req.body;
    const adminId = req.userId;

    const user = await AdminService.toggleUserBlock(userId, block, reason, adminId);

    res.status(200).json({
      success: true,
      message: `User ${block ? 'blocked' : 'unblocked'} successfully`,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify KYC
 * PUT /api/v1/admin/users/:userId/verify-kyc
 */
export const verifyKYC = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { verified } = req.body;
    const adminId = req.userId;

    const user = await AdminService.verifyKYC(userId, verified, adminId);

    res.status(200).json({
      success: true,
      message: `KYC ${verified ? 'verified' : 'rejected'} successfully`,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create game
 * POST /api/v1/admin/games
 */
export const createGame = async (req, res, next) => {
  try {
    const adminId = req.userId;
    const game = await GameService.createGame(req.body, adminId);

    res.status(201).json({
      success: true,
      message: 'Game created successfully',
      data: { game },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update game
 * PUT /api/v1/admin/games/:gameId
 */
export const updateGame = async (req, res, next) => {
  try {
    const { gameId } = req.params;
    const adminId = req.userId;
    const game = await GameService.updateGame(gameId, req.body, adminId);

    res.status(200).json({
      success: true,
      message: 'Game updated successfully',
      data: { game },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete game
 * DELETE /api/v1/admin/games/:gameId
 */
export const deleteGame = async (req, res, next) => {
  try {
    const { gameId } = req.params;
    const adminId = req.userId;
    await GameService.deleteGame(gameId, adminId);

    res.status(200).json({
      success: true,
      message: 'Game deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Trigger draw
 * POST /api/v1/admin/games/:gameId/draw
 */
export const triggerDraw = async (req, res, next) => {
  try {
    const { gameId } = req.params;
    const adminId = req.userId;
    const draw = await AdminService.triggerDraw(gameId, adminId);

    res.status(200).json({
      success: true,
      message: 'Draw executed successfully',
      data: { draw },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Approve withdrawal
 * PUT /api/v1/admin/transactions/:transactionId/approve
 */
export const approveWithdrawal = async (req, res, next) => {
  try {
    const { transactionId } = req.params;
    const adminId = req.userId;
    const result = await AdminService.processWithdrawal(transactionId, true, adminId);

    res.status(200).json({
      success: true,
      message: 'Withdrawal approved',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reject withdrawal
 * PUT /api/v1/admin/transactions/:transactionId/reject
 */
export const rejectWithdrawal = async (req, res, next) => {
  try {
    const { transactionId } = req.params;
    const adminId = req.userId;
    const result = await AdminService.processWithdrawal(transactionId, false, adminId);

    res.status(200).json({
      success: true,
      message: 'Withdrawal rejected',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get state rules
 * GET /api/v1/admin/state-rules
 */
export const getStateRules = async (req, res, next) => {
  try {
    const rules = await AdminService.getStateRules();

    res.status(200).json({
      success: true,
      data: { rules },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update state rule
 * PUT /api/v1/admin/state-rules/:stateCode
 */
export const updateStateRule = async (req, res, next) => {
  try {
    const { stateCode } = req.params;
    const adminId = req.userId;
    const rule = await AdminService.updateStateRule(stateCode, req.body, adminId);

    res.status(200).json({
      success: true,
      message: 'State rule updated successfully',
      data: { rule },
    });
  } catch (error) {
    next(error);
  }
};

