import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import config from './config/env.js';
import database from './config/database.js';
import redisClient from './config/redis.js';
import logger from './utils/logger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.middleware.js';
import { apiLimiter } from './middleware/rateLimiter.middleware.js';

// Import routes
import authRoutes from './routes/auth.routes.js';
import walletRoutes from './routes/wallet.routes.js';
import gameRoutes from './routes/games.routes.js';
import ticketRoutes from './routes/tickets.routes.js';
import drawRoutes from './routes/draws.routes.js';
import adminRoutes from './routes/admin.routes.js';
// import publicRoutes from './routes/public.routes.js';

/**
 * Express Application Setup
 * Main server file that initializes the application
 */
const app = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: database.isConnected() ? 'connected' : 'disconnected',
    redis: redisClient.getClient() ? 'connected' : 'disconnected',
  });
});

// API routes
const apiRouter = express.Router();

// Apply rate limiting to all API routes
apiRouter.use(apiLimiter);

// Mount route modules
apiRouter.use('/auth', authRoutes);
apiRouter.use('/wallet', walletRoutes);
apiRouter.use('/games', gameRoutes);
apiRouter.use('/tickets', ticketRoutes);
apiRouter.use('/draws', drawRoutes);
apiRouter.use('/admin', adminRoutes);
// apiRouter.use('/public', publicRoutes);

app.use(`/api/${config.apiVersion}`, apiRouter);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

/**
 * Start Server
 */
const startServer = async () => {
  try {
    // Connect to database
    await database.connect();

    // Connect to Redis (optional, won't fail if unavailable)
    await redisClient.connect();

    // Start HTTP server
    const server = app.listen(config.port, () => {
      logger.info(`🚀 Server running on port ${config.port}`);
      logger.info(`📝 Environment: ${config.env}`);
      logger.info(`🌐 API Version: ${config.apiVersion}`);
      logger.info(`🔗 API Base URL: http://localhost:${config.port}/api/${config.apiVersion}`);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal) => {
      logger.info(`${signal} received, shutting down gracefully...`);
      
      server.close(async () => {
        logger.info('HTTP server closed');
        
        await database.disconnect();
        await redisClient.disconnect();
        
        logger.info('Shutdown complete');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

export default app;

