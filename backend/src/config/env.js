import dotenv from 'dotenv';

/**
 * Environment Configuration
 * Validates and loads environment variables
 */
dotenv.config();

const requiredEnvVars = [
  'MONGODB_URI',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
];

const optionalEnvVars = {
  NODE_ENV: 'development',
  PORT: '5000',
  API_VERSION: 'v1',
  JWT_EXPIRES_IN: '7d',
  JWT_REFRESH_EXPIRES_IN: '30d',
  REDIS_HOST: 'localhost',
  REDIS_PORT: '6379',
  FRONTEND_URL: 'http://localhost:3000',
  LOG_LEVEL: 'info',
};

// Validate required environment variables
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Missing required environment variables:');
  missingVars.forEach(varName => {
    console.error(`   - ${varName}`);
  });
  console.error('\nPlease check your .env file or environment configuration.');
  process.exit(1);
}

// Set default values for optional variables
Object.keys(optionalEnvVars).forEach(key => {
  if (!process.env[key]) {
    process.env[key] = optionalEnvVars[key];
  }
});

const config = {
  // Server
  env: process.env.NODE_ENV,
  port: parseInt(process.env.PORT, 10),
  apiVersion: process.env.API_VERSION,
  frontendUrl: process.env.FRONTEND_URL,

  // Database
  mongodb: {
    uri: process.env.MONGODB_URI,
    testUri: process.env.MONGODB_TEST_URI || process.env.MONGODB_URI.replace('lottery_platform', 'lottery_platform_test'),
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
  },

  // Redis
  redis: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT, 10),
    password: process.env.REDIS_PASSWORD,
  },

  // Payment Gateways
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID,
    keySecret: process.env.RAZORPAY_KEY_SECRET,
  },

  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  },

  // OTP Service
  otp: {
    apiKey: process.env.OTP_SERVICE_API_KEY,
    serviceUrl: process.env.OTP_SERVICE_URL,
    smsSenderId: process.env.SMS_SENDER_ID || 'LOTTERY',
  },

  // Email
  email: {
    service: process.env.EMAIL_SERVICE,
    apiKey: process.env.EMAIL_API_KEY,
    from: process.env.EMAIL_FROM || 'noreply@lotteryplatform.com',
  },

  // KYC
  kyc: {
    apiKey: process.env.KYC_API_KEY,
    apiUrl: process.env.KYC_API_URL,
  },

  // AWS/S3
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION,
    bucketName: process.env.AWS_BUCKET_NAME,
  },

  // Admin
  admin: {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  },

  // Encryption
  encryption: {
    key: process.env.ENCRYPTION_KEY,
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },

  // WebSocket
  websocket: {
    port: parseInt(process.env.WS_PORT || '5001', 10),
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL,
  },
};

export default config;

