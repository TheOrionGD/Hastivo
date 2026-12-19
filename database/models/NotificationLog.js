import mongoose from 'mongoose';

const NotificationLogSchema = new mongoose.Schema(
  {
    notificationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    recipientEmail: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: String,
      default: 'anonymous',
      index: true,
    },
    notificationType: {
      type: String,
      required: true,
      index: true,
    },
    reason: {
      type: String,
      default: '',
    },
    duration: {
      type: String,
      default: 'N/A',
    },
    appealUrl: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['QUEUED', 'PROCESSING', 'SENT', 'SANDBOX', 'RETRY_PENDING', 'FAILED'],
      required: true,
      default: 'QUEUED',
      index: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    provider: {
      type: String,
      default: 'none',
    },
    providerMessageId: {
      type: String,
      default: null,
    },
    error: {
      type: String,
      default: null,
    },
    fcmSent: {
      type: Boolean,
      default: false,
    },
    emailSent: {
      type: Boolean,
      default: false,
    },
    sentAt: {
      type: Date,
      default: Date.now,
    },
    expiryTimestamp: {
      type: Date,
      default: () => new Date(Date.now() + 86400000),
      index: { expires: 2592000 }, // Auto-expire logs 30 days after expiryTimestamp
    },
  },
  { timestamps: true }
);

export const NotificationLog =
  mongoose.models.NotificationLog ||
  mongoose.model('NotificationLog', NotificationLogSchema);
export default NotificationLog;
