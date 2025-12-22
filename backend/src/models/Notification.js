import mongoose from 'mongoose';
import { NOTIFICATION_TYPES, NOTIFICATION_CHANNELS } from '../utils/constants.js';

/**
 * Notification Model
 * Represents notifications sent to users
 */
const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
  },
  type: {
    type: String,
    enum: Object.values(NOTIFICATION_TYPES),
    required: [true, 'Notification type is required'],
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    // Additional data (gameId, ticketId, amount, etc.)
  },
  channels: [{
    type: String,
    enum: Object.values(NOTIFICATION_CHANNELS),
  }],
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed', 'read'],
    default: 'pending',
  },
  readAt: Date,
  sentAt: Date,
}, {
  timestamps: true,
});

// Indexes
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ status: 1 });
notificationSchema.index({ createdAt: -1 });

// Method to mark as read
notificationSchema.methods.markAsRead = async function() {
  this.status = 'read';
  this.readAt = new Date();
  return this.save();
};

// Method to mark as sent
notificationSchema.methods.markAsSent = async function() {
  this.status = 'sent';
  this.sentAt = new Date();
  return this.save();
};

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;

