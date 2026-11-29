import mongoose from 'mongoose';

const CommunityGroupSchema = new mongoose.Schema(
  {
    groupId: {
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
      enum: [
        'isl_learning',
        'advanced_practice',
        'accessibility_advocates',
        'educators',
        'technology',
        'regional_sign',
        'general',
      ],
      default: 'isl_learning',
      index: true,
    },
    interestTags: [{ type: String }],
    targetAudience: {
      type: String,
      default: 'Anyone interested in Indian Sign Language and accessibility',
    },
    visibility: {
      type: String,
      enum: ['public', 'private', 'discoverable_private'],
      default: 'public',
      index: true,
    },
    ownerId: {
      type: String,
      required: true,
      index: true,
    },
    ownerName: {
      type: String,
      default: 'Group Founder',
    },
    moderatorIds: [{ type: String }],
    guidelines: {
      type: String,
      default: 'Respect all participants, communicate empathetically, and keep personal phone numbers or contact data off group feeds.',
    },
    memberCount: {
      type: Number,
      default: 1,
    },
    announcements: [
      {
        id: String,
        title: String,
        content: String,
        author: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const CommunityGroup =
  mongoose.models.CommunityGroup || mongoose.model('CommunityGroup', CommunityGroupSchema);
export default CommunityGroup;
