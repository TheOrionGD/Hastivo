import mongoose from 'mongoose';

const UserActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true
    },
    firebaseUid: {
      type: String,
      index: true
    },
    ipAddress: {
      type: String,
      required: true,
      index: true
    },
    actionType: {
      type: String,
      enum: [
        'page_view',
        'translation',
        'text_to_sign',
        'sign_to_text',
        'realtime_conversation',
        'ai_chat',
        'community_post',
        'comment',
        'review_submission',
        'review_reply',
        'speech_studio',
        'video_processing',
        'guest_upgrade',
        'login'
      ],
      required: true,
      index: true
    },
    actionPayload: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    isAnonymous: {
      type: Boolean,
      default: false,
      index: true
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    expireAt: {
      type: Date,
      default: null,
      index: { expireAfterSeconds: 0 } // TTL purge after 30 days for anonymous activity
    }
  },
  {
    timestamps: true
  }
);

// Compound index for instant IP + User ID history lookups
UserActivitySchema.index({ ipAddress: 1, userId: 1, createdAt: -1 });
UserActivitySchema.index({ ipAddress: 1, createdAt: -1 });

export const UserActivity = mongoose.models.UserActivity || mongoose.model('UserActivity', UserActivitySchema);
