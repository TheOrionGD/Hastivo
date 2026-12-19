/**
 * Hastivo — Independent Real-Time Communication & Notification Microservice
 * Port: 5002 (Configurable)
 *
 * Responsibilities:
 * 1. Authenticated Duplex Real-Time WebSocket Rooms (JWT-verified identity & role)
 * 2. Event validation, rate limiting, synchronization, and low-latency broadcast
 * 3. Truthful notification delivery (QUEUED / PROCESSING / SENT / SANDBOX / RETRY_PENDING / FAILED)
 * 4. MongoDB persistence for rooms & notification logs with graceful fallback
 */

import http from 'http';
import crypto from 'crypto';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { dispatchFCM } from './fcmService.js';
import { sendBrevoEmail } from './brevoService.js';
import { connectDatabase, getDatabaseStatus } from '../database/connection.js';
import { NotificationLog } from '../database/models/NotificationLog.js';
import { RealtimeRoom } from '../database/models/RealtimeRoom.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', 'server', '.env') });

const app = express();
const PORT = process.env.SERVICES_PORT || (process.env.PORT && process.env.PORT !== '5000' ? process.env.PORT : 5002);
const SERVICE_NAME = process.env.SERVICE_NAME || 'Hastivo-Realtime-Notification-Microservice';
const NODE_ENV = process.env.NODE_ENV || 'development';

const ALLOWED_ORIGINS = (
  process.env.ALLOWED_ORIGINS ||
  'http://localhost:3000,http://localhost:5173,http://localhost:5000,http://127.0.0.1:3000,http://127.0.0.1:5000'
)
  .split(',')
  .map((o) => o.trim())
  .filter((o) => o && o !== '*');

function getJwtSecret() {
  const secret = process.env.WS_JWT_SECRET || process.env.JWT_SECRET;
  if (!secret || secret.includes('your-secure-jwt-secret')) {
    if (NODE_ENV === 'production') {
      throw new Error('FATAL: JWT_SECRET must be configured in production for WebSocket authentication.');
    }
    return 'hastivo-dev-ws-secret-do-not-use-in-prod';
  }
  return secret;
}

/**
 * Verify HS256 JWT token using Node built-in crypto.
 * Returns decoded payload or null if invalid/expired.
 */
function verifyJwtToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const [headerB64, payloadB64, sigB64] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getJwtSecret())
      .update(`${headerB64}.${payloadB64}`)
      .digest('base64url');

    const sigBuf = Buffer.from(sigB64);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

app.use(express.json({ limit: '1mb' }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-session-id', 'x-guest-id', 'x-hastivo-client'],
  })
);

app.use((req, res, next) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusColor = res.statusCode >= 400 ? '\x1b[31m' : '\x1b[32m';
    console.log(
      `\x1b[90m[${timestamp}]\x1b[0m \x1b[35m[MICROSERVICE]\x1b[0m ${req.method} ${req.originalUrl} ${statusColor}${res.statusCode}\x1b[0m \x1b[90m(${duration}ms)\x1b[0m`
    );
  });
  next();
});

const server = http.createServer(app);
const wss = new WebSocketServer({
  server,
  path: '/ws/v1/conversation',
  maxPayload: 64 * 1024, // 64 KB max WebSocket frame
});

// Active socket registry + fallback cache when DB is unconfigured in local dev
const activeRooms = new Map();
const notificationLogsFallback = [];
const recentDispatchKeys = new Map();

let dbReady = false;
connectDatabase()
  .then((res) => {
    dbReady = Boolean(res?.connected);
  })
  .catch(() => {
    dbReady = false;
  });

function isDbConnected() {
  return dbReady && getDatabaseStatus().connected;
}

// ══════════════════════════════════════════════════════════════════
// 1. HEALTH & TELEMETRY ENDPOINTS
// ══════════════════════════════════════════════════════════════════

app.get(['/health', '/api/v1/health', '/api/health'], async (req, res) => {
  const dbStatus = getDatabaseStatus();
  res.json({
    status: 'healthy',
    service: SERVICE_NAME,
    version: '1.1.0',
    port: PORT,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    activeRoomsCount: activeRooms.size,
    persistenceMode: dbStatus.connected ? 'mongodb' : 'in-memory-fallback',
    database: dbStatus,
    subsystems: {
      duplexWebSocketHub: 'ONLINE',
      webSocketAuth: 'JWT_REQUIRED',
      notificationBroker: process.env.BREVO_API_KEY ? 'BREVO_LIVE' : 'SANDBOX_MODE',
      eventSynchronizer: 'ONLINE',
    },
  });
});

app.get('/api/v1/rooms', async (req, res) => {
  const roomsList = [];
  for (const [roomId, room] of activeRooms.entries()) {
    roomsList.push({
      roomId,
      participantCount: room.participants.size,
      status: room.status,
      createdAt: room.createdAt,
      lastEvent: room.lastEvent,
    });
  }
  res.json({ success: true, count: roomsList.length, rooms: roomsList });
});

// ══════════════════════════════════════════════════════════════════
// 2. NOTIFICATION DELIVERY SERVICE (TRUTHFUL STATE MACHINE)
// ══════════════════════════════════════════════════════════════════

async function dispatchEmailWithRetry(emailPayload, maxRetries = 2) {
  let attempt = 0;
  let lastResult = null;
  while (attempt <= maxRetries) {
    attempt += 1;
    lastResult = await sendBrevoEmail(emailPayload);
    if (lastResult?.success) {
      return { ...lastResult, attempts: attempt };
    }
    if (attempt <= maxRetries) {
      await new Promise((r) => setTimeout(r, 250 * attempt));
    }
  }
  return { ...(lastResult || { success: false, error: 'Unknown email error' }), attempts: attempt };
}

async function persistNotificationRecord(record) {
  if (isDbConnected()) {
    await NotificationLog.findOneAndUpdate(
      { notificationId: record.id },
      {
        notificationId: record.id,
        recipientEmail: record.recipientEmail,
        userId: record.userId,
        notificationType: record.notificationType,
        reason: record.reason,
        duration: record.duration,
        appealUrl: record.appealUrl,
        status: record.status,
        attempts: record.attempts,
        provider: record.provider,
        providerMessageId: record.providerMessageId,
        error: record.error,
        fcmSent: record.fcmSent,
        emailSent: record.emailSent,
        sentAt: new Date(record.sentAt),
        expiryTimestamp: new Date(record.expiryTimestamp),
      },
      { upsert: true, returnDocument: 'after' }
    );
  }
  notificationLogsFallback.unshift(record);
  if (notificationLogsFallback.length > 200) notificationLogsFallback.pop();
}

app.post('/api/v1/notifications/send', async (req, res) => {
  const {
    recipientEmail,
    userId,
    notificationType,
    reason,
    duration,
    expiryTimestamp,
    appealUrl,
    fcmToken,
    fcmTopic,
    title,
    body,
    idempotencyKey,
  } = req.body || {};

  if (!recipientEmail || !notificationType) {
    return res.status(400).json({ success: false, message: 'recipientEmail and notificationType are required.' });
  }

  const dedupKey = idempotencyKey || `${recipientEmail}:${notificationType}`;
  const prevDispatch = recentDispatchKeys.get(dedupKey);
  if (prevDispatch && Date.now() - prevDispatch < 5000) {
    return res.status(429).json({
      success: false,
      message: 'Duplicate notification suppressed within 5s deduplication window.',
    });
  }
  recentDispatchKeys.set(dedupKey, Date.now());

  const notifId = `notif_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  let fcmResult = null;
  if (fcmToken || fcmTopic) {
    fcmResult = await dispatchFCM({
      token: fcmToken,
      topic: fcmTopic,
      title: title || 'Hastivo Security Alert',
      body: body || reason || `Security notice regarding your account (${notificationType})`,
      data: { notificationType, userId: userId || '', appealUrl: appealUrl || '' },
    });
  }

  const brevoResult = await dispatchEmailWithRetry({
    to: recipientEmail,
    subject: title || `Hastivo Notification: ${notificationType.replace(/_/g, ' ').toUpperCase()}`,
    htmlContent: `
      <div style="font-family: sans-serif; padding: 20px; line-height: 1.6; color: #111;">
        <h2>${title || 'Hastivo Account Notification'}</h2>
        <p><strong>Notice:</strong> ${body || reason || 'An update has been posted to your account.'}</p>
        <p><strong>Type:</strong> ${notificationType}</p>
        <p><strong>Duration:</strong> ${duration || 'N/A'}</p>
        ${appealUrl ? `<p><a href="${appealUrl}" style="display:inline-block;padding:10px 16px;background:#0066ff;color:#fff;text-decoration:none;border-radius:6px;">Review or Submit Appeal</a></p>` : ''}
        <hr style="margin-top:20px;border:none;border-top:1px solid #ddd;" />
        <p style="font-size:12px;color:#666;">Hastivo Assistive Indian Sign Language Platform</p>
      </div>
    `,
    textContent: `${title || 'Hastivo Notification'}\n${body || reason}\nType: ${notificationType}\nAppeal: ${appealUrl || 'N/A'}`,
  });

  const emailActuallySent = Boolean(brevoResult?.success && !brevoResult?.sandbox);
  const fcmActuallySent = Boolean(fcmResult?.success && !fcmResult?.sandbox);

  let derivedStatus = 'FAILED';
  if (emailActuallySent || fcmActuallySent) {
    derivedStatus = 'SENT';
  } else if (brevoResult?.sandbox) {
    derivedStatus = 'SANDBOX';
  }

  const notificationRecord = {
    id: notifId,
    recipientEmail,
    userId: userId || 'anonymous',
    notificationType,
    reason: reason || 'Community guideline safety policy violation',
    duration: duration || (notificationType.includes('24h') ? '24 Hours' : '7 Days'),
    sentAt: new Date().toISOString(),
    expiryTimestamp: expiryTimestamp || new Date(Date.now() + 86400000).toISOString(),
    appealUrl: appealUrl || 'https://hastivo.isl/help/appeals',
    status: derivedStatus,
    attempts: brevoResult?.attempts || 1,
    provider: process.env.BREVO_API_KEY ? 'Brevo (External API)' : 'Hastivo Direct Mail Dispatcher (Sandbox)',
    providerMessageId: brevoResult?.messageId || null,
    error: brevoResult?.error || null,
    fcmSent: fcmActuallySent,
    emailSent: emailActuallySent,
  };

  await persistNotificationRecord(notificationRecord);

  const httpStatus = derivedStatus === 'FAILED' ? 502 : 201;
  return res.status(httpStatus).json({
    success: derivedStatus !== 'FAILED',
    message:
      derivedStatus === 'SENT'
        ? `Notification sent to ${recipientEmail}.`
        : derivedStatus === 'SANDBOX'
          ? `Notification logged in SANDBOX mode (no external email provider configured).`
          : `Notification delivery failed: ${brevoResult?.error || 'Provider error'}`,
    notification: notificationRecord,
  });
});

app.get('/api/v1/notifications/history', async (req, res) => {
  if (isDbConnected()) {
    const docs = await NotificationLog.find().sort({ createdAt: -1 }).limit(200).lean();
    return res.json({
      success: true,
      source: 'mongodb',
      count: docs.length,
      notifications: docs.map((d) => ({ ...d, id: d.notificationId })),
    });
  }
  return res.json({
    success: true,
    source: 'memory',
    count: notificationLogsFallback.length,
    notifications: notificationLogsFallback,
  });
});

// ══════════════════════════════════════════════════════════════════
// 3. AUTHENTICATED REAL-TIME WEBSOCKET DUPLEX CONVERSATION HUB
// ══════════════════════════════════════════════════════════════════

function getOrCreateRoom(roomId) {
  if (!activeRooms.has(roomId)) {
    activeRooms.set(roomId, {
      roomId,
      participants: new Set(),
      status: 'active',
      createdAt: new Date().toISOString(),
      lastEvent: 'conversation:created',
    });
  }
  return activeRooms.get(roomId);
}

async function syncRoomToDb(room) {
  if (!isDbConnected()) return;
  try {
    const participants = Array.from(room.participants).map((client) => ({
      userId: client.verifiedUserId,
      role: client.verifiedRole,
    }));
    await RealtimeRoom.findOneAndUpdate(
      { roomId: room.roomId },
      {
        roomId: room.roomId,
        status: room.status,
        participants,
        lastEvent: room.lastEvent,
        lastActivityAt: new Date(),
      },
      { upsert: true }
    );
  } catch (err) {
    console.warn('[ROOM-SYNC-WARNING]', err.message);
  }
}

function broadcastToRoom(room, event, payload, senderWs = null) {
  const messageStr = JSON.stringify({
    event,
    timestamp: new Date().toISOString(),
    roomId: room.roomId,
    data: payload,
  });

  room.lastEvent = event;
  for (const client of room.participants) {
    if (client.readyState === WebSocket.OPEN && client !== senderWs) {
      client.send(messageStr);
    }
  }
}

const ALLOWED_ROLES = new Set(['speaker', 'signer', 'observer', 'admin', 'guest']);

wss.on('connection', (ws, req) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const token = url.searchParams.get('token') || bearerToken;

  const verified = verifyJwtToken(token);
  if (!verified) {
    ws.send(
      JSON.stringify({
        event: 'service:error',
        code: 'UNAUTHORIZED',
        error: 'Valid JWT token required for WebSocket connection.',
      })
    );
    ws.close(4001, 'Unauthorized');
    return;
  }

  ws.clientIp = req.socket?.remoteAddress || '127.0.0.1';
  ws.verifiedUserId = String(verified.userId || verified.id || verified.sub || 'usr_authenticated');
  const tokenRole = String(verified.role || 'observer').toLowerCase();
  ws.verifiedRole = ALLOWED_ROLES.has(tokenRole) ? tokenRole : 'observer';
  ws.rateWindowStart = Date.now();
  ws.rateWindowCount = 0;

  let currentRoom = null;

  ws.on('message', (messageBuffer) => {
    // Per-socket rate limit: max 30 messages per 5s window
    const now = Date.now();
    if (now - ws.rateWindowStart > 5000) {
      ws.rateWindowStart = now;
      ws.rateWindowCount = 0;
    }
    ws.rateWindowCount += 1;
    if (ws.rateWindowCount > 30) {
      ws.send(
        JSON.stringify({
          event: 'service:error',
          code: 'RATE_LIMITED',
          error: 'WebSocket message rate limit exceeded.',
        })
      );
      return;
    }

    try {
      const parsed = JSON.parse(messageBuffer.toString());
      if (!parsed || typeof parsed !== 'object' || typeof parsed.event !== 'string') {
        throw new Error('Invalid message envelope: event string required.');
      }

      const { event, roomId = 'global_room', data = {} } = parsed;
      if (typeof roomId !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(roomId)) {
        throw new Error('Invalid roomId format.');
      }

      switch (event) {
        case 'conversation:join':
        case 'conversation:created': {
          currentRoom = getOrCreateRoom(roomId);
          currentRoom.participants.add(ws);
          syncRoomToDb(currentRoom);

          ws.send(
            JSON.stringify({
              event: 'conversation:joined',
              timestamp: new Date().toISOString(),
              roomId,
              data: {
                userId: ws.verifiedUserId,
                role: ws.verifiedRole,
                participantCount: currentRoom.participants.size,
                status: currentRoom.status,
              },
            })
          );

          broadcastToRoom(
            currentRoom,
            'participant:joined',
            {
              userId: ws.verifiedUserId,
              role: ws.verifiedRole,
              participantCount: currentRoom.participants.size,
            },
            ws
          );
          break;
        }

        case 'speech:transcript': {
          if (!currentRoom) {
            throw new Error('Must join a conversation room before sending events.');
          }
          broadcastToRoom(currentRoom, 'speech:transcript', { ...data, senderId: ws.verifiedUserId }, ws);
          broadcastToRoom(currentRoom, 'avatar:sequence', {
            text: data.text,
            speaker: ws.verifiedUserId,
            timestamp: new Date().toISOString(),
          });
          break;
        }

        case 'sign:detected': {
          if (!currentRoom) {
            throw new Error('Must join a conversation room before sending events.');
          }
          broadcastToRoom(currentRoom, 'sign:detected', { ...data, senderId: ws.verifiedUserId }, ws);
          broadcastToRoom(currentRoom, 'caption:updated', {
            gloss: data.gloss || data.label || '',
            confidence: data.confidence !== undefined ? data.confidence : null,
            signer: ws.verifiedUserId,
          });
          break;
        }

        case 'conversation:pause': {
          if (currentRoom) {
            currentRoom.status = 'paused';
            syncRoomToDb(currentRoom);
            broadcastToRoom(currentRoom, 'conversation:paused', { by: ws.verifiedUserId });
          }
          break;
        }

        case 'conversation:resume': {
          if (currentRoom) {
            currentRoom.status = 'active';
            syncRoomToDb(currentRoom);
            broadcastToRoom(currentRoom, 'conversation:resumed', { by: ws.verifiedUserId });
          }
          break;
        }

        case 'conversation:end': {
          if (currentRoom) {
            currentRoom.status = 'ended';
            syncRoomToDb(currentRoom);
            broadcastToRoom(currentRoom, 'conversation:ended', { by: ws.verifiedUserId });
          }
          break;
        }

        default: {
          if (!currentRoom) {
            throw new Error('Must join a conversation room before broadcasting events.');
          }
          broadcastToRoom(currentRoom, event, { ...data, senderId: ws.verifiedUserId }, ws);
        }
      }
    } catch (err) {
      ws.send(
        JSON.stringify({
          event: 'service:error',
          timestamp: new Date().toISOString(),
          error: err.message,
        })
      );
    }
  });

  ws.on('close', () => {
    if (currentRoom) {
      currentRoom.participants.delete(ws);
      if (currentRoom.participants.size === 0) {
        activeRooms.delete(currentRoom.roomId);
      } else {
        syncRoomToDb(currentRoom);
        broadcastToRoom(currentRoom, 'participant:left', {
          userId: ws.verifiedUserId,
          remainingParticipants: currentRoom.participants.size,
        });
      }
    }
  });
});

// ══════════════════════════════════════════════════════════════════
// 4. SECURITY RECOVERY DISPATCH (USES REAL BREVO/SANDBOX STATUS)
// ══════════════════════════════════════════════════════════════════

app.post('/api/v1/notify/dispatch-recovery', async (req, res) => {
  const { email, type = 'password_reset' } = req.body || {};
  if (!email) {
    return res.status(400).json({ success: false, message: 'Recipient email is required.' });
  }

  const brevoResult = await dispatchEmailWithRetry({
    to: email,
    subject: `Hastivo Security Recovery: ${type.replace(/_/g, ' ')}`,
    textContent: `A security recovery action (${type}) was requested for your Hastivo account.`,
  });

  const emailSent = Boolean(brevoResult?.success && !brevoResult?.sandbox);
  const status = emailSent ? 'SENT' : brevoResult?.sandbox ? 'SANDBOX' : 'FAILED';

  const notificationEntry = {
    id: `notif_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    recipientEmail: email,
    userId: 'recovery',
    notificationType: type,
    reason: 'Account security recovery',
    duration: 'N/A',
    status,
    attempts: brevoResult?.attempts || 1,
    provider: process.env.BREVO_API_KEY ? 'Brevo (External API)' : 'Hastivo Direct Mail Dispatcher (Sandbox)',
    providerMessageId: brevoResult?.messageId || null,
    error: brevoResult?.error || null,
    fcmSent: false,
    emailSent,
    sentAt: new Date().toISOString(),
    expiryTimestamp: new Date(Date.now() + 3600000).toISOString(),
  };

  await persistNotificationRecord(notificationEntry);

  return res.status(status === 'FAILED' ? 502 : 200).json({
    success: status !== 'FAILED',
    message:
      status === 'SENT'
        ? `Security notification for ${type} sent.`
        : status === 'SANDBOX'
          ? `Security notification for ${type} recorded in SANDBOX mode.`
          : `Security notification failed: ${brevoResult?.error || 'Unknown error'}`,
    notification: notificationEntry,
  });
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`  ${SERVICE_NAME} Running`);
  console.log(`  HTTP URL:     http://localhost:${PORT}`);
  console.log(`  Health Check: http://localhost:${PORT}/health`);
  console.log(`  WebSocket:    ws://localhost:${PORT}/ws/v1/conversation`);
  console.log(`======================================================\n`);
});

export { app, server, activeRooms };
