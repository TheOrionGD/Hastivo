import mongoose from 'mongoose';

const CommunityChannelSchema = new mongoose.Schema(
  {
    channelId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      default: 'announcements',
      index: true,
    },
    ownerId: {
      type: String,
      required: true,
    },
    followerCount: {
      type: Number,
      default: 0,
    },
    isOfficial: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const CommunityChannel =
  mongoose.models.CommunityChannel || mongoose.model('CommunityChannel', CommunityChannelSchema);
export default CommunityChannel;
