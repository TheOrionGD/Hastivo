import mongoosePkg from '../database/node_modules/mongoose/index.js';
import * as conn from '../database/connection.js';
import { User } from '../database/models/User.js';
import { UserPreferences } from '../database/models/UserPreferences.js';
import { UserLearningProfile } from '../database/models/UserLearningProfile.js';
import bcrypt from '../server/node_modules/bcryptjs/index.js';

async function main() {
  await conn.connectDatabase();

  const email = 'godfrey.prof@gmail.com';
  const firebaseUid = 'QUTlmpbIBhYau6uhrDDpa4wFelh2';
  const displayName = 'Godfrey';
  const username = 'godfrey';
  const passwordHash = bcrypt.hashSync('Alen@123', 10);
  const now = new Date();

  // All features defined across the platform + payment & premium
  const allFeatures = [
    'text-to-sign',
    'sign-to-text',
    'conversation',
    'learn-isl',
    'video-studio',
    'floating-companion',
    'reviews-post',
    'community',
    'create-group',
    'ai-orb',
    'payment-success',
    'payment-allowed',
    'enterprise-pro',
    'full-privilege'
  ];

  // Upsert User
  const user = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        email,
        password: passwordHash,
        username,
        displayName,
        firebaseUid,
        authProvider: 'google',
        role: 'admin',
        status: 'active',
        isAnonymous: false,
        restrictions: [],
        restrictionExpiresAt: null,
        lastLoginAt: now,
        xp: 99999,
        percentileRank: 100.0,
        lastCelebratedMilestone: 1000,
        firstReviewPosted: true,
        islLearningXp: 100,
        unlockedFeatures: allFeatures,
        xpBreakdown: {
          registration: 1000,
          profileCompleted: 1000,
          textToSign: 10000,
          signToText: 10000,
          conversations: 10000,
          islLearning: 20000,
          videoStudio: 20000,
          reviews: 10000,
          community: 15000,
          tutorials: 2999
        },
        tutorialProgress: {
          'text-to-sign': { status: 'completed', completedAt: now, xpAwarded: 50 },
          'sign-to-text': { status: 'completed', completedAt: now, xpAwarded: 50 },
          'conversation': { status: 'completed', completedAt: now, xpAwarded: 50 },
          'learn-isl': { status: 'completed', completedAt: now, xpAwarded: 50 },
          'video-studio': { status: 'completed', completedAt: now, xpAwarded: 50 },
          'floating-companion': { status: 'completed', completedAt: now, xpAwarded: 50 },
          'reviews-post': { status: 'completed', completedAt: now, xpAwarded: 50 },
          'community': { status: 'completed', completedAt: now, xpAwarded: 50 },
          'create-group': { status: 'completed', completedAt: now, xpAwarded: 50 },
          'ai-orb': { status: 'completed', completedAt: now, xpAwarded: 50 }
        }
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log('User created/updated in MongoDB with _id:', user._id.toString());

  // Upsert UserPreferences (English language, complete technical profile)
  await UserPreferences.findOneAndUpdate(
    { userId: user._id.toString() },
    {
      $set: {
        userId: user._id.toString(),
        uiLanguage: 'en',
        preferredSpokenLanguage: 'en',
        preferredTextLanguage: 'en',
        targetSignLanguage: 'ISL',
        regionalDialect: 'Standard ISL',
        speechOutputLanguage: 'en-IN',
        theme: 'dark',
        accentColor: 'coral',
        ttsVoiceURI: 'Google UK English Male',
        ttsSpeed: 1.0,
        ttsVolume: 1.0,
        avatarSpeed: 1.0,
        highContrastMode: false,
        fontSize: 'medium',
        captionSize: 'medium',
        reducedMotion: false,
        visualAlerts: true,
        emailNotifications: true,
        pushNotifications: true,
        quietHoursEnabled: false,
        contextAwareTranslation: true,
        defaultAvatarRig: 'x-bot',
        recordingConsent: true,
        historyRetentionDays: 0,
        defaultLandingPage: '/hastivo/text-to-sign',
        rememberLastMode: true
      }
    },
    { upsert: true, new: true }
  );
  console.log('UserPreferences configured for English & high fidelity.');

  // Upsert UserLearningProfile with 100% completion & all achievements
  await UserLearningProfile.findOneAndUpdate(
    { userId: user._id.toString() },
    {
      $set: {
        userId: user._id.toString(),
        proficiencyLevel: 'Advanced',
        currentLanguage: 'Indian Sign Language (ISL)',
        totalSignsMastered: 500,
        overallProgress: 100,
        completedSessions: 150,
        achievements: [
          { id: 'master_isl', title: 'Master of ISL', description: 'Mastered 500+ ISL core signs', icon: '🏆', unlockedAt: now },
          { id: 'top_percentile', title: 'Top 100 Percentile', description: 'Reached 99999 XP', icon: '⭐', unlockedAt: now },
          { id: 'full_privilege', title: 'Omnipotent Privileges', description: 'Unlocked all Hastivo capabilities and payment features', icon: '⚡', unlockedAt: now }
        ]
      }
    },
    { upsert: true, new: true }
  );
  console.log('UserLearningProfile configured with 100% progress and Advanced proficiency.');

  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
