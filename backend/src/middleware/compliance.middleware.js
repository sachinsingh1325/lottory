import GeoRestrictionService from '../services/compliance/GeoRestrictionService.js';
import AgeVerificationService from '../services/compliance/AgeVerificationService.js';
import SpendingLimitService from '../services/compliance/SpendingLimitService.js';
import { GameNotAvailableError, AgeRestrictionError, KYCRequiredError } from '../utils/errors.js';
import { KYC_STATUS } from '../utils/constants.js';

/**
 * Compliance Middleware
 * Handles geo-restriction, age verification, and spending limits
 */

/**
 * Check if user's state allows gaming
 */
export const checkStateAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      return next();
    }

    const userState = req.user.profile?.state;

    if (!userState) {
      return next(new Error('User state not set'));
    }

    const isAllowed = await GeoRestrictionService.isStateAllowed(userState);

    if (!isAllowed) {
      return next(new GameNotAvailableError(userState));
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Check if game is available in user's state
 */
export const checkGameAvailability = async (req, res, next) => {
  try {
    if (!req.user) {
      return next();
    }

    const gameId = req.params.gameId || req.body.gameId;
    const userState = req.user.profile?.state;

    if (!gameId) {
      return next();
    }

    if (!userState) {
      return next(new Error('User state not set'));
    }

    const availability = await GeoRestrictionService.isGameAvailableInState(gameId, userState);

    if (!availability.available) {
      return next(new GameNotAvailableError(userState));
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Verify user is 18+
 */
export const verifyAge = async (req, res, next) => {
  try {
    if (!req.user) {
      return next();
    }

    const dateOfBirth = req.user.profile?.dateOfBirth;

    if (!dateOfBirth) {
      return next(new Error('Date of birth not set'));
    }

    AgeVerificationService.verifyAge(dateOfBirth);

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Check KYC verification
 */
export const checkKYC = async (req, res, next) => {
  try {
    if (!req.user) {
      return next();
    }

    if (req.user.kyc?.status !== KYC_STATUS.VERIFIED) {
      return next(new KYCRequiredError());
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Check spending limits before transaction
 */
export const checkSpendingLimit = (limitType = 'daily') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return next();
      }

      const amount = req.body.amount || req.body.price || 0;

      if (amount <= 0) {
        return next();
      }

      await SpendingLimitService.checkSpendingLimit(req.user._id, amount, limitType);

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Combined compliance check (state + age + KYC)
 */
export const complianceCheck = async (req, res, next) => {
  try {
    // Check state access
    await checkStateAccess(req, res, (err) => {
      if (err) return next(err);
    });

    // Verify age
    await verifyAge(req, res, (err) => {
      if (err) return next(err);
    });

    // For withdrawals, check KYC
    if (req.path.includes('withdraw')) {
      await checkKYC(req, res, (err) => {
        if (err) return next(err);
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

