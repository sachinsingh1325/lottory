import jwt from 'jsonwebtoken';
import config from '../../config/env.js';
import logger from '../../utils/logger.js';

/**
 * Token Service
 * Handles JWT token generation and verification
 */
class TokenService {
  /**
   * Generate access token
   */
  generateAccessToken(userId, role) {
    try {
      const payload = {
        userId: userId.toString(),
        role,
        type: 'access',
      };

      const token = jwt.sign(payload, config.jwt.secret, {
        expiresIn: config.jwt.expiresIn,
      });

      return token;
    } catch (error) {
      logger.error('Error generating access token:', error);
      throw error;
    }
  }

  /**
   * Generate refresh token
   */
  generateRefreshToken(userId) {
    try {
      const payload = {
        userId: userId.toString(),
        type: 'refresh',
      };

      const token = jwt.sign(payload, config.jwt.refreshSecret, {
        expiresIn: config.jwt.refreshExpiresIn,
      });

      return token;
    } catch (error) {
      logger.error('Error generating refresh token:', error);
      throw error;
    }
  }

  /**
   * Generate both tokens
   */
  generateTokens(userId, role) {
    const accessToken = this.generateAccessToken(userId, role);
    const refreshToken = this.generateRefreshToken(userId);

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * Verify access token
   */
  verifyAccessToken(token) {
    try {
      const decoded = jwt.verify(token, config.jwt.secret);
      return {
        valid: true,
        payload: decoded,
      };
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return {
          valid: false,
          expired: true,
          error: 'Token expired',
        };
      }
      return {
        valid: false,
        expired: false,
        error: 'Invalid token',
      };
    }
  }

  /**
   * Verify refresh token
   */
  verifyRefreshToken(token) {
    try {
      const decoded = jwt.verify(token, config.jwt.refreshSecret);
      return {
        valid: true,
        payload: decoded,
      };
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return {
          valid: false,
          expired: true,
          error: 'Refresh token expired',
        };
      }
      return {
        valid: false,
        expired: false,
        error: 'Invalid refresh token',
      };
    }
  }

  /**
   * Decode token without verification (for inspection)
   */
  decodeToken(token) {
    try {
      return jwt.decode(token);
    } catch (error) {
      logger.error('Error decoding token:', error);
      return null;
    }
  }
}

export default new TokenService();

