import AuthService from '../services/auth/AuthService.js';
import { ValidationError } from '../utils/errors.js';
import logger from '../utils/logger.js';

/**
 * Authentication Controller
 * Handles HTTP requests for authentication endpoints
 */

/**
 * Register new user
 * POST /api/v1/auth/register
 */
export const register = async (req, res, next) => {
  try {
    const { email, mobile, firstName, lastName, dateOfBirth, state } = req.body;

    // Validation
    if (!email || !mobile || !firstName || !lastName || !dateOfBirth || !state) {
      throw new ValidationError('All fields are required');
    }

    // Email validation
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
      throw new ValidationError('Invalid email format');
    }

    // Mobile validation (basic)
    if (mobile.length < 10) {
      throw new ValidationError('Invalid mobile number');
    }

    const result = await AuthService.register({
      email,
      mobile,
      firstName,
      lastName,
      dateOfBirth,
      state,
    });

    res.status(201).json({
      success: true,
      message: result.message,
      data: {
        userId: result.userId,
        otpSent: result.otpSent,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Send OTP for login
 * POST /api/v1/auth/send-otp
 */
export const sendOTP = async (req, res, next) => {
  try {
    const { email, mobile } = req.body;

    if (!email && !mobile) {
      throw new ValidationError('Email or mobile number is required');
    }

    const identifier = email || mobile;
    const result = await AuthService.sendLoginOTP(identifier);

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        expiresIn: result.expiresIn,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify OTP and login
 * POST /api/v1/auth/verify-otp
 */
export const verifyOTP = async (req, res, next) => {
  try {
    const { email, mobile, otp } = req.body;

    if ((!email && !mobile) || !otp) {
      throw new ValidationError('Email/mobile and OTP are required');
    }

    const identifier = email || mobile;
    const result = await AuthService.verifyOTPAndLogin(identifier, otp);

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        token: result.token,
        refreshToken: result.refreshToken,
        user: result.user,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh access token
 * POST /api/v1/auth/refresh
 */
export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new ValidationError('Refresh token is required');
    }

    const result = await AuthService.refreshToken(refreshToken);

    res.status(200).json({
      success: true,
      data: {
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 * GET /api/v1/auth/me
 */
export const getCurrentUser = async (req, res, next) => {
  try {
    const userId = req.userId;
    const user = await AuthService.getCurrentUser(userId);

    res.status(200).json({
      success: true,
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 * PUT /api/v1/auth/profile
 */
export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.userId;
    const updateData = req.body;

    const result = await AuthService.updateProfile(userId, updateData);

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    next(error);
  }
};

