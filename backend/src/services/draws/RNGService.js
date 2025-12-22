import crypto from 'crypto';
import logger from '../../utils/logger.js';

/**
 * RNG Service
 * Provides cryptographically secure random number generation
 * Supports provably fair random number generation
 */
class RNGService {
  /**
   * Generate secure random number between min and max (inclusive)
   */
  generateRandomNumber(min, max) {
    if (min > max) {
      throw new Error('Min must be less than or equal to max');
    }

    const range = max - min + 1;
    const bytesNeeded = Math.ceil(Math.log2(range) / 8);
    const maxValid = Math.floor(256 ** bytesNeeded / range) * range - 1;

    let randomValue;
    do {
      const randomBytes = crypto.randomBytes(bytesNeeded);
      randomValue = 0;
      for (let i = 0; i < bytesNeeded; i++) {
        randomValue = randomValue * 256 + randomBytes[i];
      }
    } while (randomValue > maxValid);

    return min + (randomValue % range);
  }

  /**
   * Generate multiple unique random numbers
   */
  generateUniqueRandomNumbers(count, min, max) {
    if (count > (max - min + 1)) {
      throw new Error('Cannot generate more unique numbers than available in range');
    }

    const numbers = new Set();
    while (numbers.size < count) {
      numbers.add(this.generateRandomNumber(min, max));
    }

    return Array.from(numbers).sort((a, b) => a - b);
  }

  /**
   * Generate lottery numbers (typically 6 numbers from 1-49 or similar)
   */
  generateLotteryNumbers(count = 6, min = 1, max = 49) {
    return this.generateUniqueRandomNumbers(count, min, max);
  }

  /**
   * Generate seed for provably fair RNG
   */
  generateSeed() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Generate hash from seed
   */
  generateHash(seed) {
    return crypto.createHash('sha256').update(seed).digest('hex');
  }

  /**
   * Provably fair random number generation
   * Uses seed + nonce to generate deterministic but unpredictable numbers
   */
  provablyFairRandom(seed, nonce, min, max) {
    const combined = `${seed}:${nonce}`;
    const hash = crypto.createHash('sha256').update(combined).digest('hex');
    const randomValue = parseInt(hash.substring(0, 8), 16);
    const range = max - min + 1;
    return min + (randomValue % range);
  }

  /**
   * Generate provably fair lottery numbers
   */
  provablyFairLotteryNumbers(seed, nonce, count = 6, min = 1, max = 49) {
    const numbers = new Set();
    let currentNonce = nonce;

    while (numbers.size < count) {
      const num = this.provablyFairRandom(seed, currentNonce, min, max);
      numbers.add(num);
      currentNonce++;
    }

    return {
      numbers: Array.from(numbers).sort((a, b) => a - b),
      seed,
      nonce,
      hash: this.generateHash(seed),
    };
  }

  /**
   * Verify provably fair result
   */
  verifyProvablyFair(seed, nonce, numbers, expectedHash) {
    const hash = this.generateHash(seed);
    if (hash !== expectedHash) {
      return { valid: false, reason: 'Hash mismatch' };
    }

    const generated = this.provablyFairLotteryNumbers(seed, nonce, numbers.length);
    const match = JSON.stringify(generated.numbers) === JSON.stringify(numbers);

    return {
      valid: match,
      reason: match ? 'Valid' : 'Numbers do not match',
    };
  }
}

export default new RNGService();

