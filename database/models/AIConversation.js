import mongoose from 'mongoose';

const AIMessageSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['user', 'assistant'],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  inputMethod: {
    type: String,
    enum: ['text', 'voice', 'sign'],
    default: 'text',
  },
  inputLanguage: {
    type: String,
    default: 'en',
  },
  outputLanguage: {
    type: String,
    default: 'en',
  },
  targetSignLanguage: {
    type: String,
    default: 'ISL',
  },
  glossSequence: [
    {
      type: String,
    },
  ],
  recognitionConfidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 1.0,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const AIConversationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    conversationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      default: 'New AI Conversation',
    },
    messages: [AIMessageSchema],
    feedback: [
      {
        messageId: String,
        rating: {
          type: String,
          enum: ['helpful', 'unhelpful', 'incorrect_translation', 'incorrect_sign'],
        },
        comments: String,
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const AIConversation =
  mongoose.models.AIConversation || mongoose.model('AIConversation', AIConversationSchema);

export default AIConversation;
