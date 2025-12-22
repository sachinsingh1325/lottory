import { createClient } from 'redis';
import logger from '../utils/logger.js';

/**
 * Redis Client Configuration
 * Compatible with redis v4+
 */
class RedisClient {
  constructor() {
    this.client = null;
  }

  async connect() {
    try {
      if (process.env.REDIS_ENABLED !== 'true') {
        logger.warn('⚠️ Redis is disabled via env');
        return null;
      }
  
      const redisConfig = {
        socket: {
          host: process.env.REDIS_HOST || 'localhost',
          port: process.env.REDIS_PORT || 6379,
        },
        password: process.env.REDIS_PASSWORD || undefined,
      };
  
      this.client = redis.createClient(redisConfig);
  
      this.client.on('error', (err) => {
        logger.error('Redis Client Error:', err);
      });
  
      await this.client.connect();
      logger.info('✅ Redis connected');
      return this.client;
  
    } catch (error) {
      logger.error('❌ Redis connection failed:', error);
      return null;
    }
  }
  

  async disconnect() {
    if (this.client) {
      await this.client.quit();
      logger.info('Redis disconnected');
    }
  }
  
  getClient() {
    return this.client;
  }

  // ---------- Helpers ----------
  async get(key) {
    if (!this.client) return null;
    return await this.client.get(key);
  }

  async set(key, value, expirySeconds = null) {
    if (!this.client) return false;

    if (expirySeconds) {
      await this.client.set(key, value, { EX: expirySeconds });
    } else {
      await this.client.set(key, value);
    }
    return true;
  }

  async del(key) {
    if (!this.client) return false;
    await this.client.del(key);
    return true;
  }

  async exists(key) {
    if (!this.client) return false;
    return (await this.client.exists(key)) === 1;
  }
}

export default new RedisClient();
