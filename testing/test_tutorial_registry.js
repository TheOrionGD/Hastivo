import { TUTORIAL_REGISTRY } from '../client/src/config/tutorialRegistry.js';

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${message}`);
    process.exit(1);
  } else {
    console.log(`✅ ${message}`);
  }
}

console.log('--- Testing Centralized Tutorial Registry ---');

// Verify mandatory core features exist in registry
const requiredFeatures = [
  'text-to-sign',
  'sign-to-text',
  'conversation',
  'video-studio',
  'learn-isl',
  'reviews',
  'community',
  'ai-chat',
  'dashboard',
  'xp-progression',
  'floating-dock',
  'command-palette',
  'floating-companion',
];

for (const featId of requiredFeatures) {
  const feat = TUTORIAL_REGISTRY[featId];
  assert(!!feat, `Feature '${featId}' exists in tutorial registry`);
  assert(feat.id === featId, `Feature '${featId}' matches internal ID`);
  assert(!!feat.title && feat.title.length > 5, `Feature '${featId}' has descriptive title`);
  assert(!!feat.whatItDoes && feat.whatItDoes.length > 20, `Feature '${featId}' has 'whatItDoes' description`);
  assert(!!feat.whyItIsUseful && feat.whyItIsUseful.length > 20, `Feature '${featId}' has 'whyItIsUseful' description`);
  assert(Array.isArray(feat.quickSteps) && feat.quickSteps.length === 3, `Feature '${featId}' has exactly 3 quick-start steps`);
  assert(feat.bountyXp === 5, `Feature '${featId}' awards exactly 5 XP bounty on completion`);

  // Verify full 13-point documentation object
  const docs = feat.documentation;
  assert(!!docs, `Feature '${featId}' has comprehensive documentation`);
  assert(!!docs.overview, `Feature '${featId}' docs has Section 1 (Overview)`);
  assert(!!docs.internalWorkings, `Feature '${featId}' docs has Section 2 (Internal Mechanics)`);
  assert(!!docs.initialization, `Feature '${featId}' docs has Section 3 (Initialization)`);
  assert(Array.isArray(docs.stepByStepUsage) && docs.stepByStepUsage.length > 0, `Feature '${featId}' docs has Section 4 (Usage)`);
  assert(Array.isArray(docs.capabilities) && docs.capabilities.length > 0, `Feature '${featId}' docs has Section 5 (Capabilities)`);
  assert(!!docs.tips, `Feature '${featId}' docs has Section 7 (Tips)`);
  assert(!!docs.troubleshooting, `Feature '${featId}' docs has Section 8 (Troubleshooting)`);
  assert(Array.isArray(docs.faqs) && docs.faqs.length > 0, `Feature '${featId}' docs has Section 9 (FAQs)`);
  assert(!!docs.learningJourney, `Feature '${featId}' docs has Section 11 (Learning Journey)`);
  assert(!!docs.xpOpportunities, `Feature '${featId}' docs has Section 12 (XP Opportunities)`);
}

console.log('\n🎉 ALL TUTORIAL REGISTRY SPECIFICATION TESTS PASSED!');
