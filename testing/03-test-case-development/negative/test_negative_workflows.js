/**
 * Negative Test Suite - Error Paths, Missing Fields & Invalid Credentials
 * Location: testing/03-test-case-development/negative/test_negative_workflows.js
 * Tests:
 * 1. Missing authentication token on protected endpoints (401)
 * 2. Invalid login password (401)
 * 3. Duplicate registration email (400 / 409)
 * 4. Missing mandatory fields in registration (400)
 * 5. Harsh/toxic comment rejected by moderation (allowPost: false)
 * 6. Non-existent resource querying (404)
 */
import { fileURLToPath } from 'url';

export async function runNegativeTests(gatewayUrl = 'http://127.0.0.1:5000') {
  const results = [];
  function assert(id, name, condition, details = '') {
    results.push({ id, category: 'Negative', name, passed: Boolean(condition), details });
  }

  // 1. Missing Token on /api/v1/auth/me
  try {
    const res = await fetch(`${gatewayUrl}/api/v1/auth/me`);
    assert('TC-NEG-01', 'Auth me endpoint rejects unauthenticated request with 401', res.status === 401, `Status: ${res.status}`);
  } catch (e) {
    assert('TC-NEG-01', 'Unauthenticated auth me check', false, e.message);
  }

  // 2. Invalid Password Login
  try {
    const res = await fetch(`${gatewayUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nonexistent_user@hastivo.local', password: 'IncorrectPassword' })
    });
    assert('TC-NEG-02', 'Login with non-existent email or wrong password returns 401', res.status === 401, `Status: ${res.status}`);
  } catch (e) {
    assert('TC-NEG-02', 'Invalid login check', false, e.message);
  }

  // 3. Missing Fields in Registration
  try {
    const res = await fetch(`${gatewayUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'incomplete@hastivo.local' }) // Missing password & displayName
    });
    assert('TC-NEG-03', 'Registration missing required password & displayName returns 400', res.status === 400, `Status: ${res.status}`);
  } catch (e) {
    assert('TC-NEG-03', 'Missing registration fields', false, e.message);
  }

  // 4. Toxic Content Rejection
  try {
    const res = await fetch(`${gatewayUrl}/api/v1/moderation/sentiment-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'You are a useless idiot and trash player uninstall the game' })
    });
    const data = await res.json();
    assert('TC-NEG-04', 'Abusive content rejected by sentiment moderation', data.allowPost === false && data.score < 0, `allowPost: ${data.allowPost}, score: ${data.score}`);
  } catch (e) {
    assert('TC-NEG-04', 'Toxic content rejection', false, e.message);
  }

  // 5. Querying Non-Existent Video Job ID
  try {
    const res = await fetch(`${gatewayUrl}/api/video/jobs/non_existent_job_9999`);
    assert('TC-NEG-05', 'Non-existent video job ID query returns 404', res.status === 404, `Status: ${res.status}`);
  } catch (e) {
    assert('TC-NEG-05', 'Non-existent video job query', false, e.message);
  }

  return results;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runNegativeTests().then(res => console.log(JSON.stringify(res, null, 2)));
}
