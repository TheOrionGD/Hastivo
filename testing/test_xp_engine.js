import {
  calculateJEEPercentile,
  determineUnlockedFeatures,
  convertLearningProgressToXP,
  FEATURE_XP_THRESHOLDS,
  GUEST_MAX_XP,
} from '../server/xpEngine.js';

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${message}`);
    process.exit(1);
  } else {
    console.log(`✅ ${message}`);
  }
}

console.log('--- Testing JEE Percentile Engine ---');

// Test 1: Single user has 100 percentile
const singleUserPercentile = calculateJEEPercentile(50, [50]);
assert(singleUserPercentile === 100.0, 'Single user has 100% percentile');

// Test 2: Standard cohort distribution
// Cohort scores: [20, 20, 40, 60, 80] -> 5 candidates
// Candidate with 40 XP has 3 candidates <= 40 (20, 20, 40) -> 3/5 * 100 = 60.0%
const cohort = [20, 20, 40, 60, 80];
const p40 = calculateJEEPercentile(40, cohort);
assert(p40 === 60.0, 'Candidate with score 40 in cohort [20, 20, 40, 60, 80] gets exactly 60.0% percentile');

// Top scorer gets 100%
const p80 = calculateJEEPercentile(80, cohort);
assert(p80 === 100.0, 'Top scorer gets 100.0% percentile');

// Lowest scorer gets 40% (since two candidates tie at 20)
const p20 = calculateJEEPercentile(20, cohort);
assert(p20 === 40.0, 'Candidate tied at 20 gets 40.0% percentile (2 out of 5 candidates <= 20)');

console.log('--- Testing Feature Unlock Progression ---');
// 20 XP unlocks text-to-sign
const f20 = determineUnlockedFeatures(20, false);
assert(f20.includes('text-to-sign') && !f20.includes('sign-to-text'), '20 XP only unlocks text-to-sign');

// 40 XP unlocks sign-to-text
const f40 = determineUnlockedFeatures(40, false);
assert(f40.includes('sign-to-text') && !f40.includes('conversation'), '40 XP unlocks text-to-sign and sign-to-text');

// 130 XP without review post does NOT unlock community
const f130NoReview = determineUnlockedFeatures(130, false);
assert(!f130NoReview.includes('community'), '130 XP without review posting does not unlock community');

// 130 XP with review post UNLOCKS community
const f130WithReview = determineUnlockedFeatures(130, true);
assert(f130WithReview.includes('community'), '130 XP with review post unlocks community');

// 150 XP unlocks AI Orb
const f150 = determineUnlockedFeatures(150, true);
assert(f150.includes('ai-orb'), '150 XP unlocks AI Orb');

console.log('--- Testing ISL Learning to Platform XP Conversion ---');
assert(convertLearningProgressToXP(0) === 0, '0% learning = 0 platform XP');
assert(convertLearningProgressToXP(50) === 10, '50% learning = 10 platform XP');
assert(convertLearningProgressToXP(100) === 20, '100% learning = 20 platform XP');

console.log('\n🎉 ALL XP ENGINE UNIT TESTS PASSED SUCCESSFULLY!');
