import {
  checkAndConsumeGuestLimit,
  getGuestUsageStatus,
} from '../server/rateLimiter24h.js';

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${message}`);
    process.exit(1);
  } else {
    console.log(`✅ ${message}`);
  }
}

console.log('--- Testing 24h Rolling Rate Limiter ---');

async function runTests() {
  const testId = `guest_test_${Date.now()}`;
  const testIp = '192.168.1.100';

  // Check 1: Initial state has 2 remaining
  const initialStatus = await getGuestUsageStatus(testId, testIp, null);
  assert(initialStatus.textToSign.remaining === 2, 'Initial Text-to-Sign quota is 2');
  assert(initialStatus.signToText.remaining === 2, 'Initial Sign-to-Text quota is 2');
  assert(initialStatus.xp === 10, 'Initial guest XP is 10');

  // Request 1: Consume 1 Text-to-Sign
  const req1 = await checkAndConsumeGuestLimit(testId, testIp, 'textToSign', null);
  assert(req1.allowed === true, 'First request within 24h is allowed');
  assert(req1.remaining === 1, '1 request remaining after 1st request');
  assert(req1.resetInSeconds > 86000, 'Reset timestamp is in approximately 24 hours');

  // Request 2: Consume 2nd Text-to-Sign
  const req2 = await checkAndConsumeGuestLimit(testId, testIp, 'textToSign', null);
  assert(req2.allowed === true, 'Second request within 24h is allowed');
  assert(req2.remaining === 0, '0 requests remaining after 2nd request');

  // Request 3: Blocked!
  const req3 = await checkAndConsumeGuestLimit(testId, testIp, 'textToSign', null);
  assert(req3.allowed === false, 'Third request within 24h is rejected (429)');
  assert(req3.remaining === 0, 'Remaining is 0');
  assert(req3.resetAt !== null, 'Reset timestamp provided for user notice');

  // Independent feature: Sign-to-Text still has 2 uses available!
  const sttReq1 = await checkAndConsumeGuestLimit(testId, testIp, 'signToText', null);
  assert(sttReq1.allowed === true, 'Sign-to-Text is independent and still allowed');
  assert(sttReq1.remaining === 1, 'Sign-to-Text has 1 remaining');

  console.log('\n🎉 ALL 24-HOUR ROLLING RATE LIMITER TESTS PASSED!');
}

runTests().catch((e) => {
  console.error(e);
  process.exit(1);
});
