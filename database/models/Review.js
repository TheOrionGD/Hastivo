import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema(
  {
    reviewId: {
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
    category: {
      type: String,
      enum: ['feature', 'bug', 'review', 'experience', 'question', 'suggestion', 'admin_update'],
      default: 'review',
      index: true,
    },
    title: {
      type: String,
      default: 'User Feedback',
    },
    content: {
      type: String,
      required: true,
    },
    relatedModule: {
      type: String,
      enum: [
        'general',
        'text-to-sign',
        'sign-to-text',
        'real-time-conversation',
        'video-studio',
        'ai-chat',
        'isl-learning',
        'language-journey',
      ],
      default: 'general',
      index: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    status: {
      type: String,
      enum: [
        'Received',
        'Acknowledged',
        'Under Review',
        'Planned',
        'In Progress',
        'Resolved',
        'Declined',
      ],
      default: 'Received',
      index: true,
    },
    officialResponse: {
      type: String,
      default: null,
    },
    releaseVersion: {
      type: String,
      default: null,
    },
    reactions: {
      like: [{ type: String }],
      support: [{ type: String }],
      appreciate: [{ type: String }],
      insightful: [{ type: String }],
    },
    repostsCount: {
      type: Number,
      default: 0,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
    sentimentScore: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Review = mongoose.models.Review || mongoose.model('Review', ReviewSchema);
export default Review;
