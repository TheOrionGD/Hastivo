import mongoose from 'mongoose';

const CommunityNotificationSchema = new mongoose.Schema(
  {
    notificationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    recipientId: {
      type: String,
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        'group_invitation',
        'invitation_accepted',
        'invitation_declined',
        'review_comment',
        'review_reaction',
        'mention',
        'announcement',
      ],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    requesterId: {
      type: String,
      default: null,
    },
    requesterName: {
      type: String,
      default: null,
    },
    relatedInvitationId: {
      type: String,
      default: null,
    },
    relatedGroupId: {
      type: String,
      default: null,
    },
    relatedGroupName: {
      type: String,
      default: null,
    },
    invitationReason: {
      type: String,
      default: null,
    },
    recommendationEvidence: [{ type: String }],
    actionUrl: {
      type: String,
      default: null,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const CommunityNotification =
  mongoose.models.CommunityNotification ||
  mongoose.model('CommunityNotification', CommunityNotificationSchema);
export default CommunityNotification;
