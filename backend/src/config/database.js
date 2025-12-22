import mongoose from 'mongoose';
import logger from '../utils/logger.js';

/**
 * MongoDB Database Connection Configuration
 * Handles connection, reconnection, and error handling
 */
class Database {
  constructor() {
    this.connection = null;
  }

  async connect() {
    try {
      const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/lottery_platform';
      
      if (!mongoUri) {
        throw new Error('MONGODB_URI is not set in environment variables');
      }

      const options = {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000, // Increased timeout
        socketTimeoutMS: 45000,
        connectTimeoutMS: 10000,
      };

      logger.info('Attempting to connect to MongoDB...');
      logger.info(`URI: ${mongoUri.replace(/\/\/.*@/, '//***:***@')}`); // Hide credentials in logs
      
      this.connection = await mongoose.connect(mongoUri, options);
      
      logger.info('✅ MongoDB connected successfully');
      
      // Handle connection events
      mongoose.connection.on('error', (err) => {
        logger.error('MongoDB connection error:', err);
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
      });

      mongoose.connection.on('reconnected', () => {
        logger.info('MongoDB reconnected');
      });

      // Graceful shutdown
      process.on('SIGINT', async () => {
        await this.disconnect();
        process.exit(0);
      });

      return this.connection;
    } catch (error) {
      logger.error('❌ MongoDB connection failed:', error.message);
      logger.error('\n💡 Troubleshooting tips:');
      logger.error('   1. Make sure MongoDB is running (mongod or MongoDB service)');
      logger.error('   2. Check MONGODB_URI in .env file');
      logger.error('   3. For cloud MongoDB (Atlas), verify connection string');
      logger.error('   4. Check firewall/network settings');
      logger.error('   5. Verify your MongoDB URI is correct (not placeholder values)');
      logger.error('\n📖 See MONGODB_SETUP.md for detailed setup instructions');
      throw error;
    }
  }

  async disconnect() {
    try {
      if (this.connection) {
        await mongoose.disconnect();
        logger.info('MongoDB disconnected');
      }
    } catch (error) {
      logger.error('Error disconnecting MongoDB:', error);
      throw error;
    }
  }

  isConnected() {
    return mongoose.connection.readyState === 1;
  }
}

export default new Database();

