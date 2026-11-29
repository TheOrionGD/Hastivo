import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    password: {
      type: String,
      required: false,
      select: false
    },
    securityKeyHash: {
      type: String,
      required: false,
      select: false,
      default: null
    },
    username: {
      type: String,
      lowercase: true,
      trim: true,
      index: true
    },
    firebaseUid: {
      type: String,
      sparse: true,
      index: true
    },
    fcmTokens: {
      type: [String],
      default: []
    },
    authProvider: {
      type: String,
      enum: ['password', 'firebase', 'google', 'guest'],
      default: 'password'
    },
    displayName: {
      type: String,
      trim: true,
      default: ''
    },
    role: {
      type: String,
      enum: ['user', 'admin', 'moderator', 'guest'],
      default: 'user',
      index: true
    },
    status: {
      type: String,
      enum: ['active', 'restricted', 'suspended', 'deactivated'],
      default: 'active',
      index: true
    },
    isAnonymous: {
      type: Boolean,
      default: false,
      index: true
    },
    ipAddress: {
      type: String,
      default: null,
      index: true
    },
    knownIps: {
      type: [String],
      default: []
    },
    upgradedFromAnonymous: {
      type: Boolean,
      default: false
    },
    previousAnonymousUid: {
      type: String,
      default: null,
      index: true
    },
    expireAt: {
      type: Date,
      default: null,
      index: { expireAfterSeconds: 0 } // MongoDB TTL index to automatically purge inactive anonymous users after 30 days
    },
    restrictions: [
      {
        type: String,
        enum: ['chat_disabled', 'translation_throttled', 'video_disabled', 'moderation_flagged']
      }
    ],
    restrictionExpiresAt: {
      type: Date,
      default: null
    },
    lastLoginAt: {
      type: Date,
      default: Date.now
    },
    // Experience Points (XP) & JEE Percentile Progression
    xp: {
      type: Number,
      default: 0,
      index: true
    },
    xpBreakdown: {
      registration: { type: Number, default: 0 },
      profileCompleted: { type: Number, default: 0 },
      textToSign: { type: Number, default: 0 },
      signToText: { type: Number, default: 0 },
      conversations: { type: Number, default: 0 },
      islLearning: { type: Number, default: 0 },
      videoStudio: { type: Number, default: 0 },
      reviews: { type: Number, default: 0 },
      community: { type: Number, default: 0 },
      tutorials: { type: Number, default: 0 }
    },
    tutorialProgress: {
      type: Map,
      of: new mongoose.Schema(
        {
          status: {
            type: String,
            enum: ['not_started', 'viewed', 'completed', 'learn_more_accessed'],
            default: 'not_started',
          },
          completedAt: { type: Date, default: null },
          xpAwarded: { type: Number, default: 0 },
          learnMoreViewedAt: { type: Date, default: null },
        },
        { _id: false }
      ),
      default: {},
    },
    islLearningXp: {
      type: Number,
      default: 0 // 0 to 100% learning journey progress
    },
    firstReviewPosted: {
      type: Boolean,
      default: false
    },
    unlockedFeatures: {
      type: [String],
      default: []
    },
    percentileRank: {
      type: Number,
      default: 0
    },
    lastCelebratedMilestone: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

export const User = mongoose.model('User', UserSchema);

