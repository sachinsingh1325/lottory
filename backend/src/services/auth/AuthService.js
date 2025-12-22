import User from '../../models/User.js';
import Wallet from '../../models/Wallet.js';
import OTPService from './OTPService.js';
import TokenService from './TokenService.js';
import { ValidationError, ConflictError, AuthenticationError } from '../../utils/errors.js';
import { USER_ROLES, KYC_STATUS } from '../../utils/constants.js';
import logger from '../../utils/logger.js';

/**
 * Authentication Service
 * Handles user registration, login, and authentication
 */
class AuthService {
  /**
   * Register new user
   */
  async register(userData) {
    try {
      const { email, mobile, firstName, lastName, dateOfBirth, state } = userData;

      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ email }, { mobile }],
      });

      if (existingUser) {
        if (existingUser.email === email) {
          throw new ConflictError('Email already registered');
        }
        if (existingUser.mobile === mobile) {
          throw new ConflictError('Mobile number already registered');
        }
      }

      // Validate age
      const birthDate = new Date(dateOfBirth);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }

      if (age < 18) {
        throw new ValidationError('You must be 18+ to register');
      }

      // Create user
      const user = new User({
        email,
        mobile,
        profile: {
          firstName,
          lastName,
          dateOfBirth: birthDate,
          state: state.toUpperCase(),
        },
        kyc: {
          status: KYC_STATUS.NOT_SUBMITTED,
        },
        role: USER_ROLES.USER,
      });

      await user.save();

      // Create wallet for user
      const wallet = new Wallet({
        userId: user._id,
      });
      await wallet.save();

      // Link wallet to user
      user.walletId = wallet._id;
      await user.save();

      // Send OTP
      const otpResult = await OTPService.generateAndSendOTP(mobile, 'sms');

      logger.info(`New user registered: ${email}`);

      return {
        success: true,
        message: 'Registration successful. OTP sent to mobile.',
        userId: user._id,
        otpSent: otpResult.success,
      };
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Send OTP for login
   */
  async sendLoginOTP(identifier) {
    try {
      // Check if user exists
      const user = await User.findOne({
        $or: [{ email: identifier }, { mobile: identifier }],
      });

      if (!user) {
        throw new AuthenticationError('User not found');
      }

      if (!user.isActive) {
        throw new AuthenticationError('Account is inactive');
      }

      if (user.isBlocked) {
        throw new AuthenticationError('Account is blocked');
      }

      // Determine if identifier is email or mobile
      const isEmail = identifier.includes('@');
      const method = isEmail ? 'email' : 'sms';

      // Generate and send OTP
      const result = await OTPService.generateAndSendOTP(identifier, method);

      return {
        success: true,
        message: `OTP sent to ${method === 'sms' ? 'mobile' : 'email'}`,
        expiresIn: result.expiresIn,
      };
    } catch (error) {
      logger.error('Send login OTP error:', error);
      throw error;
    }
  }

  /**
   * Verify OTP and login
   */
  async verifyOTPAndLogin(identifier, otp) {
    try {
      // Verify OTP
      const otpResult = await OTPService.verifyOTP(identifier, otp);

      if (!otpResult.valid) {
        throw new AuthenticationError(otpResult.reason || 'Invalid OTP');
      }

      // Get user
      const user = await User.findOne({
        $or: [{ email: identifier }, { mobile: identifier }],
      }).populate('walletId');

      if (!user) {
        throw new AuthenticationError('User not found');
      }

      if (!user.isActive) {
        throw new AuthenticationError('Account is inactive');
      }

      if (user.isBlocked) {
        throw new AuthenticationError('Account is blocked');
      }

      // Update last login
      user.lastLoginAt = new Date();
      await user.save();

      // Generate tokens
      const tokens = TokenService.generateTokens(user._id, user.role);

      // Prepare user data (exclude sensitive info)
      const userData = {
        id: user._id,
        email: user.email,
        mobile: user.mobile,
        profile: user.profile,
        role: user.role,
        kyc: {
          status: user.kyc.status,
        },
        wallet: {
          balance: user.walletId?.balance || 0,
          currency: user.walletId?.currency || 'INR',
        },
      };

      logger.info(`User logged in: ${user.email}`);

      return {
        success: true,
        message: 'Login successful',
        token: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: userData,
      };
    } catch (error) {
      logger.error('Verify OTP and login error:', error);
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken) {
    try {
      // Verify refresh token
      const tokenResult = TokenService.verifyRefreshToken(refreshToken);

      if (!tokenResult.valid) {
        throw new AuthenticationError(tokenResult.error || 'Invalid refresh token');
      }

      // Get user
      const user = await User.findById(tokenResult.payload.userId);

      if (!user || !user.isActive || user.isBlocked) {
        throw new AuthenticationError('User not found or inactive');
      }

      // Generate new access token
      const accessToken = TokenService.generateAccessToken(user._id, user.role);

      return {
        success: true,
        accessToken,
      };
    } catch (error) {
      logger.error('Refresh token error:', error);
      throw error;
    }
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(userId) {
    try {
      const user = await User.findById(userId)
        .select('-passwordHash -otp')
        .populate('walletId');

      if (!user) {
        throw new AuthenticationError('User not found');
      }

      return {
        id: user._id,
        email: user.email,
        mobile: user.mobile,
        profile: user.profile,
        role: user.role,
        kyc: user.kyc,
        wallet: {
          balance: user.walletId?.balance || 0,
          currency: user.walletId?.currency || 'INR',
          status: user.walletId?.status || 'active',
        },
        responsibleGaming: user.responsibleGaming,
        preferences: user.preferences,
        isActive: user.isActive,
        createdAt: user.createdAt,
      };
    } catch (error) {
      logger.error('Get current user error:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId, updateData) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new AuthenticationError('User not found');
      }

      // Update allowed fields
      if (updateData.firstName) {
        user.profile.firstName = updateData.firstName;
      }
      if (updateData.lastName) {
        user.profile.lastName = updateData.lastName;
      }
      if (updateData.address) {
        user.profile.address = { ...user.profile.address, ...updateData.address };
      }
      if (updateData.preferences) {
        user.preferences = { ...user.preferences, ...updateData.preferences };
      }

      await user.save();

      return {
        success: true,
        message: 'Profile updated successfully',
        user: await this.getCurrentUser(userId),
      };
    } catch (error) {
      logger.error('Update profile error:', error);
      throw error;
    }
  }
}

export default new AuthService();

