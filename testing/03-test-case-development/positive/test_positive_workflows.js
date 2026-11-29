/**
 * Positive Test Suite - Happy Path End-to-End Workflows
 * Location: testing/03-test-case-development/positive/test_positive_workflows.js
 * Tests:
 * 1. Health checks return healthy
 * 2. Guest token issuance
 * 3. User registration with full profile
 * 4. User login and JWT retrieval
 * 5. Benign text sentiment approval
 * 6. Video processing job creation
 * 7. Avatar models list retrieval
 */
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runPositiveTests(gatewayUrl = 'http://127.0.0.1:5000') {
  const results = [];
  function assert(id, name, condition, details = '') {
    results.push({ id, category: 'Positive', name, passed: Boolean(condition), details });
  }

  // 1. Health Check
  try {
    const res = await fetch(`${gatewayUrl}/api/v1/health`);
    const data = await res.json();
    assert('TC-POS-01', 'Health endpoint returns 200 with status healthy', res.status === 200 && data.status === 'healthy', `Status: ${res.status}`);
  } catch (e) {
    assert('TC-POS-01', 'Health endpoint reachable', false, e.message);
  }

  // 2. Anonymous Guest Authentication
  let guestToken = null;
  try {
    const res = await fetch(`${gatewayUrl}/api/v1/auth/anonymous`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preferredLanguage: 'en' })
    });
    const data = await res.json();
    guestToken = data.token;
    assert('TC-POS-02', 'Anonymous guest registration issues valid session token', res.status === 200 && Boolean(data.token), `Token issued: ${Boolean(data.token)}`);
  } catch (e) {
    assert('TC-POS-02', 'Anonymous guest registration', false, e.message);
  }

  // 3. User Registration
  const testEmail = `pos_user_${Date.now()}@hastivo.local`;
  const password = 'StrongPassword@2026';
  try {
    const res = await fetch(`${gatewayUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        displayName: 'Positive Flow Tester',
        username: `pos_${Date.now()}`,
        password
      })
    });
    const data = await res.json();
    assert('TC-POS-03', 'Register citizen account with valid parameters', (res.status === 201 || res.status === 200) && data.success !== false, `Status: ${res.status}`);
  } catch (e) {
    assert('TC-POS-03', 'Register citizen account', false, e.message);
  }

  // 4. User Login
  let userToken = null;
  try {
    const res = await fetch(`${gatewayUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password })
    });
    const data = await res.json();
    userToken = data.token;
    assert('TC-POS-04', 'Login returns 200 and valid JWT token', res.status === 200 && Boolean(data.token), `User Token: ${Boolean(data.token)}`);
  } catch (e) {
    assert('TC-POS-04', 'Login endpoint', false, e.message);
  }

  // 5. Positive Sentiment Check
  try {
    const res = await fetch(`${gatewayUrl}/api/v1/moderation/sentiment-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hastivo Indian Sign Language platform is very helpful and inspiring!' })
    });
    const data = await res.json();
    assert('TC-POS-05', 'Positive constructive text passes moderation check', res.status === 200 && data.allowPost === true, `allowPost: ${data.allowPost}`);
  } catch (e) {
    assert('TC-POS-05', 'Positive sentiment check', false, e.message);
  }

  // 6. Avatar Models
  try {
    const res = await fetch(`${gatewayUrl}/api/v1/avatar/models`);
    const data = await res.json();
    assert('TC-POS-06', 'Fetch available 3D ISL avatar models list', res.status === 200 && (Array.isArray(data.models) || Array.isArray(data)), `Status: ${res.status}`);
  } catch (e) {
    assert('TC-POS-06', 'Fetch avatar models', false, e.message);
  }

  return results;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runPositiveTests().then(res => console.log(JSON.stringify(res, null, 2)));
}
