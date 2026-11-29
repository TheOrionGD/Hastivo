import mongoose from 'mongoose';

const CommunityDiscussionSchema = new mongoose.Schema(
  {
    discussionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    authorId: {
      type: String,
      required: true,
    },
    authorName: {
      type: String,
      default: 'Community Citizen',
    },
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: [
        'isl_learning',
        'ai_ml',
        'accessibility',
        'recognition',
        'resources',
        'technical',
        'support',
      ],
      default: 'isl_learning',
      index: true,
    },
    acceptedAnswerId: {
      type: String,
      default: null,
    },
    upvotes: [{ type: String }],
    replies: [
      {
        replyId: String,
        authorId: String,
        authorName: String,
        content: String,
        isAccepted: { type: Boolean, default: false },
        upvotes: [{ type: String }],
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const CommunityDiscussion =
  mongoose.models.CommunityDiscussion ||
  mongoose.model('CommunityDiscussion', CommunityDiscussionSchema);
export default CommunityDiscussion;
