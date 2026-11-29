import mongoose from 'mongoose';

const GroupMembershipSchema = new mongoose.Schema(
  {
    groupId: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ['owner', 'moderator', 'member'],
      default: 'member',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'suspended', 'left'],
      default: 'active',
      index: true,
    },
    invitedBy: {
      type: String,
      default: null,
    },
    invitationId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

GroupMembershipSchema.index({ groupId: 1, userId: 1 }, { unique: true });

export const GroupMembership =
  mongoose.models.GroupMembership || mongoose.model('GroupMembership', GroupMembershipSchema);
export default GroupMembership;
