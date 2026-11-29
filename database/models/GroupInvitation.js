import mongoose from 'mongoose';

const GroupInvitationSchema = new mongoose.Schema(
  {
    invitationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    groupId: {
      type: String,
      required: true,
      index: true,
    },
    requesterId: {
      type: String,
      required: true,
      index: true,
    },
    requesterName: {
      type: String,
      default: 'Community Member',
    },
    responderId: {
      type: String,
      required: true,
      index: true,
    },
    responderEmail: {
      type: String,
      required: true,
    },
    responderName: {
      type: String,
      default: 'Community Member',
    },
    invitationReason: {
      type: String,
      required: true,
    },
    recommendationEvidence: [
      {
        type: String,
      },
    ],
    status: {
      type: String,
      enum: ['PENDING', 'ACCEPTED', 'DECLINED', 'EXPIRED', 'REVOKED'],
      default: 'PENDING',
      index: true,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
      index: true,
    },
    respondedAt: {
      type: Date,
      default: null,
    },
    declinedReason: {
      type: String,
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate active pending invitations for same responder and group
GroupInvitationSchema.index({ groupId: 1, responderId: 1, status: 1 });

export const GroupInvitation =
  mongoose.models.GroupInvitation || mongoose.model('GroupInvitation', GroupInvitationSchema);
export default GroupInvitation;
