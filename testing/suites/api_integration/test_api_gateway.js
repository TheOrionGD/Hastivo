/**
 * API Integration Test Suite for Gateway & Microservice
 * Tests: Health, Config, Auth (Guest/Login/Register), Reviews, Admin, Microservice Notifications
 */
export async function runApiIntegrationTests(gatewayBaseUrl = 'http://127.0.0.1:5000', microserviceBaseUrl = 'http://127.0.0.1:5002') {
  const results = [];
  function assert(testId, name, condition, details = '') {
    results.push({ testId, name, passed: Boolean(condition), details });
  }

  // 1. Gateway Health Probe
  try {
    const res = await fetch(`${gatewayBaseUrl}/api/v1/health`);
    const data = await res.json();
    assert('TC-SYS-01', 'Core Gateway Health Check', res.status === 200 && (data.status === 'healthy' || data.status === 'ok'), `Status: ${res.status}`);
  } catch (e) {
    assert('TC-SYS-01', 'Core Gateway Health Check', false, `Gateway not reachable: ${e.message}`);
  }

  // 2. Gateway Config Endpoint
  try {
    const res = await fetch(`${gatewayBaseUrl}/api/v1/config`);
    const data = await res.json();
    assert('TC-CFG-01', 'Core Gateway Config Endpoint', res.status === 200 && typeof data === 'object', `Status: ${res.status}`);
  } catch (e) {
    assert('TC-CFG-01', 'Core Gateway Config Endpoint', false, e.message);
  }

  // 3. Guest Auth Endpoint
  let guestToken = null;
  try {
    const res = await fetch(`${gatewayBaseUrl}/api/v1/auth/anonymous`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preferredLanguage: 'en' })
    });
    const data = await res.json();
    guestToken = data.token;
    assert('TC-AUTH-01', 'Anonymous Guest Token Issuance', res.status === 200 && Boolean(data.token), `Received Token: ${Boolean(data.token)}`);
  } catch (e) {
    assert('TC-AUTH-01', 'Anonymous Guest Token Issuance', false, e.message);
  }

  // 4. Authenticated Me endpoint with Guest Token
  try {
    const res = await fetch(`${gatewayBaseUrl}/api/v1/auth/me`, {
      headers: { 'Authorization': `Bearer ${guestToken}` }
    });
    const data = await res.json();
    assert('TC-AUTH-08', 'Auth Me Profile Verification with Token', res.status === 200 && data.user, `User role: ${data.user?.role}`);
  } catch (e) {
    assert('TC-AUTH-08', 'Auth Me Profile Verification with Token', false, e.message);
  }

  // 5. Unauthenticated Me endpoint should return 401
  try {
    const res = await fetch(`${gatewayBaseUrl}/api/v1/auth/me`);
    assert('TC-AUTH-09', 'Auth Me Rejects Missing Token (401)', res.status === 401, `Status: ${res.status}`);
  } catch (e) {
    assert('TC-AUTH-09', 'Auth Me Rejects Missing Token (401)', false, e.message);
  }

  // 6. User Registration (Positive & Negative Duplicate)
  const testEmail = `stlc_test_${Date.now()}@hastivo.local`;
  try {
    const regRes = await fetch(`${gatewayBaseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        displayName: 'STLC Test User',
        username: `stlc_user_${Date.now()}`,
        password: 'TestPassword@123'
      })
    });
    const regData = await regRes.json();
    assert('TC-AUTH-03', 'User Registration with Valid Data', (regRes.status === 200 || regRes.status === 201) && regData.success !== false, `Status: ${regRes.status}`);

    // Negative duplicate registration
    const dupRes = await fetch(`${gatewayBaseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        username: `dup_user_${Date.now()}`,
        password: 'TestPassword@123'
      })
    });
    assert('TC-AUTH-04', 'User Registration Rejects Duplicate Email (400)', dupRes.status === 400, `Duplicate status: ${dupRes.status}`);
  } catch (e) {
    assert('TC-AUTH-03', 'User Registration Suite', false, e.message);
  }

  // 7. Microservice Health Probe
  try {
    const res = await fetch(`${microserviceBaseUrl}/health`);
    const data = await res.json();
    assert('TC-SYS-02', 'Microservice Health Check', res.status === 200 && data.status === 'healthy', `Status: ${res.status}, Service: ${data.service}`);
  } catch (e) {
    assert('TC-SYS-02', 'Microservice Health Check', false, `Microservice not reachable: ${e.message}`);
  }

  // 8. Microservice Notification Delivery (Negative Validation)
  try {
    const res = await fetch(`${microserviceBaseUrl}/api/v1/notifications/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}) // Missing recipientEmail and notificationType
    });
    assert('TC-NOT-02', 'Microservice Rejects Notification Missing Required Fields', res.status === 400, `Status: ${res.status}`);
  } catch (e) {
    assert('TC-NOT-02', 'Microservice Notification Validation', false, e.message);
  }

  // 9. Admin Moderation Queue
  try {
    const res = await fetch(`${gatewayBaseUrl}/api/v1/admin/moderation/queue`);
    const data = await res.json();
    assert('TC-ADM-01', 'Admin Moderation Queue Retrieval', res.status === 200 && (Array.isArray(data.queue) || Array.isArray(data.items) || Array.isArray(data)), `Status: ${res.status}`);
  } catch (e) {
    assert('TC-ADM-01', 'Admin Moderation Queue Retrieval', false, e.message);
  }

  // 10. Admin Telemetry Endpoint
  try {
    const res = await fetch(`${gatewayBaseUrl}/api/v1/admin/telemetry`);
    const data = await res.json();
    assert('TC-ADM-06', 'Admin Telemetry Retrieval', res.status === 200 && typeof data === 'object', `Status: ${res.status}`);
  } catch (e) {
    assert('TC-ADM-06', 'Admin Telemetry Retrieval', false, e.message);
  }

  return results;
}
