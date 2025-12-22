import mongoose from 'mongoose';
import { AUDIT_ACTIONS } from '../utils/constants.js';

/**
 * AuditLog Model
 * Represents audit trail for important actions
 */
const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: [true, 'Action is required'],
    index: true,
  },
  actorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  actorType: {
    type: String,
    enum: ['user', 'admin', 'system'],
    required: true,
  },
  targetType: {
    type: String,
    // e.g., 'draw', 'user', 'transaction', 'game'
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  changes: {
    type: mongoose.Schema.Types.Mixed,
    // Before/after state
  },
  ipAddress: String,
  userAgent: String,
  metadata: {
    type: mongoose.Schema.Types.Mixed,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: false, // We use custom timestamp field
});

// Indexes
auditLogSchema.index({ actorId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ targetType: 1, targetId: 1 });

// TTL index to auto-delete old logs after 1 year
auditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 31536000 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;

