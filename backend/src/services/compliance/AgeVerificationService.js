import { MINIMUM_AGE } from '../../utils/constants.js';
import { AgeRestrictionError } from '../../utils/errors.js';
import logger from '../../utils/logger.js';

/**
 * Age Verification Service
 * Handles age verification (18+ requirement)
 */
class AgeVerificationService {
  /**
   * Calculate age from date of birth
   */
  calculateAge(dateOfBirth) {
    if (!dateOfBirth) {
      return null;
    }

    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  /**
   * Check if user is adult (18+)
   */
  isAdult(dateOfBirth) {
    const age = this.calculateAge(dateOfBirth);
    return age !== null && age >= MINIMUM_AGE;
  }

  /**
   * Verify age and throw error if not adult
   */
  verifyAge(dateOfBirth) {
    if (!this.isAdult(dateOfBirth)) {
      throw new AgeRestrictionError();
    }
    return true;
  }

  /**
   * Get age information
   */
  getAgeInfo(dateOfBirth) {
    const age = this.calculateAge(dateOfBirth);
    const isAdult = age !== null && age >= MINIMUM_AGE;

    return {
      age,
      isAdult,
      minimumAge: MINIMUM_AGE,
      meetsRequirement: isAdult,
    };
  }
}

export default new AgeVerificationService();

