import mongoose from 'mongoose';

/**
 * Anonymous Pilot Evaluation Record (Blocker 6).
 * Strictly excludes PII (no names, emails, or IP addresses).
 */
const pilotEvaluationSchema = new mongoose.Schema(
  {
    sessionCode: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    participantRole: {
      type: String,
      enum: ['QUALIFIED_ISL_INTERPRETER', 'DEAF_HOH_PARTICIPANT'],
      required: true,
    },
    consentConfirmed: {
      type: Boolean,
      required: true,
      validate: {
        validator: (v) => v === true,
        message: 'Informed consent must be confirmed.',
      },
    },
    recordingConsent: {
      type: Boolean,
      default: false,
    },
    scenario: {
      type: String,
      enum: ['SIGN_TO_TEXT', 'TEXT_TO_SIGN_AVATAR', 'ACCESSIBILITY_NAVIGATION'],
      required: true,
    },
    taskCompleted: {
      type: Boolean,
      default: false,
    },
    avatarMotionQualityRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    comprehensionRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    linguisticAccuracyRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    recognitionCorrections: [
      {
        expectedSign: { type: String, maxlength: 120 },
        predictedSign: { type: String, maxlength: 120 },
        notes: { type: String, maxlength: 400 },
      },
    ],
    translationCorrections: [
      {
        sourceText: { type: String, maxlength: 300 },
        generatedGloss: { type: String, maxlength: 300 },
        correctedGloss: { type: String, maxlength: 300 },
        nonManualNotes: { type: String, maxlength: 300 },
      },
    ],
    errorReports: [
      {
        severity: { type: String, enum: ['S0', 'S1', 'S2', 'S3'], default: 'S2' },
        description: { type: String, maxlength: 600 },
      },
    ],
    feedbackNotes: {
      type: String,
      maxlength: 1500,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'pilot_evaluations',
  },
);

pilotEvaluationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 }); // 90-day retention policy per ISL_PILOT_PROTOCOL.md
pilotEvaluationSchema.index({ participantRole: 1, scenario: 1 });

export const PilotEvaluation =
  mongoose.models.PilotEvaluation || mongoose.model('PilotEvaluation', pilotEvaluationSchema);
