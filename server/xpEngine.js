/**
 * Hastivo Experience Points (XP) & JEE Percentile Engine
 *
 * Implements NTA JEE Main-style percentile computation:
 * Percentile = (Count of users with XP <= User's XP) / (Total Valid Users) * 100
 *
 * Excludes Admin users from the percentile pool.
 * Calculates dynamic feature unlock boundaries based on XP accumulation.
 */

export const FEATURE_XP_THRESHOLDS = {
  'text-to-sign': 20,       // Unlocked by 20 XP initial registration bonus
  'sign-to-text': 40,       // Unlocked by +20 XP profile/settings 100% completion
  'conversation': 60,       // Real-time two-way communication
  'learn-isl': 80,          // ISL Learning Studio journey
  'video-studio': 100,      // Video Processing Studio
  'floating-companion': 110, // Cross-App Spatial Companion HUD (Google Meet, Teams, Zoom)
  'reviews-post': 120,      // Review & Feedback creation
  'community': 130,         // Community Hub (requires first review post + XP)
  'create-group': 140,      // Community Group Creation
  'ai-orb': 150,            // Hastivo AI Orb & Intelligent Companion
};

export const GUEST_MAX_XP = 50;
export const TUTORIAL_COMPLETION_XP = 5;

/**
 * Calculates official JEE-style percentile up to 4 decimal places.
 * @param {number} userXp - Target user's XP score
 * @param {Array<number>} allUsersXp - Array of XP scores for all registered Hastivo users
 * @returns {number} Percentile between 0.00 and 100.00
 */
export function calculateJEEPercentile(userXp, allUsersXp) {
  if (!Array.isArray(allUsersXp) || allUsersXp.length === 0) {
    return 100.0;
  }

  // Count candidates whose score is EQUAL TO OR LESS than candidate's score
  const countEqualOrLess = allUsersXp.filter((xp) => xp <= userXp).length;
  const rawPercentile = (countEqualOrLess / allUsersXp.length) * 100;

  // Round to 4 decimal places like competitive examination scores
  return Math.round(rawPercentile * 10000) / 10000;
}

/**
 * Returns list of unlocked feature keys for a given XP and conditions
 * @param {number} xp
 * @param {boolean} firstReviewPosted
 * @returns {Array<string>} List of unlocked feature keys
 */
export function determineUnlockedFeatures(xp, firstReviewPosted = false) {
  const unlocked = [];

  if (xp >= FEATURE_XP_THRESHOLDS['text-to-sign']) unlocked.push('text-to-sign');
  if (xp >= FEATURE_XP_THRESHOLDS['sign-to-text']) unlocked.push('sign-to-text');
  if (xp >= FEATURE_XP_THRESHOLDS['conversation']) unlocked.push('conversation');
  if (xp >= FEATURE_XP_THRESHOLDS['learn-isl']) unlocked.push('learn-isl');
  if (xp >= FEATURE_XP_THRESHOLDS['video-studio']) unlocked.push('video-studio');
  if (xp >= FEATURE_XP_THRESHOLDS['reviews-post']) unlocked.push('reviews-post');
  
  // Community hub requires review activity + threshold
  if (xp >= FEATURE_XP_THRESHOLDS['community'] && firstReviewPosted) {
    unlocked.push('community');
  }
  
  if (xp >= FEATURE_XP_THRESHOLDS['create-group']) unlocked.push('create-group');
  if (xp >= FEATURE_XP_THRESHOLDS['ai-orb']) unlocked.push('ai-orb');

  return unlocked;
}

/**
 * Converts ISL Learning progress (0-100%) to 20% platform XP.
 * For each full 100% learning completion, yields 20 platform XP.
 * @param {number} learningPercent 0 to 100
 * @returns {number} Converted platform XP (0 to 20)
 */
export function convertLearningProgressToXP(learningPercent) {
  const clamped = Math.max(0, Math.min(100, Number(learningPercent) || 0));
  return Math.round((clamped / 100) * 20);
}
