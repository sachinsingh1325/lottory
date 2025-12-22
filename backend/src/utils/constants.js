/**
 * Application Constants
 * Centralized constants used across the application
 */

// User Roles
export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
};

// KYC Status
export const KYC_STATUS = {
  NOT_SUBMITTED: 'not_submitted',
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
};

// Transaction Types
export const TRANSACTION_TYPES = {
  DEPOSIT: 'deposit',
  WITHDRAWAL: 'withdrawal',
  TICKET_PURCHASE: 'ticket_purchase',
  PRIZE_WIN: 'prize_win',
  REFUND: 'refund',
};

// Transaction Status
export const TRANSACTION_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SUCCESS: 'success',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
};

// Payment Methods
export const PAYMENT_METHODS = {
  UPI: 'upi',
  CARD: 'card',
  NETBANKING: 'netbanking',
  STRIPE: 'stripe',
  INTERNAL: 'internal',
};

// Game Types
export const GAME_TYPES = {
  DAILY: 'daily',
  WEEKLY: 'weekly',
  BUMPER: 'bumper',
  ONLINE: 'online',
  SCRATCH_CARD: 'scratch_card',
};

// Game Status
export const GAME_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

// Ticket Status
export const TICKET_STATUS = {
  ACTIVE: 'active',
  WON: 'won',
  LOST: 'lost',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
};

// Draw Status
export const DRAW_STATUS = {
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

// Notification Types
export const NOTIFICATION_TYPES = {
  DRAW_ANNOUNCEMENT: 'draw_announcement',
  PRIZE_WON: 'prize_won',
  PAYMENT_SUCCESS: 'payment_success',
  PAYMENT_FAILED: 'payment_failed',
  KYC_APPROVED: 'kyc_approved',
  KYC_REJECTED: 'kyc_rejected',
  WITHDRAWAL_APPROVED: 'withdrawal_approved',
  WITHDRAWAL_REJECTED: 'withdrawal_rejected',
  TICKET_PURCHASED: 'ticket_purchased',
};

// Notification Channels
export const NOTIFICATION_CHANNELS = {
  EMAIL: 'email',
  SMS: 'sms',
  PUSH: 'push',
  IN_APP: 'in_app',
};

// Indian States (for geo-restriction)
export const INDIAN_STATES = {
  'AP': 'Andhra Pradesh',
  'AR': 'Arunachal Pradesh',
  'AS': 'Assam',
  'BR': 'Bihar',
  'CT': 'Chhattisgarh',
  'GA': 'Goa',
  'GJ': 'Gujarat',
  'HR': 'Haryana',
  'HP': 'Himachal Pradesh',
  'JK': 'Jammu and Kashmir',
  'JH': 'Jharkhand',
  'KA': 'Karnataka',
  'KL': 'Kerala',
  'MP': 'Madhya Pradesh',
  'MH': 'Maharashtra',
  'MN': 'Manipur',
  'ML': 'Meghalaya',
  'MZ': 'Mizoram',
  'NL': 'Nagaland',
  'OR': 'Odisha',
  'PB': 'Punjab',
  'RJ': 'Rajasthan',
  'SK': 'Sikkim',
  'TN': 'Tamil Nadu',
  'TG': 'Telangana',
  'TR': 'Tripura',
  'UP': 'Uttar Pradesh',
  'UT': 'Uttarakhand',
  'WB': 'West Bengal',
  'AN': 'Andaman and Nicobar Islands',
  'CH': 'Chandigarh',
  'DN': 'Dadra and Nagar Haveli',
  'DD': 'Daman and Diu',
  'DL': 'Delhi',
  'LD': 'Lakshadweep',
  'PY': 'Puducherry',
};

// Minimum Age
export const MINIMUM_AGE = 18;

// Currency
export const DEFAULT_CURRENCY = 'INR';
export const CURRENCY_SMALLEST_UNIT = 100; // 1 INR = 100 paise

// Spending Limit Types
export const SPENDING_LIMIT_TYPES = {
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
};

// RNG Providers
export const RNG_PROVIDERS = {
  INTERNAL: 'internal',
  BLOCKCHAIN: 'blockchain',
  THIRD_PARTY: 'third_party',
};

// Audit Action Types
export const AUDIT_ACTIONS = {
  DRAW_EXECUTED: 'draw_executed',
  USER_BLOCKED: 'user_blocked',
  USER_UNBLOCKED: 'user_unblocked',
  PAYMENT_PROCESSED: 'payment_processed',
  GAME_CREATED: 'game_created',
  GAME_UPDATED: 'game_updated',
  GAME_DELETED: 'game_deleted',
  KYC_VERIFIED: 'kyc_verified',
  KYC_REJECTED: 'kyc_rejected',
  WITHDRAWAL_APPROVED: 'withdrawal_approved',
  WITHDRAWAL_REJECTED: 'withdrawal_rejected',
};

// Ticket Number Format
export const TICKET_NUMBER_FORMAT = {
  PREFIX: 'TKT',
  SEPARATOR: '-',
};

// Draw Number Format
export const DRAW_NUMBER_FORMAT = {
  PREFIX: 'DRW',
  SEPARATOR: '-',
};

// Default Limits (in paise)
export const DEFAULT_LIMITS = {
  MIN_DEPOSIT: 10000, // ₹100
  MAX_DEPOSIT: 10000000, // ₹100,000
  MIN_WITHDRAWAL: 10000, // ₹100
  MAX_WITHDRAWAL: 10000000, // ₹100,000
  DEFAULT_DAILY_SPEND_LIMIT: 100000, // ₹1,000
  DEFAULT_WEEKLY_SPEND_LIMIT: 500000, // ₹5,000
  DEFAULT_MONTHLY_SPEND_LIMIT: 2000000, // ₹20,000
};

// OTP Configuration
export const OTP_CONFIG = {
  LENGTH: 6,
  EXPIRY_MINUTES: 10,
  MAX_ATTEMPTS: 3,
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

