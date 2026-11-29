import mongoose from 'mongoose';

const UserPreferencesSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    // 1. Language & Localization
    uiLanguage: {
      type: String,
      enum: ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'ur'],
      default: 'en',
    },
    preferredSpokenLanguage: {
      type: String,
      enum: ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'ur'],
      default: 'en',
    },
    preferredTextLanguage: {
      type: String,
      enum: ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'ur'],
      default: 'en',
    },
    targetSignLanguage: {
      type: String,
      enum: ['ISL', 'ASL'],
      default: 'ISL',
    },
    regionalDialect: {
      type: String,
      enum: ['Standard ISL', 'Northern ISL', 'Southern ISL', 'Western ISL', 'ASL'],
      default: 'Standard ISL',
    },
    speechOutputLanguage: {
      type: String,
      default: 'en-IN',
    },

    // 2. Appearance & Personalization
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'dark',
    },
    accentColor: {
      type: String,
      enum: ['coral', 'teal', 'indigo', 'amber', 'rose', 'emerald', 'violet'],
      default: 'coral',
    },

    // 3. Hardware Selections
    selectedCameraId: {
      type: String,
      default: '',
    },
    selectedMicId: {
      type: String,
      default: '',
    },

    // 4. Voice & Audio
    ttsVoiceURI: {
      type: String,
      default: '',
    },
    ttsSpeed: {
      type: Number,
      default: 1.0,
    },
    ttsVolume: {
      type: Number,
      default: 1.0,
    },
    avatarSpeed: {
      type: Number,
      default: 1.0,
    },

    // 5. Accessibility
    highContrastMode: {
      type: Boolean,
      default: false,
    },
    fontSize: {
      type: String,
      enum: ['small', 'medium', 'large'],
      default: 'medium',
    },
    captionSize: {
      type: String,
      enum: ['small', 'medium', 'large'],
      default: 'medium',
    },
    reducedMotion: {
      type: Boolean,
      default: false,
    },
    visualAlerts: {
      type: Boolean,
      default: true,
    },

    // 6. Notifications
    emailNotifications: {
      type: Boolean,
      default: true,
    },
    pushNotifications: {
      type: Boolean,
      default: false,
    },
    quietHoursEnabled: {
      type: Boolean,
      default: false,
    },
    quietHoursStart: {
      type: String,
      default: '22:00',
    },
    quietHoursEnd: {
      type: String,
      default: '07:00',
    },

    // 7. Translation & Sign Preferences
    contextAwareTranslation: {
      type: Boolean,
      default: true,
    },
    defaultAvatarRig: {
      type: String,
      enum: ['x-bot', 'y-bot', 'default'],
      default: 'x-bot',
    },

    // 8. Privacy & Data
    recordingConsent: {
      type: Boolean,
      default: false,
    },
    historyRetentionDays: {
      type: Number,
      default: 90, // 30, 90, 365, or 0 (permanent)
    },

    // 9. Application Preferences
    defaultLandingPage: {
      type: String,
      default: '/hastivo/text-to-sign',
    },
    rememberLastMode: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const UserPreferences = mongoose.model('UserPreferences', UserPreferencesSchema);
