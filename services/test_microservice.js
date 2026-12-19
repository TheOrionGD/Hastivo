import assert from 'assert';
import crypto from 'crypto';
import http from 'http';
import { WebSocket } from 'ws';

console.log('Testing Microservice REST & Authenticated WebSocket functionality...');

const TEST_PORT = 5999;
process.env.PORT = TEST_PORT;
process.env.JWT_SECRET = 'test-jwt-secret-for-microservice-verification-32chars';
delete process.env.BREVO_API_KEY;

function signTestJwt(payload, secret) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + 300 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

const { server, app } = await import('./server.js');
assert.ok(typeof app === 'function', 'Microservice Express app instance exported correctly');

try {
  // 1. Health check
  const healthRes = await new Promise((resolve, reject) => {
    http.get(`http://localhost:${TEST_PORT}/health`, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });

  assert.strictEqual(healthRes.status, 'healthy');
  assert.strictEqual(healthRes.subsystems.webSocketAuth, 'JWT_REQUIRED');
  console.log('[PASS] Microservice HTTP Health check passed');

  // 2. Notification sending (verify truthful SANDBOX status when BREVO_API_KEY is unset)
  const notifPayload = JSON.stringify({
    recipientEmail: 'citizen@hastivo.isl',
    userId: 'usr_citizen_002',
    notificationType: 'temporary_block_24h',
    reason: 'Policy safety violation testing',
  });

  const notifRes = await new Promise((resolve, reject) => {
    const req = http.request(
      `http://localhost:${TEST_PORT}/api/v1/notifications/send`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(notifPayload),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => resolve(JSON.parse(data)));
      }
    );
    req.on('error', reject);
    req.write(notifPayload);
    req.end();
  });

  assert.strictEqual(notifRes.notification.recipientEmail, 'citizen@hastivo.isl');
  assert.ok(['SENT', 'SANDBOX', 'FAILED'].includes(notifRes.notification.status), 'Status must be a truthful delivery state');
  assert.strictEqual(notifRes.success, notifRes.notification.status !== 'FAILED');
  assert.notStrictEqual(notifRes.notification.status, 'DELIVERED');
  console.log('[PASS] Microservice Notification Dispatch truthfulness passed');

  // 3. Unauthenticated WebSocket must be rejected with 4001
  const unauthCloseCode = await new Promise((resolve, reject) => {
    const badWs = new WebSocket(`ws://localhost:${TEST_PORT}/ws/v1/conversation`);
    badWs.on('close', (code) => resolve(code));
    badWs.on('error', reject);
  });
  assert.strictEqual(unauthCloseCode, 4001);
  console.log('[PASS] Unauthenticated WebSocket rejected with 4001');

  // 4. Authenticated WebSocket must derive identity from JWT, ignoring spoofed payload userId/role
  const token = signTestJwt({ userId: 'usr_signer_verified', role: 'signer' }, process.env.JWT_SECRET);
  const ws = new WebSocket(`ws://localhost:${TEST_PORT}/ws/v1/conversation?token=${token}`);

  await new Promise((resolve, reject) => {
    ws.on('open', () => {
      ws.send(
        JSON.stringify({
          event: 'conversation:join',
          roomId: 'test_duplex_room_1',
          data: { role: 'admin', userId: 'spoofed_user' },
        })
      );
    });

    ws.on('message', (msg) => {
      const data = JSON.parse(msg.toString());
      if (data.event === 'conversation:joined') {
        assert.strictEqual(data.roomId, 'test_duplex_room_1');
        assert.strictEqual(data.data.role, 'signer');
        assert.strictEqual(data.data.userId, 'usr_signer_verified');
        ws.close();
        resolve();
      }
    });

    ws.on('error', reject);
  });

  console.log('[PASS] Authenticated WebSocket Duplex Session Join passed');
  console.log('\nAll Microservice tests passed successfully!');
  server.close();
  process.exit(0);
} catch (err) {
  console.error('[FAIL] Microservice test error:', err);
  server.close();
  process.exit(1);
}
