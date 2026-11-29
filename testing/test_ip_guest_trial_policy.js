import { normalizeIp, extractClientIp, maskIpForPrivacy } from '../server/ipUtils.js';
import {
  checkIpGuestEligibility,
  recordGuestTrialStart,
  markGuestSessionExited,
  getIpGuestTrialTelemetry,
} from '../server/guestIpTrialService.js';

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${message}`);
    process.exit(1);
  } else {
    console.log(`✅ ${message}`);
  }
}

console.log('================================================================');
console.log('  TESTING ONE-TIME 24H GUEST DEMO PER IP & SEPARATION POLICY');
console.log('================================================================\n');

async function runTests() {
  // Test 1: IP Extraction & Normalization
  console.log('--- 1. IP Normalization & Proxy Extraction ---');
  const norm1 = normalizeIp('192.168.1.100');
  assert(norm1.normalizedIp === '192.168.1.100' && norm1.ipVersion === 'IPv4', 'IPv4 parses cleanly');

  const norm2 = normalizeIp('::ffff:192.168.1.50');
  assert(norm2.normalizedIp === '192.168.1.50' && norm2.ipVersion === 'IPv4', 'IPv4-mapped IPv6 normalizes to standard IPv4');

  const norm3 = normalizeIp('::1');
  assert(norm3.normalizedIp === '127.0.0.1' && norm3.ipVersion === 'IPv4', 'IPv6 loopback maps to 127.0.0.1');

  const norm4 = normalizeIp('2001:0db8:85a3:0000:0000:8a2e:0370:7334');
  assert(norm4.ipVersion === 'IPv6', 'Standard IPv6 detected as IPv6');

  const masked = maskIpForPrivacy('192.168.1.100');
  assert(masked === '192.168.***.***', 'IPv4 correctly masked for privacy');

  const fakeReq = {
    headers: { 'x-forwarded-for': '203.0.113.195, 198.51.100.1' },
    socket: { remoteAddress: '127.0.0.1' },
  };
  assert(extractClientIp(fakeReq) === '203.0.113.195', 'extractClientIp extracts true client IP from proxy header');

  // Test 2: IP Guest Demo Eligibility - First Visit
  console.log('\n--- 2. First-time Guest Demo Initiation ---');
  const testIp1 = `198.51.100.${Math.floor(Math.random() * 200) + 10}`;
  const initialCheck = await checkIpGuestEligibility(testIp1, null, null);
  assert(initialCheck.eligible === true, 'First-time IP is eligible for guest demo');
  assert(initialCheck.isExhausted === false, 'First-time IP is not exhausted');

  const testSessionId1 = `sess_${Date.now()}_abc`;
  const testGuestId1 = `usr_guest_${Date.now()}`;
  await recordGuestTrialStart(testIp1, testSessionId1, testGuestId1, null);

  // Test 3: Active Session Continuation
  console.log('\n--- 3. Active Session Retention (Same Tab / Re-query with SessionId) ---');
  const activeCheck = await checkIpGuestEligibility(testIp1, testSessionId1, null);
  assert(activeCheck.eligible === true, 'Active session with matching sessionId remains eligible');
  assert(activeCheck.isActiveSession === true, 'Identified as active session');

  // Test 4: Tab Closed / Session Exited / Window Terminated
  console.log('\n--- 4. Session Exit / Window Closed (Locking 24h Quota) ---');
  await markGuestSessionExited(testIp1, testSessionId1, null);

  const reAttemptAfterExit = await checkIpGuestEligibility(testIp1, null, null);
  assert(reAttemptAfterExit.eligible === false, 'Subsequent guest attempt after exit is strictly rejected');
  assert(reAttemptAfterExit.isExhausted === true, 'IP marked exhausted after exit');
  assert(reAttemptAfterExit.resetInSeconds > 80000, 'Reset timestamp calculated for approximately 24 hours');

  const resumeAttemptAfterExit = await checkIpGuestEligibility(testIp1, testSessionId1, null);
  assert(resumeAttemptAfterExit.eligible === false, 'Even with previous sessionId, exited session cannot be resumed');

  // Test 5: Distinct IPs Have Independent Quotas (Account / IP Separation)
  console.log('\n--- 5. Independent IP Separation ---');
  const testIp2 = `198.51.100.${Math.floor(Math.random() * 200) + 210}`;
  const ip2Check = await checkIpGuestEligibility(testIp2, null, null);
  assert(ip2Check.eligible === true, 'Different IP address retains its own independent demo quota');

  // Test 6: Telemetry Aggregation
  console.log('\n--- 6. Telemetry Reporting ---');
  const telemetry = await getIpGuestTrialTelemetry(null);
  assert(telemetry.totalTrials24h >= 1, 'Telemetry counts total trials within 24h');
  assert(telemetry.exitedCount >= 1, 'Telemetry records exited / exhausted count');

  console.log('\n🎉 ALL IP IDENTITY & 24-HOUR GUEST DEMO TESTS PASSED SUCCESSFULLY!\n');
}

runTests().catch((e) => {
  console.error(e);
  process.exit(1);
});
