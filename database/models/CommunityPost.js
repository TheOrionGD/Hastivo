import mongoose from 'mongoose';

const CommunityPostSchema = new mongoose.Schema(
  {
    postId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    authorId: {
      type: String,
      required: true,
      index: true,
    },
    authorName: {
      type: String,
      default: 'Community Citizen',
    },
    authorRole: {
      type: String,
      default: 'Citizen',
    },
    isAnonymous: {
      type: Boolean,
      default: false,
      index: true,
    },
    template: {
      type: String,
      enum: [
        'general',
        'question',
        'knowledge',
        'learning_progress',
        'project_update',
        'feedback',
        'poll',
        'challenge',
      ],
      default: 'general',
      index: true,
    },
    title: {
      type: String,
      default: '',
    },
    content: {
      type: String,
      required: true,
    },
    tags: [{ type: String }],
    topicCategory: {
      type: String,
      default: 'general',
      index: true,
    },
    pollOptions: [
      {
        id: String,
        label: String,
        votes: { type: Number, default: 0 },
        votedUserIds: [{ type: String }],
      },
    ],
    channelId: {
      type: String,
      default: null,
      index: true,
    },
    groupId: {
      type: String,
      default: null,
      index: true,
    },
    reactions: {
      like: [{ type: String }],
      support: [{ type: String }],
      appreciate: [{ type: String }],
      insightful: [{ type: String }],
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
    repostsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const CommunityPost =
  mongoose.models.CommunityPost || mongoose.model('CommunityPost', CommunityPostSchema);
export default CommunityPost;
