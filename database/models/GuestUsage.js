import mongoose from 'mongoose';

/**
 * GuestUsage Model
 * Tracks cryptographic IP & Guest ID session usage, 24-hour rolling rate limits,
 * and up to 50 XP progression before Google account upgrade.
 */
const GuestUsageSchema = new mongoose.Schema(
  {
    guestIdentifier: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    ipAddress: {
      type: String,
      required: true,
      index: true,
    },
    // Rolling 24-hour rate limit tracking for Text-to-Sign (limit: 2)
    textToSignCount: {
      type: Number,
      default: 0,
    },
    textToSignWindowStart: {
      type: Date,
      default: null,
    },
    // Rolling 24-hour rate limit tracking for Sign-to-Text (limit: 2)
    signToTextCount: {
      type: Number,
      default: 0,
    },
    signToTextWindowStart: {
      type: Date,
      default: null,
    },
    // Guest Experience Points (starts at 10, strictly capped at 50)
    xp: {
      type: Number,
      default: 10,
      max: 50,
    },
    xpActions: {
      type: [String],
      default: ['guest_account_created'], // 10 points
    },
    // Guest tutorial completion tracker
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
    // Retain guest session for 30 days unless upgraded
    expireAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      index: { expireAfterSeconds: 0 },
    },
  },
  {
    timestamps: true,
  }
);

export const GuestUsage = mongoose.models.GuestUsage || mongoose.model('GuestUsage', GuestUsageSchema);
