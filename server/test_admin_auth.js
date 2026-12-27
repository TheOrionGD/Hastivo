import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const TEST_PORT = 5099;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;
const JWT_SECRET = process.env.JWT_SECRET || 'hastivo-secret-key-2026-production';

const citizenToken = jwt.sign(
  { id: 'usr_citizen_test', email: 'citizen-test@hastivo.local', role: 'citizen' },
  JWT_SECRET,
  { expiresIn: '5m' }
);

const adminToken = jwt.sign(
  { id: 'usr_admin_test', email: 'admin-test@hastivo.local', role: 'admin' },
  JWT_SECRET,
  { expiresIn: '5m' }
);

async function waitForHealth(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/api/v1/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Server did not become healthy in time');
}

async function req(method, urlPath, token = null, body = undefined) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return res.status;
}

const serverProc = spawn('node', ['server.js'], {
  cwd: __dirname,
  env: { ...process.env, PORT: String(TEST_PORT), NODE_ENV: 'development' },
  stdio: 'inherit',
});

try {
  await waitForHealth();

  const endpoints = [
    { method: 'GET', path: '/api/v1/admin/announcements', adminExpected: [200] },
    { method: 'POST', path: '/api/v1/admin/announcements', body: { title: 'Test' }, adminExpected: [200] },
    { method: 'GET', path: '/api/v1/admin/moderation/queue', adminExpected: [200] },
    { method: 'GET', path: '/api/v1/admin/moderation/alerts', adminExpected: [200] },
    { method: 'GET', path: '/api/v1/admin/flags', adminExpected: [200] },
    { method: 'GET', path: '/api/admin/flags', adminExpected: [200] },
    { method: 'PATCH', path: '/api/v1/admin/flags/nonexistent', body: { status: 'approved' }, adminExpected: [404] },
    { method: 'PATCH', path: '/api/admin/flags/nonexistent', body: { status: 'approved' }, adminExpected: [404] },
    { method: 'POST', path: '/api/v1/admin/restrictions', body: { userId: 'nonexistent' }, adminExpected: [200] },
    { method: 'POST', path: '/api/admin/restrictions', body: { userId: 'nonexistent' }, adminExpected: [200] },
    { method: 'POST', path: '/api/v1/admin/moderation/action', body: { alertId: 'nonexistent', action: 'approve' }, adminExpected: [404] },
    { method: 'GET', path: '/api/v1/admin/users', adminExpected: [200] },
    { method: 'POST', path: '/api/v1/admin/users/nonexistent/restriction', body: { status: 'suspended' }, adminExpected: [404] },
    { method: 'GET', path: '/api/v1/admin/audit', adminExpected: [200] },
    { method: 'GET', path: '/api/v1/admin/audit/export', adminExpected: [200] },
    { method: 'GET', path: '/api/v1/admin/ip-intelligence', unauthExpected: [401, 403], adminExpected: [200] },
    { method: 'GET', path: '/api/admin/ip-intelligence', unauthExpected: [401, 403], adminExpected: [200] },
    { method: 'GET', path: '/api/v1/admin/telemetry', adminExpected: [200] },
  ];

  for (const ep of endpoints) {
    const unauthStatus = await req(ep.method, ep.path, null, ep.body);
    const expectedUnauth = ep.unauthExpected || [401];
    assert.ok(
      expectedUnauth.includes(unauthStatus),
      `${ep.method} ${ep.path} unauthenticated should be ${expectedUnauth.join('/')}, got ${unauthStatus}`
    );

    const citizenStatus = await req(ep.method, ep.path, citizenToken, ep.body);
    assert.equal(citizenStatus, 403, `${ep.method} ${ep.path} non-admin should be 403, got ${citizenStatus}`);

    const adminStatus = await req(ep.method, ep.path, adminToken, ep.body);
    assert.ok(
      ep.adminExpected.includes(adminStatus),
      `${ep.method} ${ep.path} admin expected ${ep.adminExpected.join('/')}, got ${adminStatus}`
    );
    console.log(`[PASS] ${ep.method} ${ep.path} -> unauth:${unauthStatus}, citizen:${citizenStatus}, admin:${adminStatus}`);
  }

  console.log(`\nAll ${endpoints.length} admin authorization checks passed!`);
} finally {
  serverProc.kill();
}
