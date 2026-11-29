import mongoose from 'mongoose';

const ReviewCommentSchema = new mongoose.Schema(
  {
    commentId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    reviewId: {
      type: String,
      required: true,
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
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    content: {
      type: String,
      required: true,
    },
    parentId: {
      type: String,
      default: null,
      index: true,
    },
    reactions: {
      like: [{ type: String }],
      support: [{ type: String }],
    },
  },
  {
    timestamps: true,
  }
);

export const ReviewComment =
  mongoose.models.ReviewComment || mongoose.model('ReviewComment', ReviewCommentSchema);
export default ReviewComment;
