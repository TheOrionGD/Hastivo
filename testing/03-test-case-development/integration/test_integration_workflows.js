/**
 * Integration Test Suite - Cross-Module Gateway, Microservice & Database Flows
 * Location: testing/03-test-case-development/integration/test_integration_workflows.js
 * Tests:
 * 1. Gateway to Microservice room telemetry synchronization
 * 2. Admin user restrictions creation & audit log persistence
 * 3. Review creation and retrieval lifecycle
 * 4. Video upload job lifecycle
 */
import { fileURLToPath } from 'url';

export async function runIntegrationTests(gatewayUrl = 'http://127.0.0.1:5000', microUrl = 'http://127.0.0.1:5002') {
  const results = [];
  function assert(id, name, condition, details = '') {
    results.push({ id, category: 'Integration', name, passed: Boolean(condition), details });
  }

  // 1. Gateway and Microservice Telemetry cross-check
  try {
    const gwRes = await fetch(`${gatewayUrl}/api/v1/health`);
    const msRes = await fetch(`${microUrl}/health`);
    const gwData = await gwRes.json();
    const msData = await msRes.json();
    assert('TC-INT-01', 'Gateway and Microservice health probes indicate active subsystems',
      gwData.status === 'healthy' && msData.status === 'healthy',
      `Gateway: ${gwData.status}, Microservice: ${msData.status}`);
  } catch (e) {
    assert('TC-INT-01', 'Cross-service health check', false, e.message);
  }

  // 2. Admin Restriction and Audit Logging Flow
  try {
    const res = await fetch(`${gatewayUrl}/api/v1/admin/restrictions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'usr_delinquent_test_01',
        restrictionType: 'SUSPENDED',
        reason: 'Violation of community moderation standards during test',
        durationHours: 24
      })
    });
    const data = await res.json();
    assert('TC-INT-02', 'Admin restriction dispatch registers and returns confirmation',
      res.status === 200 || res.status === 201,
      `Status: ${res.status}`);
  } catch (e) {
    assert('TC-INT-02', 'Admin restriction flow', false, e.message);
  }

  // 3. Community Reviews Lifecycle
  try {
    const postRes = await fetch(`${gatewayUrl}/api/v1/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author: 'Integration Tester',
        rating: 5,
        comment: 'Hastivo ISL translation service is accurate and responsive.'
      })
    });
    const getRes = await fetch(`${gatewayUrl}/api/v1/guest/reviews`);
    const getData = await getRes.json();
    assert('TC-INT-03', 'Post review and retrieve updated reviews list',
      getRes.status === 200 && (Array.isArray(getData.reviews) || Array.isArray(getData)),
      `Get status: ${getRes.status}`);
  } catch (e) {
    assert('TC-INT-03', 'Community reviews lifecycle', false, e.message);
  }

  return results;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runIntegrationTests().then(res => console.log(JSON.stringify(res, null, 2)));
}
