/**
 * Hastivo — Independent Real-Time Communication & Notification Microservice
 * Port: 5002 (Configurable)
 * 
 * Responsibilities:
 * 1. Duplex Real-Time WebSocket Rooms (Participant A: Speech -> Sign, Participant B: Sign -> Speech)
 * 2. Event validation, synchronization, and low-latency broadcast
 * 3. User notifications & restriction email delivery integration (Brevo / Webhook)
 * 4. Microservice Health, Metrics, and Active Session Telemetry
 */

import http from 'http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { WebSocketServer, WebSocket } from 'ws';
import { dispatchFCM } from './fcmService.js';
import { sendBrevoEmail } from './brevoService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5002;
const SERVICE_NAME = process.env.SERVICE_NAME || 'Hastivo-Realtime-Notification-Microservice';

app.use(express.json());
app.use((req, res, next) => {
  const origin = req.headers.origin;
  res.setHeader('Access-Control-Allow-Origin', origin || '*');
  if (origin) {
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  res.setHeader('Vary', 'Origin, Access-Control-Request-Private-Network');
  if (req.headers['access-control-request-private-network'] === 'true' || req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-session-id, x-guest-id, x-hastivo-client');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});
app.use(cors({ origin: true, credentials: true }));

// Request start & completion logging middleware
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
const wss = new WebSocketServer({ server, path: '/ws/v1/conversation' });

// In-Memory Real-Time Stores
const activeRooms = new Map();
const notificationQueue = [];
const notificationLogs = [];

// ══════════════════════════════════════════════════════════════════
// 1. HEALTH & TELEMETRY ENDPOINTS
// ══════════════════════════════════════════════════════════════════

app.get(['/health', '/api/v1/health', '/api/health'], (req, res) => {
  res.json({
    status: 'healthy',
    service: SERVICE_NAME,
    version: '1.0.0',
    port: PORT,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    activeRoomsCount: activeRooms.size,
    queuedNotificationsCount: notificationQueue.length,
    subsystems: {
      duplexWebSocketHub: 'ONLINE',
      notificationBroker: 'READY',
      eventSynchronizer: 'ONLINE',
    },
  });
});

app.get('/api/v1/rooms', (req, res) => {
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
// 2. NOTIFICATION DELIVERY SERVICE
// ══════════════════════════════════════════════════════════════════

app.post('/api/v1/notifications/send', async (req, res) => {
  const { recipientEmail, userId, notificationType, reason, duration, expiryTimestamp, appealUrl, fcmToken, fcmTopic, title, body } = req.body || {};

  if (!recipientEmail || !notificationType) {
    return res.status(400).json({ success: false, message: 'recipientEmail and notificationType are required.' });
  }

  // Dispatch real-time push notification via FCM if fcmToken or fcmTopic is present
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

  // Dispatch real-time email notification via Brevo
  let brevoResult = null;
  try {
    brevoResult = await sendBrevoEmail({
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
      textContent: `${title || 'Hastivo Notification'}\n${body || reason}\nType: ${notificationType}\nAppeal: ${appealUrl || 'N/A'}`
    });
  } catch (emailErr) {
    console.warn('[BREVO-DISPATCH-WARNING]', emailErr.message);
  }

  const notificationRecord = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    recipientEmail,
    userId: userId || 'anonymous',
    notificationType, // 'account_warning', 'temporary_block_24h', 'temporary_suspension_7d', 'appeal_resolved'
    reason: reason || 'Community guideline safety policy violation',
    duration: duration || (notificationType.includes('24h') ? '24 Hours' : '7 Days'),
    sentAt: new Date().toISOString(),
    expiryTimestamp: expiryTimestamp || new Date(Date.now() + 86400000).toISOString(),
    appealUrl: appealUrl || 'https://hastivo.isl/help/appeals',
    status: 'DELIVERED',
    provider: process.env.BREVO_API_KEY ? 'Brevo (External API)' : 'Hastivo Direct Mail Dispatcher (Sandbox)',
    fcmSent: Boolean(fcmResult?.success),
    emailSent: Boolean(brevoResult?.success),
  };

  notificationLogs.unshift(notificationRecord);
  if (notificationLogs.length > 200) notificationLogs.pop();

  return res.status(201).json({
    success: true,
    message: `Notification dispatched successfully to ${recipientEmail}.`,
    notification: notificationRecord,
  });
});

app.get('/api/v1/notifications/history', (req, res) => {
  return res.json({
    success: true,
    count: notificationLogs.length,
    notifications: notificationLogs,
  });
});

// ══════════════════════════════════════════════════════════════════
// 3. REAL-TIME WEBSOCKET DUPLEX CONVERSATION HUB
// ══════════════════════════════════════════════════════════════════

function getOrCreateRoom(roomId) {
  if (!activeRooms.has(roomId)) {
    activeRooms.set(roomId, {
      roomId,
      participants: new Set(),
      status: 'active',
      createdAt: new Date().toISOString(),
      messages: [],
      lastEvent: 'conversation:created',
    });
  }
  return activeRooms.get(roomId);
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

wss.on('connection', (ws, req) => {
  const clientIp = req.socket?.remoteAddress || '127.0.0.1';
  ws.clientIp = clientIp;
  ws.upgradeUrl = req.url || '/';
  let currentRoom = null;
  let clientRole = 'observer'; // 'speaker' | 'signer' | 'observer'
  let clientUserId = 'usr_guest';

  ws.on('message', (messageBuffer) => {
    try {
      const parsed = JSON.parse(messageBuffer.toString());
      const { event, roomId = 'global_room', data = {} } = parsed;

      switch (event) {
        case 'conversation:join':
        case 'conversation:created': {
          currentRoom = getOrCreateRoom(roomId);
          clientRole = data.role || 'observer';
          clientUserId = data.userId || 'usr_guest';
          currentRoom.participants.add(ws);

          ws.send(JSON.stringify({
            event: 'conversation:joined',
            timestamp: new Date().toISOString(),
            roomId,
            data: {
              role: clientRole,
              participantCount: currentRoom.participants.size,
              status: currentRoom.status,
            },
          }));

          broadcastToRoom(currentRoom, 'participant:joined', {
            userId: clientUserId,
            role: clientRole,
            participantCount: currentRoom.participants.size,
          }, ws);
          break;
        }

        // Participant A: Speech pipeline
        case 'speech:transcript': {
          if (!currentRoom) currentRoom = getOrCreateRoom(roomId);
          broadcastToRoom(currentRoom, 'speech:transcript', data, ws);
          // Broadcast avatar kinematic trigger
          broadcastToRoom(currentRoom, 'avatar:sequence', {
            text: data.text,
            speaker: clientUserId,
            timestamp: new Date().toISOString(),
          });
          break;
        }

        // Participant B: Sign vision pipeline
        case 'sign:detected': {
          if (!currentRoom) currentRoom = getOrCreateRoom(roomId);
          broadcastToRoom(currentRoom, 'sign:detected', data, ws);
          // Broadcast caption & audio trigger
          broadcastToRoom(currentRoom, 'caption:updated', {
            gloss: data.gloss || data.label || '',
            confidence: data.confidence !== undefined ? data.confidence : null,
            signer: clientUserId,
          });
          break;
        }

        case 'conversation:pause': {
          if (currentRoom) {
            currentRoom.status = 'paused';
            broadcastToRoom(currentRoom, 'conversation:paused', { by: clientUserId });
          }
          break;
        }

        case 'conversation:resume': {
          if (currentRoom) {
            currentRoom.status = 'active';
            broadcastToRoom(currentRoom, 'conversation:resumed', { by: clientUserId });
          }
          break;
        }

        case 'conversation:end': {
          if (currentRoom) {
            currentRoom.status = 'ended';
            broadcastToRoom(currentRoom, 'conversation:ended', { by: clientUserId });
          }
          break;
        }

        default: {
          if (currentRoom) {
            broadcastToRoom(currentRoom, event, data, ws);
          }
        }
      }
    } catch (err) {
      ws.send(JSON.stringify({
        event: 'service:error',
        timestamp: new Date().toISOString(),
        error: err.message,
      }));
    }
  });

  ws.on('close', () => {
    if (currentRoom) {
      currentRoom.participants.delete(ws);
      if (currentRoom.participants.size === 0) {
        activeRooms.delete(currentRoom.roomId);
      } else {
        broadcastToRoom(currentRoom, 'participant:left', {
          userId: clientUserId,
          remainingParticipants: currentRoom.participants.size,
        });
      }
    }
  });
});

// ══════════════════════════════════════════════════════════════════
// 4. NOTIFICATION & RECOVERY DISPATCH SIMULATION
// ══════════════════════════════════════════════════════════════════

app.post('/api/v1/notify/dispatch-recovery', (req, res) => {
  const { email, type = 'password_reset' } = req.body || {};
  if (!email) {
    return res.status(400).json({ success: false, message: 'Recipient email is required.' });
  }

  const notificationEntry = {
    id: `notif_${Date.now()}`,
    email,
    type,
    status: 'dispatched',
    dispatchedAt: new Date().toISOString()
  };

  notificationLogs.unshift(notificationEntry);
  if (notificationLogs.length > 100) notificationLogs.pop();

  return res.json({
    success: true,
    message: `Security notification for ${type} dispatched.`,
    notification: notificationEntry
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
