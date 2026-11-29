import mongoose from 'mongoose';

/**
 * IpGuestTrial Model
 * Enforces strictly ONE active demo trial per IP address within a rolling 24-hour window.
 * Once the user terminates or exits the session, the IP cannot initialize or access
 * guest demo sessions for the remaining 24-hour window, requiring full registration.
 *
 * Ephemeral: Retains zero personally identifiable guest profile data.
 */
const IpGuestTrialSchema = new mongoose.Schema(
  {
    ipAddress: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    ipVersion: {
      type: String,
      enum: ['IPv4', 'IPv6'],
      default: 'IPv4',
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    guestId: {
      type: String,
      required: true,
    },
    trialUsedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    sessionExitedAt: {
      type: Date,
      default: null,
    },
    hasExited: {
      type: Boolean,
      default: false,
      index: true,
    },
    // Automatic 24-hour expiration after which trial eligibility resets
    expireAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
      index: { expireAfterSeconds: 0 },
    },
  },
  {
    timestamps: true,
  }
);

export const IpGuestTrial = mongoose.models.IpGuestTrial || mongoose.model('IpGuestTrial', IpGuestTrialSchema);
