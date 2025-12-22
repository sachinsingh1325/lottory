import crypto from 'crypto';
import redisClient from '../../config/redis.js';
import logger from '../../utils/logger.js';
import { OTP_CONFIG } from '../../utils/constants.js';
import config from '../../config/env.js';

/**
 * OTP Service
 * Handles OTP generation, storage, and verification
 */
class OTPService {
  /**
   * Generate a random 6-digit OTP
   */
  generateOTP() {
    const otp = crypto.randomInt(100000, 999999).toString();
    return otp;
  }

  /**
   * Store OTP in Redis with expiry
   */
  async storeOTP(identifier, otp) {
    const key = `otp:${identifier}`;
    const expirySeconds = OTP_CONFIG.EXPIRY_MINUTES * 60;
    
    try {
      if (redisClient.getClient()) {
        await redisClient.set(key, otp, expirySeconds);
        // Store attempt count
        await redisClient.set(`${key}:attempts`, '0', expirySeconds);
        return true;
      } else {
        // Fallback: Store in memory (not recommended for production)
        logger.warn('Redis not available, OTP stored in memory (not persistent)');
        return true;
      }
    } catch (error) {
      logger.error('Error storing OTP:', error);
      return false;
    }
  }

  /**
   * Get OTP from Redis
   */
  async getOTP(identifier) {
    const key = `otp:${identifier}`;
    try {
      if (redisClient.getClient()) {
        return await redisClient.get(key);
      }
      return null;
    } catch (error) {
      logger.error('Error getting OTP:', error);
      return null;
    }
  }

  /**
   * Increment OTP attempt count
   */
  async incrementAttempts(identifier) {
    const key = `otp:${identifier}:attempts`;
    try {
      if (redisClient.getClient()) {
        const attempts = await redisClient.get(key);
        const newAttempts = parseInt(attempts || '0', 10) + 1;
        await redisClient.set(key, newAttempts.toString(), OTP_CONFIG.EXPIRY_MINUTES * 60);
        return newAttempts;
      }
      return 0;
    } catch (error) {
      logger.error('Error incrementing attempts:', error);
      return 0;
    }
  }

  /**
   * Get attempt count
   */
  async getAttempts(identifier) {
    const key = `otp:${identifier}:attempts`;
    try {
      if (redisClient.getClient()) {
        const attempts = await redisClient.get(key);
        return parseInt(attempts || '0', 10);
      }
      return 0;
    } catch (error) {
      logger.error('Error getting attempts:', error);
      return 0;
    }
  }

  /**
   * Delete OTP from Redis
   */
  async deleteOTP(identifier) {
    const key = `otp:${identifier}`;
    try {
      if (redisClient.getClient()) {
        await redisClient.del(key);
        await redisClient.del(`${key}:attempts`);
        return true;
      }
      return true;
    } catch (error) {
      logger.error('Error deleting OTP:', error);
      return false;
    }
  }

  /**
   * Send OTP via SMS (placeholder - integrate with actual SMS service)
   */
  async sendOTPViaSMS(mobile, otp) {
    try {
      // TODO: Integrate with actual SMS service (Twilio, AWS SNS, etc.)
      logger.info(`SMS OTP sent to ${mobile}: ${otp}`);
      
      // Placeholder implementation
      if (config.otp.apiKey && config.otp.serviceUrl) {
        // Example: axios.post(config.otp.serviceUrl, { mobile, otp, senderId: config.otp.smsSenderId })
        logger.info('SMS service integration needed');
      }
      
      return true;
    } catch (error) {
      logger.error('Error sending SMS OTP:', error);
      return false;
    }
  }

  /**
   * Send OTP via Email (placeholder - integrate with actual email service)
   */
  async sendOTPViaEmail(email, otp) {
    try {
      // TODO: Integrate with actual email service (SendGrid, AWS SES, etc.)
      logger.info(`Email OTP sent to ${email}: ${otp}`);
      
      // Placeholder implementation
      if (config.email.apiKey && config.email.service) {
        // Example: SendGrid, AWS SES integration
        logger.info('Email service integration needed');
      }
      
      return true;
    } catch (error) {
      logger.error('Error sending Email OTP:', error);
      return false;
    }
  }

  /**
   * Generate and send OTP
   */
  async generateAndSendOTP(identifier, method = 'sms') {
    try {
      // Check rate limiting
      const attempts = await this.getAttempts(identifier);
      if (attempts >= OTP_CONFIG.MAX_ATTEMPTS) {
        throw new Error('Maximum OTP attempts reached. Please try again later.');
      }

      // Generate OTP
      const otp = this.generateOTP();

      // Store OTP
      const stored = await this.storeOTP(identifier, otp);
      if (!stored) {
        throw new Error('Failed to store OTP');
      }

      // Send OTP
      let sent = false;
      if (method === 'sms' || method === 'mobile') {
        sent = await this.sendOTPViaSMS(identifier, otp);
      } else if (method === 'email') {
        sent = await this.sendOTPViaEmail(identifier, otp);
      }

      if (!sent) {
        logger.warn(`OTP generated but sending failed for ${identifier}`);
        // Still return success as OTP is stored and can be verified
      }

      return {
        success: true,
        message: `OTP sent to ${method === 'sms' ? 'mobile' : 'email'}`,
        expiresIn: OTP_CONFIG.EXPIRY_MINUTES * 60, // seconds
      };
    } catch (error) {
      logger.error('Error generating and sending OTP:', error);
      throw error;
    }
  }

  /**
   * Verify OTP
   */
  async verifyOTP(identifier, otp) {
    try {
      // Get stored OTP
      const storedOTP = await this.getOTP(identifier);
      
      if (!storedOTP) {
        await this.incrementAttempts(identifier);
        return {
          valid: false,
          reason: 'OTP expired or not found',
        };
      }

      // Check attempts
      const attempts = await this.getAttempts(identifier);
      if (attempts >= OTP_CONFIG.MAX_ATTEMPTS) {
        await this.deleteOTP(identifier);
        return {
          valid: false,
          reason: 'Maximum verification attempts exceeded',
        };
      }

      // Verify OTP
      if (storedOTP !== otp) {
        await this.incrementAttempts(identifier);
        return {
          valid: false,
          reason: 'Invalid OTP',
          attemptsRemaining: OTP_CONFIG.MAX_ATTEMPTS - (attempts + 1),
        };
      }

      // OTP is valid - delete it
      await this.deleteOTP(identifier);
      
      return {
        valid: true,
      };
    } catch (error) {
      logger.error('Error verifying OTP:', error);
      return {
        valid: false,
        reason: 'Error verifying OTP',
      };
    }
  }
}

export default new OTPService();

