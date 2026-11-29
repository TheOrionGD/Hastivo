import mongoose from 'mongoose';

const VideoJobSchema = new mongoose.Schema(
  {
    jobId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    filename: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    duration: {
      type: Number,
      default: 0,
    },
    resolution: {
      width: { type: Number, default: 1280 },
      height: { type: Number, default: 720 },
    },
    fps: {
      type: Number,
      default: 15,
    },
    hasAudio: {
      type: Boolean,
      default: false,
    },
    orientation: {
      type: String,
      enum: ['landscape', 'portrait', 'square'],
      default: 'landscape',
    },
    videoUrl: {
      type: String,
      required: false,
    },
    cloudinaryPublicId: {
      type: String,
      required: false,
    },
    thumbnailUrl: {
      type: String,
      required: false,
    },
    mode: {
      type: String,
      enum: ['sign-to-text', 'audio-to-sign', 'auto'],
      default: 'sign-to-text',
    },
    sourceLanguage: {
      type: String,
      default: 'isl',
    },
    targetLanguage: {
      type: String,
      default: 'en',
    },
    status: {
      type: String,
      enum: ['QUEUED', 'UPLOADING', 'EXTRACTING', 'PROCESSING', 'TRANSLATING', 'COMPLETED', 'FAILED', 'CANCELLED'],
      default: 'QUEUED',
      index: true,
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    stage: {
      type: String,
      default: 'Queued for processing',
    },
    landmarksSummary: {
      handLandmarkCount: { type: Number, default: 21 },
      poseLandmarkCount: { type: Number, default: 33 },
      faceMeshDetected: { type: Boolean, default: false },
    },
    glossSequence: [
      {
        gloss: { type: String, required: true },
        startTime: { type: Number, default: 0 },
        endTime: { type: Number, default: 0 },
        confidence: { type: Number, default: 0.95 },
        manualOverride: { type: Boolean, default: false },
      },
    ],
    synthesizedSentence: {
      type: String,
      default: '',
    },
    audioTranscript: {
      type: String,
      default: '',
    },
    ocrText: {
      type: String,
      default: '',
    },
    reconciledText: {
      type: String,
      default: '',
    },
    error: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'video_jobs',
  }
);

VideoJobSchema.index({ userId: 1, createdAt: -1 });

export const VideoJob = mongoose.models.VideoJob || mongoose.model('VideoJob', VideoJobSchema);
export default VideoJob;
