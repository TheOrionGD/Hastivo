import mongoose from 'mongoose';

const UserLearningProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    proficiencyLevel: {
      type: String,
      enum: ['Beginner', 'Elementary', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    currentLanguage: {
      type: String,
      default: 'Indian Sign Language (ISL)',
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    totalSignsMastered: {
      type: Number,
      default: 0,
    },
    overallProgress: {
      type: Number,
      default: 0, // 0 - 100 percentage
    },
    completedSessions: {
      type: Number,
      default: 0,
    },
    learningGoals: [
      {
        id: { type: String, required: true },
        title: { type: String, required: true },
        targetType: { type: String, enum: ['daily_practice', 'weekly_vocabulary', 'custom'], default: 'daily_practice' },
        targetCount: { type: Number, default: 5 },
        currentCount: { type: Number, default: 0 },
        isCompleted: { type: Boolean, default: false },
        isPaused: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    practicedVocabulary: [
      {
        word: { type: String, required: true },
        category: { type: String, default: 'Everyday' },
        masteryLevel: { type: String, enum: ['learning', 'practiced', 'mastered'], default: 'learning' },
        lastPracticed: { type: Date, default: Date.now },
        practiceCount: { type: Number, default: 1 },
        lastConfidence: { type: Number, default: 0.9 },
      },
    ],
    completedLessons: [
      {
        lessonId: { type: String, required: true },
        courseId: { type: String, required: true },
        completedAt: { type: Date, default: Date.now },
        score: { type: Number, default: 100 },
      },
    ],
    achievements: [
      {
        id: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String },
        icon: { type: String },
        unlockedAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const UserLearningProfile = mongoose.model('UserLearningProfile', UserLearningProfileSchema);
