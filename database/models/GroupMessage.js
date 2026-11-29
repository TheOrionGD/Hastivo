import mongoose from 'mongoose';

const GroupMessageSchema = new mongoose.Schema(
  {
    messageId: {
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
    senderId: {
      type: String,
      required: true,
    },
    senderName: {
      type: String,
      default: 'Community Member',
    },
    senderRole: {
      type: String,
      default: 'member',
    },
    message: {
      type: String,
      required: true,
    },
    moderationStatus: {
      type: String,
      enum: ['approved', 'flagged', 'blocked'],
      default: 'approved',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for group isolation and timeline sorting
GroupMessageSchema.index({ groupId: 1, createdAt: 1 });

export const GroupMessage =
  mongoose.models.GroupMessage || mongoose.model('GroupMessage', GroupMessageSchema);
export default GroupMessage;
