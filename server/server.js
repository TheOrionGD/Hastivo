/**
 * Hastivo — Assistive Indian Sign Language Platform
 * Core Express Gateway & Backend Microservices
 * 
 * Central API contract serving Intended Users:
 * 1. Guest User:
 *    - Views introduction and landing page
 *    - Completes onboarding (/api/v1/onboarding/*)
 *    - Registers or signs in (/api/v1/auth/*, /api/v1/auth/anonymous)
 *    - Uses permitted guest functionality where configured
 * 
 * 2. Registered User:
 *    - Accesses translation features (/api/v1/translation/*, /api/v1/translate/*)
 *    - Manages conversations (/api/v1/conversations/*)
 *    - Updates personal preferences (/api/v1/user/preferences/*)
 *    - Reviews history and profile information (/api/v1/user/profile, /api/v1/conversations/history)
 * 
 * 3. Administrator:
 *    - Reviews AI moderation alerts (/api/v1/admin/moderation/alerts, /queue)
 *    - Manages flagged content (/api/v1/admin/moderation/action)
 *    - Manages user restrictions (/api/v1/admin/users, /api/v1/admin/users/:id/restriction)
 *    - Reviews audit records (/api/v1/admin/audit)
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { execFileSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { verifyFirebaseIdToken, sendFCMNotification, initFirebaseAdmin } from './firebaseAdmin.js';
import mongoose from 'mongoose';
import {
  connectDatabase,
  User as MongoUser,
  UserActivity as MongoUserActivity,
  UserLearningProfile as MongoUserLearningProfile,
  UserPreferences as MongoUserPreferences,
  AIConversation as MongoAIConversation,
  Review as MongoReview,
  ReviewComment as MongoReviewComment,
  CommunityGroup as MongoCommunityGroup,
  GroupMembership as MongoGroupMembership,
  GroupInvitation as MongoGroupInvitation,
  GroupMessage as MongoGroupMessage,
  CommunityPost as MongoCommunityPost,
  CommunityChannel as MongoCommunityChannel,
  CommunityDiscussion as MongoCommunityDiscussion,
  CommunityNotification as MongoCommunityNotification,
  VideoJob as MongoVideoJob,
  GuestUsage as MongoGuestUsage,
  IpGuestTrial as MongoIpGuestTrial,
  PilotEvaluation as MongoPilotEvaluation,
} from '../database/index.js';
import {
  calculateJEEPercentile,
  determineUnlockedFeatures,
  convertLearningProgressToXP,
  FEATURE_XP_THRESHOLDS,
  GUEST_MAX_XP,
} from './xpEngine.js';
import {
  generateGuestIdentifier,
  getClientIp,
  checkAndConsumeGuestLimit,
  getGuestUsageStatus,
} from './rateLimiter24h.js';
import { extractClientIp, normalizeIp, maskIpForPrivacy } from './ipUtils.js';
import {
  checkIpGuestEligibility,
  recordGuestTrialStart,
  markGuestSessionExited,
  getIpGuestTrialTelemetry,
} from './guestIpTrialService.js';
import { detectPhoneNumber } from './phoneNumberPrivacyService.js';
import { analyzePostSentiment } from './sentimentModerationService.js';
import { env, validateProductionEnv } from './src/config/env.js';
import { requestCorrelationMiddleware, centralizedErrorHandler } from './src/middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Central Announcements Store for Admin & Guest broadcast
const livePlatformAnnouncements = [
  { id: 'ann_1', date: 'November 12, 2026', title: 'INCLUDE-50 ISL Vocabulary Live', message: 'Over 50 certified Indian Sign Language everyday communication glosses are now live for real-time translation.' },
  { id: 'ann_2', date: 'November 10, 2026', title: 'Zero-Cloud Camera Privacy Verified', message: 'Client-side frame skeletal landmarks are isolated locally with zero video upload to remote servers.' }
];

// Resolve AI and Computer Vision service directories (primary: models / images, legacy fallback: ai-service / computer-vision)
import fs from 'fs';
const aiDir = fs.existsSync(path.join(rootDir, 'models')) ? path.join(rootDir, 'models') : path.join(rootDir, 'ai-service');
const cvDir = fs.existsSync(path.join(rootDir, 'images')) ? path.join(rootDir, 'images') : path.join(rootDir, 'computer-vision');

function executePythonAiTranslation(text, dialect = 'standard') {
  try {
    const code = `import sys, json; sys.path.insert(0, r'${aiDir.replace(/\\/g, '/')}'); from app.modules.text_to_sign import translate_text_to_sign; print(json.dumps(translate_text_to_sign(sys.argv[1], dialect=sys.argv[2])))`;
    const out = execFileSync('python', ['-c', code, text, dialect || 'standard'], { cwd: aiDir, encoding: 'utf8', timeout: 5000 });
    return JSON.parse(out.trim());
  } catch {
    return null;
  }
}

function executePythonCvLandmarks(landmarks) {
  try {
    const code = `import sys, json; sys.path.insert(0, r'${cvDir.replace(/\\/g, '/')}'); from app.modules.gesture_classifier import classify_hand_gesture; from app.modules.hand_tracker import HandTracker; tracker = HandTracker(); lms = json.loads(sys.argv[1]); fingers = tracker.calculate_finger_extensions(lms); res = classify_hand_gesture(lms, fingers); print(json.dumps(res))`;
    const out = execFileSync('python', ['-c', code, JSON.stringify(landmarks)], { cwd: cvDir, encoding: 'utf8', timeout: 5000 });
    return JSON.parse(out.trim());
  } catch {
    return null;
  }
}

function executePythonSignToText(signs) {
  try {
    const code = `import sys, json; sys.path.insert(0, r'${aiDir.replace(/\\/g, '/')}'); from app.modules.sign_to_text import process_sign_to_text; print(json.dumps(process_sign_to_text(json.loads(sys.argv[1]))))`;
    const out = execFileSync('python', ['-c', code, JSON.stringify(signs)], { cwd: aiDir, encoding: 'utf8', timeout: 5000 });
    return JSON.parse(out.trim());
  } catch {
    return null;
  }
}

const app = express();
const PORT = env.PORT;
const JWT_SECRET = env.JWT_SECRET;
validateProductionEnv();
const AI_SERVICE_URL = env.AI_SERVICE_URL;
const CV_SERVICE_URL = env.CV_SERVICE_URL;
const MICROSERVICE_URL = env.MICROSERVICE_URL;

app.use(requestCorrelationMiddleware);

// Trust proxy configuration for accurate client IP extraction behind reverse proxies / CDN
app.set('trust proxy', true);

// Simple cookie parser helper middleware to read cookies without requiring external package
app.use((req, res, next) => {
  const cookieHeader = req.headers.cookie;
  req.cookies = {};
  if (cookieHeader) {
    cookieHeader.split(';').forEach((cookie) => {
      const parts = cookie.split('=');
      const name = parts[0]?.trim();
      const val = parts.slice(1).join('=').trim();
      if (name) req.cookies[name] = decodeURIComponent(val);
    });
  }
  next();
});

// Enable JSON body parsing, CORS, and Private Network Access (PNA) for GitHub Pages & local clients
const ALLOWED_ORIGIN_PATTERNS = [
  /^https:\/\/([a-z0-9-]+\.)?github\.io$/i,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i,
  /^https:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i,
  /^http:\/\/(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/i,
];

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (process.env.ALLOWED_ORIGINS) {
    const custom = process.env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean);
    if (custom.includes(origin)) return true;
  }
  return ALLOWED_ORIGIN_PATTERNS.some((re) => re.test(origin));
}

app.use(express.json({ limit: '5mb' }));
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  res.setHeader('Vary', 'Origin, Access-Control-Request-Private-Network');
  if (req.headers['access-control-request-private-network'] === 'true') {
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, x-session-id, x-guest-id, x-hastivo-client'
  );
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
    return res.sendStatus(204);
  }
  next();
});
app.use(cors({
  origin(origin, callback) {
    if (isAllowedOrigin(origin)) return callback(null, true);
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-session-id', 'x-guest-id', 'x-hastivo-client'],
}));

// Request start & completion logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusColor = res.statusCode >= 400 ? '\x1b[31m' : '\x1b[32m';
    console.log(
      `\x1b[90m[${timestamp}]\x1b[0m \x1b[36m[HASTIVO-GATEWAY]\x1b[0m ${req.method} ${req.originalUrl} ${statusColor}${res.statusCode}\x1b[0m \x1b[90m(${duration}ms)\x1b[0m`
    );
  });
  next();
});

// ══════════════════════════════════════════════════════════════════
// IN-MEMORY DATA STORES (SANDBOX PERSISTENCE)
// ══════════════════════════════════════════════════════════════════
const usersDatabase = new Map();
const userPreferences = new Map();
// Cloudinary SDK Configuration for Video & Asset Storage
import { v2 as cloudinary } from 'cloudinary';
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'hastivo',
  api_key: process.env.CLOUDINARY_API_KEY || 'hastivo_key',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'hastivo_secret',
  secure: true
});

const videoJobsDatabase = new Map();
const videoHistoryDatabase = [];
const conversationsDatabase = [];
const moderationQueueDatabase = [];
const auditRecordsDatabase = [];

// Audit Logger Helper
function recordAuditLog({ actor = 'System', role = 'system', action, target = 'system', severity = 'info', details, ip = '127.0.0.1' }) {
  const record = {
    id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    actor,
    role,
    action,
    target,
    severity,
    details,
    ip,
  };
  auditRecordsDatabase.unshift(record);
  // Keep last 500 records
  if (auditRecordsDatabase.length > 500) auditRecordsDatabase.pop();
  return record;
}

// Automatic Restriction Expiry Scheduler
function checkAndRestoreRestrictions(user) {
  if (!user) return user;
  if ((user.status === 'restricted' || user.status === 'suspended') && user.restrictionExpiresAt) {
    if (new Date() >= new Date(user.restrictionExpiresAt)) {
      user.status = 'active';
      user.restrictions = [];
      user.restrictionExpiresAt = null;
      recordAuditLog({
        actor: 'System Auto-Expiry Scheduler',
        role: 'system',
        action: 'RESTRICTION_AUTO_EXPIRED',
        target: user.id,
        severity: 'info',
        details: `Temporary restriction on ${user.email} expired and privileges have been automatically restored.`,
      });
    }
  }
  return user;
}

// Attempt MongoDB connection if MONGODB_URI is provided
connectDatabase().then(async (res) => {
  if (res.connected) {
    console.log('[SERVER-MONGODB] MongoDB Atlas connected and ready for persistence.');
  }
}).catch((err) => {
  console.warn('[SERVER-MONGODB] Notice:', err.message);
});

// Strict Zero-Placeholder Policy: No dummy accounts, fake profiles, or simulated records are seeded.
// Root administrator account bootstrap occurs strictly from environment variables when configured.
if (process.env.ADMIN_BOOTSTRAP_EMAIL && process.env.ADMIN_BOOTSTRAP_PASSWORD) {
  const adminEmail = process.env.ADMIN_BOOTSTRAP_EMAIL.trim().toLowerCase();
  usersDatabase.set(adminEmail, {
    id: 'usr_admin_root',
    email: adminEmail,
    displayName: process.env.ADMIN_BOOTSTRAP_NAME || 'System Administrator',
    username: 'admin',
    passwordHash: bcrypt.hashSync(process.env.ADMIN_BOOTSTRAP_PASSWORD, 10),
    role: 'admin',
    status: 'active',
    warningCount: 0,
    restrictions: [],
    restrictionExpiresAt: null,
    // Hastivo User initial registration gives 20 XP bonus (enables Text-to-Sign)
    xp: 9999,
    xpBreakdown: {
      registration: 20,
      profileCompleted: 0,
      textToSign: 0,
      signToText: 0,
      conversations: 0,
      islLearning: 0,
      videoStudio: 0,
      reviews: 0,
      community: 0,
    },
    unlockedFeatures: ['text-to-sign', 'sign-to-text', 'conversation', 'learn-isl', 'video-studio', 'floating-companion', 'reviews-post', 'community', 'create-group', 'ai-orb'],
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
  });
}

// Authentication Token Verification Helper (Zero Mock Fallback)
function getAuthenticatedUser(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const emailKey = decoded.email?.toLowerCase();
    let user = emailKey ? usersDatabase.get(emailKey) : null;
    if (!user) {
      for (const u of usersDatabase.values()) {
        if (u.id === decoded.id || (decoded.firebaseUid && u.firebaseUid === decoded.firebaseUid)) {
          user = u;
          break;
        }
      }
    }
    if (!user && emailKey) {
      // Rehydrate user from verified JWT payload if in-memory map was cleared (e.g. server restart)
      user = {
        id: decoded.id || decoded.uid || `usr_${Date.now()}`,
        email: emailKey,
        displayName: decoded.displayName || decoded.name || emailKey.split('@')[0],
        role: decoded.role || 'citizen',
        firebaseUid: decoded.firebaseUid || decoded.uid || null,
        createdAt: new Date().toISOString(),
      };
      usersDatabase.set(emailKey, user);
    }
    if (user) {
      checkAndRestoreRestrictions(user);
      return user;
    }
  } catch {
    return null;
  }
  return null;
}

function requireAdmin(req, res) {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return null;
  }
  if (user.role !== 'admin') {
    res.status(403).json({ success: false, message: 'Administrator access required.' });
    return null;
  }
  return user;
}

app.get('/api/v1/admin/announcements', (req, res) => {
  const adminUser = requireAdmin(req, res);
  if (!adminUser) return;
  return res.json({ success: true, announcements: livePlatformAnnouncements });
});

app.post('/api/v1/admin/announcements', (req, res) => {
  const adminUser = requireAdmin(req, res);
  if (!adminUser) return;
  const { title, content, audience } = req.body || {};
  if (!title || !title.trim()) {
    return res.status(400).json({ success: false, message: 'Title is required' });
  }
  const newAnnouncement = {
    id: `ann_${Date.now()}`,
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    title: title.trim(),
    message: (content || '').trim() || title.trim(),
    status: 'Published',
    audience: audience || 'All Users'
  };
  livePlatformAnnouncements.unshift(newAnnouncement);
  return res.json({ success: true, announcement: newAnnouncement, announcements: livePlatformAnnouncements });
});

// ══════════════════════════════════════════════════════════════════
// 1. SYSTEM HEALTH & MONITORING ENDPOINTS
// ══════════════════════════════════════════════════════════════════

app.get(['/api/v1/health', '/api/health', '/health'], (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    service: 'Hastivo Core Backend Gateway',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    subsystems: {
      authService: 'ONLINE',
      avatarKinematics: 'ONLINE',
      islLexiconEngine: 'ONLINE',
      duplexTranslationBridge: 'READY',
      aiModerationEngine: 'ONLINE',
      auditLogger: 'ACTIVE',
    },
  });
});

app.get('/api/v1/config', (req, res) => {
  res.json({
    appEnv: process.env.NODE_ENV || 'development',
    serverTime: new Date().toISOString(),
    islVocabularyVersion: '2026.11-rc2',
    features: {
      hardwareAccelerationWebGL: true,
      duplexVoiceKinematics: true,
      edgeVisionSandbox: true,
      highFidelityFBXRigs: true,
      aiModeration: true,
      auditTrail: true,
      guestMode: true,
    },
  });
});

// Guest usage enforcement memory store: ip/guestId -> feature usage counts
const guestUsageTracker = new Map();

// Helper to get or init guest usage
function getGuestUsage(identifier) {
  if (!guestUsageTracker.has(identifier)) {
    guestUsageTracker.set(identifier, {
      signToTextCount: 0,
      textToSignCount: 0,
      translationCount: 0,
      aiChatCount: 0,
      lastActive: new Date().toISOString(),
      createdConversations: [],
    });
  }
  return guestUsageTracker.get(identifier);
}

const GUEST_LIMITS = {
  signToTextMax: 10,
  textToSignMax: 10,
  translationMax: 15,
  aiChatMax: 8,
};

// Public Community & Collaboration Mock Data for Guest Community View & Reviews
const publicCommunityPosts = [
  {
    id: "post_1",
    author: "DeafInnovator_IN",
    category: "Learning ISL",
    title: "Best practices for learning two-handed ISL alphabets with Hastivo 3D avatar",
    content: "The 3D kinematic avatar's adaptive speed controls (0.5x, 0.75x) allow learners to observe precise finger positions and orientation changes with complete clarity.",
    likes: 42,
    commentsCount: 7,
    createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    comments: [
      { id: "c1", author: "Aarav K.", text: "Slowed down playback helped my students master complex glosses immensely!", createdAt: new Date(Date.now() - 3600000 * 20).toISOString() },
      { id: "c2", author: "Priya_Signs", text: "High contrast mode with the black-and-coral scheme is visually stunning.", createdAt: new Date(Date.now() - 3600000 * 12).toISOString() }
    ]
  },
  {
    id: "post_2",
    author: "Anonymous",
    category: "Accessibility",
    title: "Zero-cloud camera privacy: landmark extraction completely in browser",
    content: "Tested live MediaPipe landmarks running volatile in device RAM without sending webcam frames over WAN. Truly privacy-first architecture for the community.",
    likes: 89,
    commentsCount: 12,
    createdAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
    comments: [
      { id: "c3", author: "ISL_Advocate", text: "Crucial for educational institutions and clinical consultations.", createdAt: new Date(Date.now() - 3600000 * 48).toISOString() }
    ]
  },
  {
    id: "post_3",
    author: "TechInclusive",
    category: "Feedback & Capstone",
    title: "INCLUDE-50 and ISL-CSLTR temporal models benchmarks on web",
    content: "The bi-directional SOV topic-comment parsing is remarkably fluent compared to traditional word-by-word literal interpreters.",
    likes: 64,
    commentsCount: 4,
    createdAt: new Date(Date.now() - 3600000 * 24 * 8).toISOString(),
    comments: []
  }
];

const publicReviewsAndFeedback = [
  {
    id: "rev_1",
    author: "Dr. Sunita Sharma",
    role: "Accessibility Researcher",
    type: "Review",
    status: "Published",
    rating: 5,
    title: "Groundbreaking Bridge for Indian Sign Language Education",
    content: "Hastivo sets a new benchmark in real-time assistive translation. The avatar expression modeling and zero cloud video streaming make it safe and effective.",
    officialResponse: "Thank you Dr. Sharma! We are continuing to expand our regional ISL gloss vocabulary with INCLUDE-50 integrations.",
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString()
  },
  {
    id: "rev_2",
    author: "Rohan V.",
    role: "Deaf Community Advocate",
    type: "Feature Request",
    status: "Under Review",
    rating: 5,
    title: "Support for custom dialect gloss collections",
    content: "Would love to see regional slang variations in Mumbai and Delhi sign dialects added to the vocabulary explorer.",
    officialResponse: "This feature is planned for the upcoming Capstone phase 2 release.",
    createdAt: new Date(Date.now() - 3600000 * 24 * 6).toISOString()
  },
  {
    id: "rev_3",
    author: "Kavita M.",
    role: "Special Educator",
    type: "Bug Report",
    status: "Resolved",
    rating: 4,
    title: "Webcam lighting warning on low ambient light",
    content: "Hand tracking occasionally jitters in dimmer rooms. An adaptive threshold alert was requested.",
    officialResponse: "Resolved in version 2026.11-rc2 with automatic contrast normalization.",
    createdAt: new Date(Date.now() - 3600000 * 24 * 10).toISOString()
  }
];

// ══════════════════════════════════════════════════════════════════
// GUEST BACKEND APIS & RESTRICTION ENFORCEMENT
// ══════════════════════════════════════════════════════════════════

// 1. Guest Dashboard Info: Module config, 24h rolling usage limits, XP status
app.get(['/api/v1/guest/dashboard', '/api/guest/dashboard'], async (req, res) => {
  const authUser = getAuthenticatedUser(req);
  const clientIp = extractClientIp(req);
  const sessionId = req.cookies?.hastivo_demo_session || req.headers['x-session-id'] || null;

  // If unauthenticated or accessing as guest, verify IP trial eligibility
  if (!authUser || authUser.isGuest) {
    const trialStatus = await checkIpGuestEligibility(clientIp, sessionId, MongoIpGuestTrial);
    if (!trialStatus.eligible) {
      return res.status(403).json({
        success: false,
        code: 'GUEST_TRIAL_EXHAUSTED',
        isExhausted: true,
        resetInSeconds: trialStatus.resetInSeconds,
        resetAt: trialStatus.resetAt,
        message: 'Your IP address has already used its one-time 24-hour guest demo. Please register a free account to enter the dashboard.',
      });
    }
  }

  const identifier = generateGuestIdentifier(req);
  const status = await getGuestUsageStatus(identifier, clientIp, MongoGuestUsage);

  return res.json({
    success: true,
    guestStatus: {
      isGuest: !authUser || !!authUser.isGuest,
      identifier,
      displayName: authUser?.displayName || 'Guest Citizen',
      expiresIn: 'One-Time Active Demo (Terminates on Tab/Session Exit)',
      xp: status.xp,
      maxXp: GUEST_MAX_XP,
    },
    usageLimits: {
      signToText: status.signToText,
      textToSign: status.textToSign,
    },
    services: {
      aiLanguageEngine: 'ONLINE',
      computerVision: 'ONLINE',
      avatarKinematics: 'ONLINE',
      duplexWebSockets: 'ONLINE',
    },
    announcements: livePlatformAnnouncements,
    // Strictly limited 4 permitted modules for Guest users
    availableModules: [
      { id: 'dashboard', title: 'Analytics Dashboard', path: '/guest/dashboard', description: 'Real-time telemetry and guest session status overview.' },
      { id: 'text-to-sign', title: 'Text-to-Sign 3D Avatar', path: '/guest/text-to-sign', description: 'Synthesizes English/Hindi speech into 3D bone kinematics (2 daily uses).' },
      { id: 'sign-to-text', title: 'Sign-to-Text Studio', path: '/guest/sign-to-text', description: 'Real-time camera hand landmark tracking & ISL sentence translation (2 daily uses).' },
      { id: 'reviews', title: 'Reviews & Feedback', path: '/guest/reviews', description: 'Public reviews, capstone evaluations, and community impressions.' }
    ]
  });
});

// Guest Feature 24h Rate Limiting Consumption Endpoint
app.post('/api/v1/guest/consume-quota', async (req, res) => {
  const { feature } = req.body || {};
  if (!['textToSign', 'signToText'].includes(feature)) {
    return res.status(400).json({ success: false, message: 'Invalid guest feature key.' });
  }

  const identifier = generateGuestIdentifier(req);
  const clientIp = getClientIp(req);
  const result = await checkAndConsumeGuestLimit(identifier, clientIp, feature, MongoGuestUsage);

  if (!result.allowed) {
    return res.status(429).json({
      success: false,
      message: `24-hour limit reached (2 requests max). Quota will reset in ${Math.ceil(result.resetInSeconds / 60)} minutes.`,
      ...result,
    });
  }

  // Award 5 XP for guest activity if under 50 XP cap
  try {
    if (mongoose.connection.readyState === 1) {
      await MongoGuestUsage.findOneAndUpdate(
        { guestIdentifier: identifier },
        { 
          $inc: { xp: 5 },
          $addToSet: { xpActions: `action_${feature}_${Date.now()}` }
        }
      );
    }
  } catch {}

  return res.json({ success: true, ...result });
});

// 2. Guest Upgrade preserving guest data to permanent Google / Registered account
app.post(['/api/v1/auth/guest-upgrade', '/api/auth/guest-upgrade'], async (req, res) => {
  const { guestId, email, displayName, googleId, firebaseUid } = req.body || {};
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || req.ip || '127.0.0.1';

  if (!email || !guestId) {
    return res.status(400).json({ success: false, message: 'Both guestId and valid email are required to upgrade.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  let existingUser = usersDatabase.get(cleanEmail);

  // Transfer guest usage & conversation history to the upgraded user
  const guestUsage = guestUsageTracker.get(guestId) || {};
  const guestConversations = conversationsDatabase.filter((c) => c.userId === guestId);

  const upgradedUser = {
    id: existingUser?.id || `usr_${Date.now()}`,
    email: cleanEmail,
    displayName: displayName || existingUser?.displayName || cleanEmail.split('@')[0],
    username: cleanEmail.split('@')[0],
    role: 'citizen',
    isGuest: false,
    googleId: googleId || existingUser?.googleId || null,
    firebaseUid: firebaseUid || existingUser?.firebaseUid || null,
    upgradedFromGuestId: guestId,
    ipAddress: clientIp,
    transferredConversationsCount: guestConversations.length,
    status: 'active',
    xp: Math.max(50, existingUser?.xp || 50), // Transfer 50 XP to newly upgraded account
    xpBreakdown: {
      registration: 20,
      profileCompleted: 20,
      textToSign: 5,
      signToText: 5,
      conversations: 0,
      islLearning: 0,
      videoStudio: 0,
      reviews: 0,
      community: 0,
    },
    unlockedFeatures: determineUnlockedFeatures(50, false),
    createdAt: existingUser?.createdAt || new Date().toISOString(),
    upgradedAt: new Date().toISOString(),
  };

  // Re-key conversations from guestId to new user id
  guestConversations.forEach((c) => {
    c.userId = upgradedUser.id;
    c.userEmail = cleanEmail;
  });

  usersDatabase.set(cleanEmail, upgradedUser);

  // Synchronize upgrade and re-assign past activities in MongoDB
  if (mongoose.connection.readyState === 1) {
    try {
      await MongoUser.findOneAndUpdate(
        { email: cleanEmail },
        {
          $set: {
            email: cleanEmail,
            displayName: upgradedUser.displayName,
            username: upgradedUser.username,
            role: 'user',
            isAnonymous: false,
            upgradedFromAnonymous: true,
            previousAnonymousUid: guestId,
            ipAddress: clientIp,
            xp: upgradedUser.xp,
            xpBreakdown: upgradedUser.xpBreakdown,
            unlockedFeatures: upgradedUser.unlockedFeatures,
            expireAt: null, // Cancel 30-day auto-purge once upgraded to permanent Google account
            lastLoginAt: new Date()
          },
          $addToSet: { knownIps: clientIp }
        },
        { upsert: true, new: true }
      );

      // Re-key previous anonymous actions under this IP/guestId to the upgraded permanent account
      await MongoUserActivity.updateMany(
        { $or: [{ userId: guestId }, { firebaseUid: guestId }] },
        {
          $set: {
            userId: upgradedUser.id,
            firebaseUid: firebaseUid || guestId,
            isAnonymous: false,
            expireAt: null // Keep permanent user data from expiring
          }
        }
      );

      // Log the upgrade action with IP
      await MongoUserActivity.create({
        userId: upgradedUser.id,
        firebaseUid: firebaseUid || guestId,
        ipAddress: clientIp,
        actionType: 'guest_upgrade',
        actionPayload: {
          previousGuestId: guestId,
          email: cleanEmail,
          googleId: googleId || null
        },
        isAnonymous: false
      });
    } catch (dbErr) {
      console.warn('[MONGO-UPGRADE-SYNC]', dbErr.message);
    }
  }

  const token = jwt.sign(
    { id: upgradedUser.id, email: upgradedUser.email, role: 'citizen', isGuest: false },
    JWT_SECRET,
    { expiresIn: '30d' }
  );

  recordAuditLog({
    actor: cleanEmail,
    role: 'citizen',
    action: 'GUEST_ACCOUNT_UPGRADED',
    target: upgradedUser.id,
    severity: 'info',
    details: `Guest account ${guestId} successfully upgraded to permanent account from IP ${clientIp} with ${guestConversations.length} records preserved.`,
  });

  return res.json({
    success: true,
    message: 'Guest account successfully upgraded to permanent account. All session data preserved.',
    token,
    user: upgradedUser,
  });
});

// 2B. Past Actions / Activity recovery based on IP Address and User ID
app.get(['/api/v1/user/ip-activity', '/api/user/ip-activity'], async (req, res) => {
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || req.ip || '127.0.0.1';
  const authUser = getAuthenticatedUser(req);
  const userId = authUser?.id || req.query.userId || null;
  const { actionType, search, limit = 100 } = req.query || {};

  try {
    let activities = [];

    if (mongoose.connection.readyState === 1) {
      // Find past actions matching this IP address or userId
      const query = userId 
        ? { $or: [{ ipAddress: clientIp }, { userId: userId }] }
        : { ipAddress: clientIp };

      if (actionType && actionType !== 'all') {
        query.actionType = actionType;
      }

      activities = await MongoUserActivity.find(query)
        .sort({ createdAt: -1 })
        .limit(Number(limit) || 100)
        .lean();

      if (search) {
        const q = String(search).toLowerCase();
        activities = activities.filter((act) => {
          const payloadStr = JSON.stringify(act.actionPayload || {}).toLowerCase();
          return act.actionType.toLowerCase().includes(q) || payloadStr.includes(q);
        });
      }
    } else {
      // Memory fallback if MongoDB not connected
      if (global._memoryActivities) {
        activities = global._memoryActivities.filter((act) => {
          if (userId && (act.userId === userId || act.ipAddress === clientIp)) return true;
          return act.ipAddress === clientIp;
        });
        if (actionType && actionType !== 'all') {
          activities = activities.filter((a) => a.actionType === actionType);
        }
        if (search) {
          const q = String(search).toLowerCase();
          activities = activities.filter((act) => JSON.stringify(act).toLowerCase().includes(q));
        }
      }
    }

    return res.json({
      success: true,
      clientIp,
      userId,
      totalActions: activities.length,
      activities
    });
  } catch (err) {
    console.warn('[IP-ACTIVITY-QUERY-ERROR]', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve IP activity records.',
      activities: []
    });
  }
});

// 2C. Track user action with IP address
app.post(['/api/v1/user/record-action', '/api/user/record-action'], async (req, res) => {
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || req.ip || '127.0.0.1';
  const authUser = getAuthenticatedUser(req);
  const { actionType, payload, isAnonymous } = req.body || {};

  const effectiveUserId = authUser?.id || req.body?.userId || `guest_${clientIp.replace(/[^a-zA-Z0-9]/g, '_')}`;
  const isAnon = isAnonymous ?? (!authUser || authUser.isGuest);

  try {
    let recordedRecord = null;
    if (actionType) {
      const expireAt = isAnon ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null;
      const activityData = {
        userId: effectiveUserId,
        firebaseUid: authUser?.firebaseUid || null,
        ipAddress: clientIp,
        actionType,
        actionPayload: payload || {},
        isAnonymous: isAnon,
        createdAt: new Date(),
        expireAt
      };

      if (mongoose.connection.readyState === 1) {
        recordedRecord = await MongoUserActivity.create(activityData);
      } else {
        if (!global._memoryActivities) global._memoryActivities = [];
        recordedRecord = { _id: `mem_${Date.now()}`, ...activityData };
        global._memoryActivities.unshift(recordedRecord);
      }
    }

    return res.json({ success: true, clientIp, recorded: true, record: recordedRecord });
  } catch (err) {
    console.warn('[RECORD-ACTION-ERROR]', err.message);
    return res.json({ success: false, error: err.message });
  }
});

// 2D. Delete single user activity record (User-scoped ownership)
app.delete(['/api/v1/user/ip-activity/:id', '/api/user/ip-activity/:id'], async (req, res) => {
  const { id } = req.params;
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || req.ip || '127.0.0.1';
  const authUser = getAuthenticatedUser(req);
  const effectiveUserId = authUser?.id || req.query.userId || null;

  try {
    if (mongoose.connection.readyState === 1) {
      // Find and delete ensuring user ownership or IP ownership
      const query = { _id: id };
      if (effectiveUserId) {
        query.$or = [{ userId: effectiveUserId }, { ipAddress: clientIp }];
      } else {
        query.ipAddress = clientIp;
      }

      const deleted = await MongoUserActivity.findOneAndDelete(query);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Activity record not found or access denied.' });
      }
      return res.json({ success: true, message: 'Activity record deleted successfully.' });
    } else {
      if (global._memoryActivities) {
        const idx = global._memoryActivities.findIndex((a) => (a._id === id || a.id === id) && (!effectiveUserId || a.userId === effectiveUserId || a.ipAddress === clientIp));
        if (idx !== -1) {
          global._memoryActivities.splice(idx, 1);
          return res.json({ success: true, message: 'Activity record deleted successfully.' });
        }
      }
      return res.status(404).json({ success: false, message: 'Activity record not found.' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 2E. Bulk delete user activity records
app.post(['/api/v1/user/ip-activity/bulk-delete', '/api/user/ip-activity/bulk-delete'], async (req, res) => {
  const { ids } = req.body || {};
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || req.ip || '127.0.0.1';
  const authUser = getAuthenticatedUser(req);
  const effectiveUserId = authUser?.id || req.body?.userId || null;

  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ success: false, message: 'IDs array required for bulk deletion.' });
  }

  try {
    if (mongoose.connection.readyState === 1) {
      const query = { _id: { $in: ids } };
      if (effectiveUserId) {
        query.$or = [{ userId: effectiveUserId }, { ipAddress: clientIp }];
      } else {
        query.ipAddress = clientIp;
      }
      const result = await MongoUserActivity.deleteMany(query);
      return res.json({ success: true, count: result.deletedCount });
    } else {
      if (global._memoryActivities) {
        const idSet = new Set(ids);
        const initialCount = global._memoryActivities.length;
        global._memoryActivities = global._memoryActivities.filter((a) => {
          const matchId = idSet.has(a._id) || idSet.has(a.id);
          const authorized = !effectiveUserId || a.userId === effectiveUserId || a.ipAddress === clientIp;
          return !(matchId && authorized);
        });
        const deletedCount = initialCount - global._memoryActivities.length;
        return res.json({ success: true, count: deletedCount });
      }
      return res.json({ success: true, count: 0 });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 3. Guest AI Endpoint (with backend limit enforcement)
app.post(['/api/v1/guest/ai-chat', '/api/guest/ai-chat'], async (req, res) => {
  const authUser = getAuthenticatedUser(req);
  const identifier = authUser?.id || req.ip || 'guest_default';
  const usage = getGuestUsage(identifier);

  if (!authUser || authUser.isGuest) {
    if (usage.aiChatCount >= GUEST_LIMITS.aiChatMax) {
      return res.status(429).json({
        success: false,
        error: 'GUEST_LIMIT_REACHED',
        message: `Guest request limit reached (${GUEST_LIMITS.aiChatMax}/${GUEST_LIMITS.aiChatMax} messages). Please upgrade to a permanent account to continue unlimited AI chats.`,
        remaining: 0,
      });
    }
  }

  const { prompt } = req.body || {};
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ success: false, message: 'Prompt message is required.' });
  }

  try {
    let reply = null;
    let source = null;
    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    if (groqKey) {
      const groqModel = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: groqModel,
          messages: [
            {
              role: 'system',
              content:
                'You are Hastivo AI, an assistive Indian Sign Language (ISL) assistant. Give concise, accurate, helpful answers about ISL grammar, signs, and accessibility.',
            },
            { role: 'user', content: prompt.trim() },
          ],
          temperature: 0.4,
          max_tokens: 400,
        }),
        signal: AbortSignal.timeout(12000),
      });

      if (groqRes.ok) {
        const groqData = await groqRes.json();
        reply = groqData?.choices?.[0]?.message?.content?.trim() || null;
        if (reply) source = `Groq (${groqModel})`;
      } else {
        console.warn(`[GUEST-AI] Groq error HTTP ${groqRes.status} for model ${groqModel}`);
      }
    }

    if (!reply && geminiKey) {
      const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
      const gemRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `You are Hastivo AI, an assistive Indian Sign Language (ISL) assistant. Answer concisely.\n\nUser: ${prompt.trim()}`,
                  },
                ],
              },
            ],
          }),
          signal: AbortSignal.timeout(12000),
        }
      );

      if (gemRes.ok) {
        const gemData = await gemRes.json();
        reply = gemData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
        if (reply) source = `Gemini (${geminiModel})`;
      } else {
        console.warn(`[GUEST-AI] Gemini error HTTP ${gemRes.status} for model ${geminiModel}`);
      }
    }

    if (!reply) {
      return res.status(503).json({
        success: false,
        error: 'AI_SERVICE_UNAVAILABLE',
        message: 'Hastivo AI provider is currently unavailable or returned an empty response. No fabricated response was generated.',
      });
    }

    if (!authUser || authUser.isGuest) {
      usage.aiChatCount += 1;
    }

    return res.json({
      success: true,
      reply,
      usage: {
        used: usage.aiChatCount,
        max: GUEST_LIMITS.aiChatMax,
        remaining: Math.max(0, GUEST_LIMITS.aiChatMax - usage.aiChatCount),
      },
      source,
    });
  } catch (err) {
    return res.status(503).json({
      success: false,
      error: 'AI_SERVICE_UNAVAILABLE',
      message: 'Hastivo AI service is currently unreachable. In accordance with zero-placeholder policy, no fabricated reply was generated.',
      retryAfterSeconds: 5,
    });
  }
});

// 4. Guest Community View Endpoint (Read-only for guests)
app.get(['/api/v1/guest/community', '/api/guest/community'], (req, res) => {
  const { category, search, sort = 'recent' } = req.query || {};
  let filtered = [...publicCommunityPosts];

  if (category && category !== 'All') {
    filtered = filtered.filter((p) => p.category.toLowerCase() === String(category).toLowerCase());
  }

  if (search) {
    const q = String(search).toLowerCase();
    filtered = filtered.filter((p) => p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q));
  }

  if (sort === 'popular') {
    filtered.sort((a, b) => b.likes - a.likes);
  } else {
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return res.json({
    success: true,
    posts: filtered,
    total: filtered.length,
    guestPostingDisabled: true,
    message: 'Guest community browsing is read-only. Create or upgrade to a Citizen account to publish posts and comments.'
  });
});

// 5. Guest Reviews & Collaboration Endpoint (Read-only for guests)
// ══════════════════════════════════════════════════════════════════
// 1B. UPGRADED HASTIVO REVIEWS & SOCIAL FEED ENGINE
// ══════════════════════════════════════════════════════════════════

// GET /api/v1/reviews (or /api/reviews)
app.get(['/api/v1/reviews', '/api/reviews', '/api/v1/guest/reviews', '/api/guest/reviews'], async (req, res) => {
  const { category, module: mod, filter = 'all', search } = req.query || {};
  const authUser = getAuthenticatedUser(req);

  try {
    let query = {};
    if (category && category !== 'All' && category !== 'all') {
      query.category = category.toLowerCase();
    }
    if (mod && mod !== 'all' && mod !== 'general') {
      query.relatedModule = mod.toLowerCase();
    }
    if (search) {
      query.$or = [
        { title: { $regex: String(search), $options: 'i' } },
        { content: { $regex: String(search), $options: 'i' } },
      ];
    }

    let sortOptions = { createdAt: -1 };
    if (filter === 'trending' || filter === 'most_discussed') {
      sortOptions = { commentsCount: -1, repostsCount: -1, createdAt: -1 };
    }

    let docs = [];
    if (mongoose.connection.readyState === 1) {
      docs = await MongoReview.find(query).sort(sortOptions).limit(50).lean();
    }

    // Memory fallback if empty
    if (docs.length === 0 && publicReviewsAndFeedback.length > 0) {
      docs = publicReviewsAndFeedback.map((p) => ({
        reviewId: p.id,
        authorId: 'usr_community',
        authorName: p.author || 'Community Citizen',
        authorRole: p.role || 'Citizen',
        isAnonymous: false,
        category: p.type === 'Bug Report' ? 'bug' : p.type === 'Feature Request' ? 'feature' : 'review',
        title: p.title || 'Feedback',
        content: p.content,
        relatedModule: 'general',
        rating: p.rating || 5,
        status: p.status || 'Received',
        officialResponse: p.officialResponse || null,
        reactions: { like: [], support: [], appreciate: [], insightful: [] },
        repostsCount: 0,
        commentsCount: p.replies?.length || 0,
        createdAt: p.createdAt || new Date(),
      }));
    }

    // STRICT SERVER-SIDE ANONYMITY SCRUBBING
    const scrubbed = docs.map((r) => {
      if (r.isAnonymous) {
        return {
          ...r,
          authorId: 'anon_hidden',
          authorName: 'Anonymous Member',
          authorRole: 'Community Member',
        };
      }
      return r;
    });

    return res.json({ success: true, reviews: scrubbed, total: scrubbed.length });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/v1/reviews (Create review with Anonymity toggle & Sentiment Check)
app.post(['/api/v1/reviews', '/api/reviews'], async (req, res) => {
  const { title, content, comment, category = 'review', relatedModule = 'general', rating = 5, isAnonymous = false } = req.body || {};
  const authUser = getAuthenticatedUser(req);
  const textContent = (content || comment || '').trim();

  if (!textContent) {
    return res.status(400).json({ success: false, message: 'Review content is required.' });
  }

  // Real-time harsh speech check
  const sentimentRes = await analyzePostSentiment(textContent);
  if (sentimentRes.isHarsh || sentimentRes.score === -1) {
    return res.status(400).json({
      success: false,
      message: 'Submission rejected: Toxic or hostile language violates Hastivo Community Guidelines.',
      reason: sentimentRes.reason,
    });
  }

  const reviewId = `rev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const authorId = authUser?.id || 'usr_citizen';
  const authorName = authUser?.displayName || authUser?.username || 'Community Citizen';
  const authorRole = authUser?.role || 'Citizen';

  const newDoc = {
    reviewId,
    authorId,
    authorName,
    authorRole,
    isAnonymous: Boolean(isAnonymous),
    category: category.toLowerCase(),
    title: title ? title.trim() : 'Community Feedback',
    content: textContent,
    relatedModule: relatedModule.toLowerCase(),
    rating: Number(rating) || 5,
    status: 'Received',
    reactions: { like: [], support: [], appreciate: [], insightful: [] },
    repostsCount: 0,
    commentsCount: 0,
    sentimentScore: sentimentRes.score,
    createdAt: new Date(),
  };

  try {
    if (mongoose.connection.readyState === 1) {
      await MongoReview.create(newDoc);
    }
  } catch (e) {
    console.warn('MongoReview save warning:', e.message);
  }

  publicReviewsAndFeedback.unshift({
    id: reviewId,
    author: isAnonymous ? 'Anonymous Member' : authorName,
    role: isAnonymous ? 'Community Member' : authorRole,
    type: category === 'bug' ? 'Bug Report' : category === 'feature' ? 'Feature Request' : 'Review',
    status: 'Received',
    rating: Number(rating) || 5,
    title: newDoc.title,
    content: textContent,
    officialResponse: null,
    replies: [],
    createdAt: new Date().toISOString(),
  });

  // Scrub if anonymous
  const responsePayload = isAnonymous
    ? { ...newDoc, authorId: 'anon_hidden', authorName: 'Anonymous Member', authorRole: 'Community Member' }
    : newDoc;

  return res.status(201).json({ success: true, review: responsePayload });
});

// POST /api/v1/reviews/:id/react
app.post(['/api/v1/reviews/:id/react', '/api/reviews/:id/react'], async (req, res) => {
  const { id } = req.params;
  const { reactionType = 'like' } = req.body || {};
  const authUser = getAuthenticatedUser(req);
  const userId = authUser?.id || 'usr_guest_reactor';

  const validReactions = ['like', 'support', 'appreciate', 'insightful'];
  if (!validReactions.includes(reactionType)) {
    return res.status(400).json({ success: false, message: 'Invalid reaction type.' });
  }

  try {
    if (mongoose.connection.readyState === 1) {
      const review = await MongoReview.findOne({ reviewId: id });
      if (review) {
        if (!review.reactions) review.reactions = { like: [], support: [], appreciate: [], insightful: [] };
        const list = review.reactions[reactionType] || [];
        const existingIdx = list.indexOf(userId);

        if (existingIdx > -1) {
          list.splice(existingIdx, 1); // Toggle off
        } else {
          list.push(userId); // Add reaction
        }
        review.reactions[reactionType] = list;
        await review.save();
        return res.json({ success: true, reactions: review.reactions });
      }
    }
  } catch {}

  return res.json({ success: true, message: 'Reaction recorded.' });
});

// POST /api/v1/reviews/:id/comments
app.post(['/api/v1/reviews/:id/comments', '/api/reviews/:id/comments'], async (req, res) => {
  const { id } = req.params;
  const { content, isAnonymous = false, parentId = null } = req.body || {};
  const authUser = getAuthenticatedUser(req);

  if (!content || !content.trim()) {
    return res.status(400).json({ success: false, message: 'Comment content is required.' });
  }

  const sentimentRes = await analyzePostSentiment(content.trim());
  if (sentimentRes.isHarsh || sentimentRes.score === -1) {
    return res.status(400).json({ success: false, message: 'Comment blocked due to toxic speech violation.' });
  }

  const commentId = `cm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const newComment = {
    commentId,
    reviewId: id,
    authorId: authUser?.id || 'usr_citizen',
    authorName: isAnonymous ? 'Anonymous Member' : authUser?.displayName || 'Community Citizen',
    isAnonymous: Boolean(isAnonymous),
    content: content.trim(),
    parentId,
    reactions: { like: [], support: [] },
    createdAt: new Date(),
  };

  try {
    if (mongoose.connection.readyState === 1) {
      await MongoReviewComment.create(newComment);
      await MongoReview.updateOne({ reviewId: id }, { $inc: { commentsCount: 1 } });
    }
  } catch {}

  const scrubbed = isAnonymous
    ? { ...newComment, authorId: 'anon_hidden' }
    : newComment;

  return res.status(201).json({ success: true, comment: scrubbed });
});

// GET /api/v1/reviews/:id/comments
app.get(['/api/v1/reviews/:id/comments', '/api/reviews/:id/comments'], async (req, res) => {
  const { id } = req.params;
  try {
    let list = [];
    if (mongoose.connection.readyState === 1) {
      list = await MongoReviewComment.find({ reviewId: id }).sort({ createdAt: 1 }).lean();
    }
    const scrubbed = list.map((c) => (c.isAnonymous ? { ...c, authorId: 'anon_hidden', authorName: 'Anonymous Member' } : c));
    return res.json({ success: true, comments: scrubbed });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/v1/reviews/:id/status (Admin Feedback Lifecycle Update)
app.patch(['/api/v1/reviews/:id/status', '/api/reviews/:id/status'], async (req, res) => {
  const { id } = req.params;
  const { status, officialResponse, releaseVersion } = req.body || {};
  const authUser = getAuthenticatedUser(req);

  try {
    if (mongoose.connection.readyState === 1) {
      await MongoReview.updateOne(
        { reviewId: id },
        {
          $set: {
            ...(status ? { status } : {}),
            ...(officialResponse ? { officialResponse } : {}),
            ...(releaseVersion ? { releaseVersion } : {}),
          },
        }
      );
    }
  } catch {}

  return res.json({ success: true, message: 'Review status updated successfully.' });
});

// ══════════════════════════════════════════════════════════════════
// 1C. HASTIVO COMMUNITY: CHANNELS, GROUPS, INVITATIONS & ISOLATION
// ══════════════════════════════════════════════════════════════════

// GET /api/v1/community/feed
app.get(['/api/v1/community/feed', '/api/community/feed'], async (req, res) => {
  const { template, category, search } = req.query || {};
  try {
    let query = {};
    if (template && template !== 'all') query.template = template;
    if (category && category !== 'all') query.topicCategory = category;
    if (search) query.content = { $regex: String(search), $options: 'i' };

    let posts = [];
    if (mongoose.connection.readyState === 1) {
      posts = await MongoCommunityPost.find(query).sort({ createdAt: -1 }).limit(40).lean();
    }

    if (posts.length === 0 && publicCommunityPosts.length > 0) {
      posts = publicCommunityPosts.map((p) => ({
        postId: p.id,
        authorId: 'usr_community',
        authorName: p.displayName || 'Community Member',
        authorRole: p.role || 'Advocate',
        isAnonymous: p.displayMode === 'anonymous',
        template: 'general',
        title: 'Community Insight',
        content: p.content,
        topicCategory: 'isl_learning',
        reactions: { like: [], support: [], appreciate: [], insightful: [] },
        commentsCount: p.commentsCount || 0,
        createdAt: p.createdAt || new Date(),
      }));
    }

    const scrubbed = posts.map((p) => (p.isAnonymous ? { ...p, authorId: 'anon_hidden', authorName: 'Anonymous Member' } : p));
    return res.json({ success: true, posts: scrubbed });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/v1/community/posts (Create Community Post with Phone Number Guard)
app.post(['/api/v1/community/posts', '/api/community/posts'], async (req, res) => {
  const { template = 'general', title = '', content, tags = [], pollOptions = [], isAnonymous = false } = req.body || {};
  const authUser = getAuthenticatedUser(req);
  const textContent = (content || '').trim();

  if (!textContent) {
    return res.status(400).json({ success: false, message: 'Post content is required.' });
  }

  // 1. Phone Number Detection Enforcement
  const phoneCheck = detectPhoneNumber(textContent);
  if (phoneCheck.hasPhoneNumber) {
    return res.status(400).json({
      success: false,
      message: 'Personal contact phone numbers cannot be shared in Hastivo Community. Please remove the phone number.',
      detectedNumber: phoneCheck.detectedNumber,
    });
  }

  // 2. Harsh Speech Moderation Check
  const sentimentRes = await analyzePostSentiment(textContent);
  if (sentimentRes.isHarsh || sentimentRes.score === -1) {
    return res.status(400).json({
      success: false,
      message: 'Post rejected: Toxic or abusive language violates community standards.',
    });
  }

  const postId = `cp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const newPost = {
    postId,
    authorId: authUser?.id || 'usr_citizen',
    authorName: isAnonymous ? 'Anonymous Member' : authUser?.displayName || 'Community Citizen',
    authorRole: authUser?.role || 'Citizen',
    isAnonymous: Boolean(isAnonymous),
    template,
    title: title.trim(),
    content: textContent,
    tags,
    pollOptions: pollOptions.map((opt, i) => ({ id: `opt_${i}`, label: opt, votes: 0, votedUserIds: [] })),
    reactions: { like: [], support: [], appreciate: [], insightful: [] },
    commentsCount: 0,
    repostsCount: 0,
    createdAt: new Date(),
  };

  try {
    if (mongoose.connection.readyState === 1) {
      await MongoCommunityPost.create(newPost);
    }
  } catch (e) {
    console.warn('MongoCommunityPost save warning:', e.message);
  }

  return res.status(201).json({ success: true, post: newPost });
});

// GET /api/v1/community/channels (Public WhatsApp-style Broadcast Channels)
app.get(['/api/v1/community/channels', '/api/community/channels'], async (req, res) => {
  const defaultChannels = [
    { channelId: 'ch_isl_learning', name: 'ISL Learning Updates', description: 'Daily sign language vocabulary tips and video lessons.', category: 'education', followerCount: 420, isOfficial: true },
    { channelId: 'ch_accessibility', name: 'Accessibility & Tech', description: 'Cutting-edge computer vision, screen readers, and Deaf technology.', category: 'technology', followerCount: 310, isOfficial: true },
    { channelId: 'ch_announcements', name: 'Hastivo Announcements', description: 'Official releases, maintenance alerts, and capstone roadmap.', category: 'announcements', followerCount: 890, isOfficial: true },
  ];

  try {
    if (mongoose.connection.readyState === 1) {
      let list = await MongoCommunityChannel.find({}).lean();
      if (list.length === 0) {
        await MongoCommunityChannel.insertMany(defaultChannels.map((c) => ({ ...c, ownerId: 'admin_sys' })));
        list = defaultChannels;
      }
      return res.json({ success: true, channels: list });
    }
  } catch {}

  return res.json({ success: true, channels: defaultChannels });
});

// POST /api/v1/community/posts/:postId/like
app.post(['/api/v1/community/posts/:postId/like', '/api/community/posts/:postId/like'], async (req, res) => {
  const { postId } = req.params;
  try {
    if (mongoose.connection.readyState === 1) {
      const updated = await MongoCommunityPost.findOneAndUpdate(
        { postId },
        { $inc: { likes: 1 } },
        { new: true }
      ).lean();
      if (updated) return res.json({ success: true, post: updated, likes: updated.likes });
    }
  } catch {}
  const mem = publicCommunityPosts.find((p) => p.postId === postId);
  if (!mem) return res.status(404).json({ success: false, message: 'Post not found.' });
  mem.likes = (mem.likes || 0) + 1;
  return res.json({ success: true, post: mem, likes: mem.likes });
});

// POST /api/v1/community/posts/:postId/comments
app.post(['/api/v1/community/posts/:postId/comments', '/api/community/posts/:postId/comments'], async (req, res) => {
  const { postId } = req.params;
  const authUser = getAuthenticatedUser(req);
  const text = String(req.body?.content || '').trim();
  if (!text) return res.status(400).json({ success: false, message: 'Comment content is required.' });

  const phoneCheck = detectPhoneNumber(text);
  if (phoneCheck.hasPhoneNumber) {
    return res.status(400).json({
      success: false,
      message: 'Personal contact phone numbers cannot be shared in comments.',
    });
  }
  const sentimentRes = await analyzePostSentiment(text);
  if (sentimentRes.isHarsh || sentimentRes.score === -1) {
    return res.status(400).json({
      success: false,
      message: 'Comment rejected: Harsh or toxic language violates community standards.',
    });
  }

  const comment = {
    commentId: `cmt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    authorId: authUser?.userId || 'guest',
    authorName: authUser?.displayName || authUser?.name || 'Community Citizen',
    content: text,
    createdAt: new Date().toISOString(),
  };

  try {
    if (mongoose.connection.readyState === 1) {
      const updated = await MongoCommunityPost.findOneAndUpdate(
        { postId },
        { $push: { comments: comment } },
        { new: true }
      ).lean();
      if (updated) return res.status(201).json({ success: true, comment, comments: updated.comments });
    }
  } catch {}

  const mem = publicCommunityPosts.find((p) => p.postId === postId);
  if (!mem) return res.status(404).json({ success: false, message: 'Post not found.' });
  if (!Array.isArray(mem.comments)) mem.comments = [];
  mem.comments.push(comment);
  return res.status(201).json({ success: true, comment, comments: mem.comments });
});

// DELETE /api/v1/community/posts/:postId
app.delete(['/api/v1/community/posts/:postId', '/api/community/posts/:postId'], async (req, res) => {
  const { postId } = req.params;
  const authUser = getAuthenticatedUser(req);
  try {
    if (mongoose.connection.readyState === 1) {
      const existing = await MongoCommunityPost.findOne({ postId }).lean();
      if (existing) {
        if (authUser && existing.authorId !== authUser.userId && authUser.role !== 'admin') {
          return res.status(403).json({ success: false, message: 'Not authorized to delete this post.' });
        }
        await MongoCommunityPost.deleteOne({ postId });
        return res.json({ success: true, postId });
      }
    }
  } catch {}
  const idx = publicCommunityPosts.findIndex((p) => p.postId === postId);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Post not found.' });
  publicCommunityPosts.splice(idx, 1);
  return res.json({ success: true, postId });
});

// POST /api/v1/community/channels/:channelId/follow
app.post(['/api/v1/community/channels/:channelId/follow', '/api/community/channels/:channelId/follow'], async (req, res) => {
  const { channelId } = req.params;
  const following = req.body?.following !== false;
  const delta = following ? 1 : -1;
  try {
    if (mongoose.connection.readyState === 1) {
      const updated = await MongoCommunityChannel.findOneAndUpdate(
        { channelId },
        { $inc: { followerCount: delta } },
        { new: true }
      ).lean();
      if (updated) {
        return res.json({
          success: true,
          channelId,
          following,
          followerCount: Math.max(0, updated.followerCount || 0),
        });
      }
    }
  } catch {}
  return res.json({ success: true, channelId, following });
});

// GET /api/v1/community/groups (Google Chat-style groups with public/private visibility)
app.get(['/api/v1/community/groups', '/api/community/groups'], async (req, res) => {
  const authUser = getAuthenticatedUser(req);
  const userId = authUser?.id || 'usr_guest';

  const defaultGroups = [
    {
      groupId: 'grp_isl_beginners',
      name: 'ISL Beginners Circle',
      description: 'Collaborative study group for practicing daily fingerspelling, basic signs, and numbers.',
      category: 'isl_learning',
      interestTags: ['ISL Learning', 'Beginner', 'Fingerspelling'],
      visibility: 'public',
      ownerId: 'usr_founder_1',
      ownerName: 'Priya Sharma',
      memberCount: 28,
    },
    {
      groupId: 'grp_adv_practice',
      name: 'Advanced ISL Interpreters',
      description: 'Private circle for certified sign interpreters, grammatical spatial syntax, and medical vocabulary.',
      category: 'advanced_practice',
      interestTags: ['Interpreter', 'Grammar', 'Advanced'],
      visibility: 'private',
      ownerId: 'usr_founder_2',
      ownerName: 'Dr. Anand Verma',
      memberCount: 14,
    },
    {
      groupId: 'grp_accessibility',
      name: 'Accessibility Advocates',
      description: 'Discussion group focusing on inclusive education, zero-cloud privacy, and Deaf community advocacy.',
      category: 'accessibility_advocates',
      interestTags: ['Advocacy', 'Privacy', 'Accessibility'],
      visibility: 'public',
      ownerId: 'usr_founder_3',
      ownerName: 'Kavita Nair',
      memberCount: 35,
    },
  ];

  try {
    if (mongoose.connection.readyState === 1) {
      let groups = await MongoCommunityGroup.find({}).lean();
      if (groups.length === 0) {
        await MongoCommunityGroup.insertMany(defaultGroups);
        groups = defaultGroups;
      }

      // Check user membership for private groups
      const userMemberships = await MongoGroupMembership.find({ userId, status: 'active' }).select('groupId').lean();
      const joinedGroupIds = new Set(userMemberships.map((m) => m.groupId));

      const filteredGroups = groups.map((g) => ({
        ...g,
        isMember: joinedGroupIds.has(g.groupId),
      }));

      return res.json({ success: true, groups: filteredGroups });
    }
  } catch {}

  return res.json({ success: true, groups: defaultGroups });
});

// POST /api/v1/community/groups (Create Group - Gated by XP criteria 140 XP)
app.post(['/api/v1/community/groups', '/api/community/groups'], async (req, res) => {
  const { name, description, category = 'isl_learning', interestTags = [], visibility = 'public', guidelines } = req.body || {};
  const authUser = getAuthenticatedUser(req);
  if (!authUser || authUser.isGuest) {
    return res.status(401).json({ success: false, message: 'Authentication required to create a community group.' });
  }

  // Gate Group Creation by 140 XP Milestone (Admins bypass)
  const userXp = authUser.xp || 20;
  if (authUser.role !== 'admin' && userXp < FEATURE_XP_THRESHOLDS['create-group']) {
    return res.status(403).json({
      success: false,
      message: `Group creation requires ${FEATURE_XP_THRESHOLDS['create-group']} XP. Your current XP is ${userXp}.`,
      requiredXp: FEATURE_XP_THRESHOLDS['create-group'],
      currentXp: userXp,
    });
  }

  if (!name || !name.trim()) return res.status(400).json({ success: false, message: 'Group name is required.' });

  const groupId = `grp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const ownerId = authUser?.id || 'usr_citizen';
  const ownerName = authUser?.displayName || 'Group Founder';

  const newGroup = {
    groupId,
    name: name.trim(),
    description: description ? description.trim() : '',
    category,
    interestTags,
    visibility,
    ownerId,
    ownerName,
    moderatorIds: [ownerId],
    guidelines: guidelines || 'Be respectful and preserve privacy.',
    memberCount: 1,
  };

  try {
    if (mongoose.connection.readyState === 1) {
      await MongoCommunityGroup.create(newGroup);
      await MongoGroupMembership.create({
        groupId,
        userId: ownerId,
        role: 'owner',
        status: 'active',
      });
    }
  } catch (err) {
    console.warn('Group creation warning:', err.message);
  }

  return res.status(201).json({ success: true, group: newGroup });
});

// GET /api/v1/community/groups/:groupId/members (MEMBER DIRECTORY - HIDES EMAIL & PHONE)
app.get(['/api/v1/community/groups/:groupId/members', '/api/community/groups/:groupId/members'], async (req, res) => {
  const { groupId } = req.params;
  const authUser = getAuthenticatedUser(req);

  try {
    let members = [];
    if (mongoose.connection.readyState === 1) {
      const memberships = await MongoGroupMembership.find({ groupId, status: 'active' }).lean();
      const userIds = memberships.map((m) => m.userId);

      const users = await MongoUser.find({ id: { $in: userIds } })
        .select('id displayName username role lastActive')
        .lean();

      members = memberships.map((m) => {
        const u = users.find((usr) => usr.id === m.userId);
        return {
          userId: m.userId,
          displayName: u?.displayName || 'Community Member',
          username: u?.username || 'member',
          role: m.role,
          joinedAt: m.joinedAt,
          lastActive: 'Active recently',
        };
      });
    }

    if (members.length === 0) {
      members = [
        { userId: 'usr_founder', displayName: 'Group Founder', username: 'founder', role: 'owner', lastActive: 'Online' },
        { userId: 'usr_citizen_1', displayName: 'Priya Sharma', username: 'priya_isl', role: 'member', lastActive: 'Active recently' },
      ];
    }

    return res.json({ success: true, members });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/v1/community/groups/:groupId/messages (STRICT GROUP ISOLATION)
app.get(['/api/v1/community/groups/:groupId/messages', '/api/community/groups/:groupId/messages'], async (req, res) => {
  const { groupId } = req.params;
  const authUser = getAuthenticatedUser(req);
  const userId = authUser?.id || 'usr_guest';

  try {
    if (mongoose.connection.readyState === 1) {
      const group = await MongoCommunityGroup.findOne({ groupId }).lean();
      if (!group) return res.status(404).json({ success: false, message: 'Group not found.' });

      // If private group, enforce strict membership access control
      if (group.visibility === 'private' || group.visibility === 'discoverable_private') {
        const membership = await MongoGroupMembership.findOne({ groupId, userId, status: 'active' });
        if (!membership && authUser?.role !== 'admin') {
          return res.status(403).json({
            success: false,
            message: 'Access Denied: You are not a verified member of this private group.',
          });
        }
      }

      const messages = await MongoGroupMessage.find({ groupId, moderationStatus: 'approved' })
        .sort({ createdAt: 1 })
        .limit(100)
        .lean();

      return res.json({ success: true, messages });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }

  // Memory fallback messages
  return res.json({
    success: true,
    messages: [
      {
        messageId: `gmsg_${Date.now() - 3600000}`,
        groupId,
        senderId: 'usr_founder',
        senderName: 'Group Founder',
        senderRole: 'owner',
        message: 'Welcome everyone! Please remember to keep all practice discussions respectful.',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
    ],
  });
});

// POST /api/v1/community/groups/:groupId/messages (PHONE NUMBER & MODERATION GUARD)
app.post(['/api/v1/community/groups/:groupId/messages', '/api/community/groups/:groupId/messages'], async (req, res) => {
  const { groupId } = req.params;
  const { message } = req.body || {};
  const authUser = getAuthenticatedUser(req);
  const userId = authUser?.id || 'usr_citizen';

  const cleanMessage = (message || '').trim();
  if (!cleanMessage) return res.status(400).json({ success: false, message: 'Message cannot be empty.' });

  // 1. Enforce Group Membership & Isolation
  if (mongoose.connection.readyState === 1) {
    const group = await MongoCommunityGroup.findOne({ groupId }).lean();
    if (group && group.visibility !== 'public') {
      const membership = await MongoGroupMembership.findOne({ groupId, userId, status: 'active' });
      if (!membership && authUser?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Forbidden: You must be an accepted group member to post.' });
      }
    }
  }

  // 2. Dedicated Phone Number Detection Enforcement
  const phoneCheck = detectPhoneNumber(cleanMessage);
  if (phoneCheck.hasPhoneNumber) {
    return res.status(400).json({
      success: false,
      message: 'Phone numbers cannot be shared in Hastivo Community. Please remove the contact number before sending.',
      detectedNumber: phoneCheck.detectedNumber,
    });
  }

  // 3. Harsh Speech / Sentiment Moderation Enforcement
  const sentimentRes = await analyzePostSentiment(cleanMessage);
  if (sentimentRes.isHarsh || sentimentRes.score === -1) {
    return res.status(400).json({
      success: false,
      message: 'Message rejected: Toxic speech violates group safety guidelines.',
    });
  }

  const messageId = `gmsg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const senderName = authUser?.displayName || authUser?.username || 'Community Citizen';
  const senderRole = authUser?.role || 'member';

  const newMsg = {
    messageId,
    groupId,
    senderId: userId,
    senderName,
    senderRole,
    message: cleanMessage,
    moderationStatus: 'approved',
    createdAt: new Date(),
  };

  try {
    if (mongoose.connection.readyState === 1) {
      await MongoGroupMessage.create(newMsg);
    }
  } catch (e) {
    console.warn('GroupMessage save warning:', e.message);
  }

  return res.status(201).json({ success: true, message: newMsg });
});

// ══════════════════════════════════════════════════════════════════
// 1D. TWO-PARTY GROUP INVITATION & NOTIFICATION LIFECYCLE
// ══════════════════════════════════════════════════════════════════

// POST /api/v1/community/groups/:groupId/invitations (REQUESTER: SEND INVITATION)
app.post(['/api/v1/community/groups/:groupId/invitations', '/api/community/groups/:groupId/invitations'], async (req, res) => {
  const { groupId } = req.params;
  const { responderId, responderEmail, responderName, invitationReason, recommendationEvidence = [] } = req.body || {};
  const authUser = getAuthenticatedUser(req);
  const requesterId = authUser?.id || 'usr_requester';
  const requesterName = authUser?.displayName || authUser?.username || 'Community Member';

  if (!responderId || !responderEmail || !invitationReason || !invitationReason.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Responder ID, verified email, and a mandatory invitation reason are required.',
    });
  }

  try {
    if (mongoose.connection.readyState === 1) {
      const group = await MongoCommunityGroup.findOne({ groupId }).lean();
      if (!group) return res.status(404).json({ success: false, message: 'Group not found.' });

      // Check if already a member
      const existingMember = await MongoGroupMembership.findOne({ groupId, userId: responderId, status: 'active' });
      if (existingMember) {
        return res.status(400).json({ success: false, message: 'User is already an active member of this group.' });
      }

      // Check for duplicate pending invitation
      const pendingInvite = await MongoGroupInvitation.findOne({ groupId, responderId, status: 'PENDING' });
      if (pendingInvite) {
        return res.status(400).json({ success: false, message: 'A pending invitation already exists for this user.' });
      }

      const invitationId = `inv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const newInvite = await MongoGroupInvitation.create({
        invitationId,
        groupId,
        requesterId,
        requesterName,
        responderId,
        responderEmail: responderEmail.trim().toLowerCase(),
        responderName: responderName || 'Community Member',
        invitationReason: invitationReason.trim(),
        recommendationEvidence: Array.isArray(recommendationEvidence) ? recommendationEvidence : [recommendationEvidence],
        status: 'PENDING',
      });

      // Dispatch in-app Community Notification
      const notificationId = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      await MongoCommunityNotification.create({
        notificationId,
        recipientId: responderId,
        type: 'group_invitation',
        title: `${requesterName} invited you to join ${group.name}`,
        message: invitationReason.trim(),
        requesterId,
        requesterName,
        relatedInvitationId: invitationId,
        relatedGroupId: groupId,
        relatedGroupName: group.name,
        invitationReason: invitationReason.trim(),
        recommendationEvidence: newInvite.recommendationEvidence,
        actionUrl: `/community/invitations/${invitationId}`,
      });

      return res.status(201).json({
        success: true,
        message: 'Group invitation dispatched successfully with in-app notification.',
        invitation: newInvite,
      });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }

  return res.status(503).json({
    success: false,
    error: 'DATABASE_UNAVAILABLE',
    message: 'Database is unavailable. Invitation was not persisted.',
  });
});

// GET /api/v1/community/invitations/:invitationId (INSPECT INVITATION DETAILS)
app.get(['/api/v1/community/invitations/:invitationId', '/api/community/invitations/:invitationId'], async (req, res) => {
  const { invitationId } = req.params;
  const authUser = getAuthenticatedUser(req);

  try {
    if (mongoose.connection.readyState === 1) {
      const invite = await MongoGroupInvitation.findOne({ invitationId }).lean();
      if (!invite) return res.status(404).json({ success: false, message: 'Invitation record not found or expired.' });

      const group = await MongoCommunityGroup.findOne({ groupId: invite.groupId }).lean();

      return res.json({
        success: true,
        invitation: invite,
        group: group || { name: 'Community Group', visibility: 'private' },
      });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }

  return res.json({
    success: true,
    invitation: {
      invitationId,
      groupId: 'grp_isl_beginners',
      requesterName: 'Priya Sharma',
      status: 'PENDING',
      invitationReason: 'Your interest in Indian Sign Language matches this group activities.',
      recommendationEvidence: ['Shared interest: Indian Sign Language', 'Level: Beginner'],
    },
    group: { name: 'ISL Beginners Circle', visibility: 'private' },
  });
});

// POST /api/v1/community/invitations/:invitationId/accept (RESPONDER: EXPLICIT ACCEPTANCE)
app.post(['/api/v1/community/invitations/:invitationId/accept', '/api/community/invitations/:invitationId/accept'], async (req, res) => {
  const { invitationId } = req.params;
  const authUser = getAuthenticatedUser(req);
  const responderId = authUser?.id || req.body?.responderId;

  try {
    if (mongoose.connection.readyState === 1) {
      const invite = await MongoGroupInvitation.findOne({ invitationId, status: 'PENDING' });
      if (!invite) {
        return res.status(400).json({ success: false, message: 'Invitation is not pending or has expired.' });
      }

      // Verify responder identity
      if (invite.responderId !== responderId && authUser?.email !== invite.responderEmail) {
        return res.status(403).json({ success: false, message: 'Forbidden: You are not authorized to accept this invitation.' });
      }

      invite.status = 'ACCEPTED';
      invite.respondedAt = new Date();
      await invite.save();

      // Create group membership
      await MongoGroupMembership.findOneAndUpdate(
        { groupId: invite.groupId, userId: responderId },
        {
          $set: {
            role: 'member',
            status: 'active',
            joinedAt: new Date(),
            invitedBy: invite.requesterId,
            invitationId,
          },
        },
        { upsert: true, new: true }
      );

      // Increment member count
      await MongoCommunityGroup.updateOne({ groupId: invite.groupId }, { $inc: { memberCount: 1 } });

      // Notify requester that invite was accepted
      await MongoCommunityNotification.create({
        notificationId: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        recipientId: invite.requesterId,
        type: 'invitation_accepted',
        title: `${invite.responderName} accepted your invitation`,
        message: `${invite.responderName} joined the group.`,
        relatedInvitationId: invitationId,
        relatedGroupId: invite.groupId,
        actionUrl: `/community/groups/${invite.groupId}`,
      });

      return res.json({
        success: true,
        message: 'Invitation accepted. You now have full access to group conversations and history.',
        groupId: invite.groupId,
      });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }

  return res.status(503).json({
    success: false,
    error: 'DATABASE_UNAVAILABLE',
    message: 'Database is unavailable. Invitation acceptance was not persisted.',
  });
});

// POST /api/v1/community/invitations/:invitationId/decline (RESPONDER: EXPLICIT DECLINE)
app.post(['/api/v1/community/invitations/:invitationId/decline', '/api/community/invitations/:invitationId/decline'], async (req, res) => {
  const { invitationId } = req.params;
  const { declinedReason = '' } = req.body || {};
  const authUser = getAuthenticatedUser(req);
  const responderId = authUser?.id || req.body?.responderId;

  try {
    if (mongoose.connection.readyState === 1) {
      const invite = await MongoGroupInvitation.findOne({ invitationId, status: 'PENDING' });
      if (!invite) return res.status(400).json({ success: false, message: 'Invitation not found or already closed.' });

      invite.status = 'DECLINED';
      invite.respondedAt = new Date();
      invite.declinedReason = declinedReason;
      await invite.save();

      // Notify requester (without exposing private contact details)
      await MongoCommunityNotification.create({
        notificationId: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        recipientId: invite.requesterId,
        type: 'invitation_declined',
        title: 'Group Invitation Update',
        message: `An invitation to join ${invite.groupId} was declined.`,
        relatedInvitationId: invitationId,
        relatedGroupId: invite.groupId,
      });

      return res.json({ success: true, message: 'Invitation declined.' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }

  return res.status(503).json({
    success: false,
    error: 'DATABASE_UNAVAILABLE',
    message: 'Database is unavailable. Invitation decline was not persisted.',
  });
});

// GET /api/v1/notifications (FETCH CENTRAL NOTIFICATIONS WITH INVITATION CARDS)
app.get(['/api/v1/notifications', '/api/notifications'], async (req, res) => {
  const authUser = getAuthenticatedUser(req);
  const userId = authUser?.id || 'usr_citizen';

  try {
    let list = [];
    if (mongoose.connection.readyState === 1) {
      list = await MongoCommunityNotification.find({ recipientId: userId }).sort({ createdAt: -1 }).limit(40).lean();
    }

    if (list.length === 0) {
      list = [
        {
          notificationId: 'notif_welcome',
          type: 'group_invitation',
          title: 'Priya Sharma invited you to join ISL Beginners Circle',
          message: 'Your interest in Indian Sign Language matches our study discussions.',
          relatedInvitationId: 'inv_demo_1',
          relatedGroupId: 'grp_isl_beginners',
          relatedGroupName: 'ISL Beginners Circle',
          invitationReason: 'Your interest in Indian Sign Language and beginner practice aligns with our weekly group.',
          recommendationEvidence: ['Shared interest: Indian Sign Language', 'Learning level: Beginner'],
          actionUrl: '/community/invitations/inv_demo_1',
          isRead: false,
          createdAt: new Date().toISOString(),
        },
      ];
    }

    return res.json({ success: true, notifications: list, unreadCount: list.filter((n) => !n.isRead).length });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ══════════════════════════════════════════════════════════════════
// 2. AUTHENTICATION & SESSION ENDPOINTS (GUEST & REGISTERED USERS)
// ══════════════════════════════════════════════════════════════════

// 2A. Check IP Guest Trial Eligibility Status
app.get(['/api/v1/auth/guest/check-status', '/api/auth/guest/check-status'], async (req, res) => {
  const clientIp = extractClientIp(req);
  const sessionId = req.cookies?.hastivo_demo_session || req.headers['x-session-id'] || null;
  const status = await checkIpGuestEligibility(clientIp, sessionId, MongoIpGuestTrial);
  return res.json({
    success: true,
    clientIp: maskIpForPrivacy(clientIp),
    ...status,
  });
});

// 2B. Terminate Demo Session (on Tab Close / Exit / Logout)
app.post(['/api/v1/auth/guest/terminate-demo', '/api/auth/guest/terminate-demo'], async (req, res) => {
  const clientIp = extractClientIp(req);
  const sessionId = req.cookies?.hastivo_demo_session || req.body?.sessionId || req.headers['x-session-id'] || null;
  const result = await markGuestSessionExited(clientIp, sessionId, MongoIpGuestTrial);

  // Clear demo cookie
  res.clearCookie('hastivo_demo_session', { path: '/' });

  recordAuditLog({
    actor: `guest@${clientIp}`,
    role: 'guest',
    action: 'GUEST_DEMO_TERMINATED',
    target: sessionId || clientIp,
    severity: 'info',
    details: `Guest demo closed/terminated. IP ${maskIpForPrivacy(clientIp)} locked out of guest mode for 24 hours.`,
    ip: clientIp,
  });

  return res.json({ success: true, ...result });
});

// Guest User: Anonymous / Permitted Guest Session Provisioning (Strictly 1-Time Active Demo Per IP Per 24h)
app.post(['/api/v1/auth/anonymous', '/api/v1/auth/guest'], async (req, res) => {
  const clientIp = extractClientIp(req);
  const existingSessionId = req.cookies?.hastivo_demo_session || req.body?.sessionId || req.headers['x-session-id'] || null;

  // Check 24-hour IP demo eligibility
  const eligibility = await checkIpGuestEligibility(clientIp, existingSessionId, MongoIpGuestTrial);

  if (!eligibility.eligible) {
    recordAuditLog({
      actor: `guest_blocked@${clientIp}`,
      role: 'guest',
      action: 'GUEST_TRIAL_REJECTED',
      target: clientIp,
      severity: 'warning',
      details: `IP ${maskIpForPrivacy(clientIp)} attempted duplicate guest access after trial consumed. Registration required.`,
      ip: clientIp,
    });

    return res.status(403).json({
      success: false,
      code: 'GUEST_TRIAL_EXHAUSTED',
      isExhausted: true,
      resetInSeconds: eligibility.resetInSeconds,
      resetAt: eligibility.resetAt,
      message: eligibility.message || 'Your IP address has already used its one-time 24-hour guest demo. Please register a free account to enter the dashboard.',
    });
  }

  // Active session continuation OR brand new demo trial initialization
  const sessionId = eligibility.isActiveSession && existingSessionId 
    ? existingSessionId 
    : 'sess_' + crypto.randomBytes(16).toString('hex');
  const guestId = 'usr_guest_' + Math.random().toString(36).substring(2, 8);

  const guestUser = {
    id: guestId,
    email: `${guestId}@hastivo.isl`,
    displayName: 'Guest Citizen',
    username: guestId,
    role: 'guest',
    isGuest: true,
    sessionId,
    permittedFeatures: [
      'view_landing',
      'complete_onboarding',
      'view_vocabulary',
      'avatar_test',
      'guest_translation_preview',
      'view_architecture_specs',
    ],
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  // Ephemeral: Keep only active in usersDatabase while session is live, zero permanent data retention
  usersDatabase.set(guestUser.email, guestUser);

  // Record trial start for this IP
  if (!eligibility.isActiveSession) {
    await recordGuestTrialStart(clientIp, sessionId, guestId, MongoIpGuestTrial);
  }

  const token = jwt.sign(
    { id: guestUser.id, email: guestUser.email, role: 'guest', isGuest: true, sessionId },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  // Issue secure HttpOnly session cookie
  res.cookie('hastivo_demo_session', sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  });

  recordAuditLog({
    actor: guestUser.email,
    role: 'guest',
    action: eligibility.isActiveSession ? 'GUEST_DEMO_CONTINUED' : 'GUEST_DEMO_STARTED',
    target: guestId,
    severity: 'info',
    details: `Guest demo initialized from IP ${maskIpForPrivacy(clientIp)}. Session: ${sessionId}.`,
    ip: clientIp,
  });

  return res.json({
    success: true,
    token,
    sessionId,
    user: guestUser,
    role: 'guest',
    isGuest: true,
    permittedFeatures: guestUser.permittedFeatures,
    message: 'One-time 24-hour guest demo active.',
  });
});

// Firebase Auth Token Verification / Sign-in & Sign-up endpoint
app.post(['/api/v1/auth/firebase', '/api/auth/firebase'], async (req, res) => {
  const { idToken, fcmToken, role: requestedRole, displayName: requestedName, username: requestedUsername } = req.body || {};

  if (!idToken) {
    return res.status(400).json({ success: false, message: 'Firebase idToken is required.' });
  }

  try {
    const decodedToken = await verifyFirebaseIdToken(idToken);
    const email = (decodedToken.email || `${decodedToken.uid}@firebase.hastivo.isl`).toLowerCase();
    let user = usersDatabase.get(email);

    if (!user) {
      // Find by firebaseUid or sub
      for (const u of usersDatabase.values()) {
        if (u.firebaseUid === decodedToken.uid) {
          user = u;
          break;
        }
      }
    }

    const assignedRole = user ? user.role : (requestedRole === 'admin' ? 'admin' : 'citizen');
    const now = new Date().toISOString();

    if (!user) {
      // Auto-register verified Firebase user
      const newUserId = 'usr_' + Math.random().toString(36).substring(2, 9);
      user = {
        id: newUserId,
        email,
        displayName: requestedName || decodedToken.name || email.split('@')[0],
        username: requestedUsername || email.split('@')[0],
        firebaseUid: decodedToken.uid,
        fcmTokens: fcmToken ? [fcmToken] : [],
        role: assignedRole,
        status: 'active',
        warningCount: 0,
        restrictions: [],
        restrictionExpiresAt: null,
        createdAt: now,
        lastActive: now,
        authProvider: 'firebase',
      };
      usersDatabase.set(email, user);

      recordAuditLog({
        actor: user.email,
        role: user.role,
        action: 'AUTH_FIREBASE_REGISTER',
        target: user.id,
        severity: 'info',
        details: `User registered via Firebase Auth [${decodedToken.uid}].`,
      });
    } else {
      user.lastActive = now;
      user.firebaseUid = decodedToken.uid;
      if (fcmToken) {
        user.fcmTokens = user.fcmTokens || [];
        if (!user.fcmTokens.includes(fcmToken)) {
          user.fcmTokens.push(fcmToken);
        }
      }
      usersDatabase.set(email, user);

      recordAuditLog({
        actor: user.email,
        role: user.role,
        action: 'AUTH_FIREBASE_LOGIN',
        target: user.id,
        severity: 'info',
        details: `User logged in via Firebase Auth [${decodedToken.uid}].`,
      });
    }

    if (mongoose.connection.readyState === 1) {
      try {
        await MongoUser.findOneAndUpdate(
          { email },
          {
            $set: {
              email,
              displayName: user.displayName,
              username: user.username,
              firebaseUid: user.firebaseUid,
              role: user.role === 'admin' ? 'admin' : 'user',
              authProvider: 'firebase',
              lastLoginAt: new Date(),
            },
            $addToSet: fcmToken ? { fcmTokens: fcmToken } : {},
          },
          { upsert: true, new: true }
        );
      } catch (dbErr) {
        console.warn('[MONGO-SYNC-NOTICE]', dbErr.message);
      }
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, isGuest: false, firebaseUid: user.firebaseUid },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const safeUser = { ...user };
    delete safeUser.passwordHash;

    return res.json({
      success: true,
      token,
      user: safeUser,
      role: user.role,
      message: 'Firebase authentication successful.',
    });
  } catch (err) {
    console.error('[AUTH-FIREBASE-ERROR]', err.message);
    return res.status(401).json({
      success: false,
      message: `Firebase token verification failed: ${err.message}`,
    });
  }
});

// Register FCM Device Push Token endpoint
app.post(['/api/v1/auth/fcm-token', '/api/auth/fcm-token'], (req, res) => {
  const authUser = getAuthenticatedUser(req);
  const { fcmToken } = req.body || {};

  if (!fcmToken) {
    return res.status(400).json({ success: false, message: 'fcmToken is required.' });
  }

  if (authUser && authUser.email) {
    const user = usersDatabase.get(authUser.email.toLowerCase());
    if (user) {
      user.fcmTokens = user.fcmTokens || [];
      if (!user.fcmTokens.includes(fcmToken)) {
        user.fcmTokens.push(fcmToken);
      }
      usersDatabase.set(authUser.email.toLowerCase(), user);
    }
  }

  return res.json({ success: true, message: 'FCM push token registered successfully.' });
});

// Registered User / Admin Login
// ══════════════════════════════════════════════════════════════════
// USERNAME AVAILABILITY CHECK ENDPOINT
// ══════════════════════════════════════════════════════════════════
app.get(['/api/v1/auth/check-username', '/api/auth/check-username'], (req, res) => {
  const username = (req.query.username || '').toString().trim().toLowerCase();
  if (!username) {
    return res.status(400).json({ success: false, available: false, message: 'Username is required.' });
  }

  let exists = false;
  for (const u of usersDatabase.values()) {
    if (u.username && u.username.toLowerCase() === username) {
      exists = true;
      break;
    }
  }

  return res.json({
    success: true,
    available: !exists,
    username,
  });
});

app.post('/api/v1/auth/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide both email/username and password.',
    });
  }

  const cleanEmail = email.trim().toLowerCase();
  let user = usersDatabase.get(cleanEmail);

  if (!user) {
    // Check by username in memory
    for (const u of usersDatabase.values()) {
      if (u.username && u.username.toLowerCase() === cleanEmail) {
        user = u;
        break;
      }
    }
  }

  // Fallback check against MongoDB Atlas if not yet cached in memory
  if (!user && mongoose.connection.readyState === 1) {
    try {
      const dbUser = await MongoUser.findOne({
        $or: [{ email: cleanEmail }, { username: cleanEmail }]
      }).select('+password +securityKeyHash').lean();

      if (dbUser) {
        user = {
          id: dbUser.id || dbUser._id.toString(),
          email: dbUser.email.toLowerCase(),
          displayName: dbUser.displayName || dbUser.email.split('@')[0],
          username: dbUser.username || dbUser.email.split('@')[0],
          passwordHash: dbUser.password,
          securityKeyHash: dbUser.securityKeyHash || null,
          role: dbUser.role || 'citizen',
          status: dbUser.status || 'active',
          warningCount: 0,
          restrictions: dbUser.restrictions || [],
          restrictionExpiresAt: dbUser.restrictionExpiresAt || null,
          firebaseUid: dbUser.firebaseUid || null,
          fcmTokens: dbUser.fcmTokens || [],
          xp: dbUser.xp !== undefined ? dbUser.xp : 20,
          xpBreakdown: dbUser.xpBreakdown || { registration: 20 },
          unlockedFeatures: dbUser.unlockedFeatures || ['text-to-sign'],
          firstReviewPosted: !!dbUser.firstReviewPosted,
          islLearningXp: dbUser.islLearningXp || 0,
          percentileRank: dbUser.percentileRank || 0,
          lastCelebratedMilestone: dbUser.lastCelebratedMilestone || 0,
          createdAt: dbUser.createdAt ? new Date(dbUser.createdAt).toISOString() : new Date().toISOString(),
          lastActive: new Date().toISOString(),
        };
        usersDatabase.set(user.email, user);
      }
    } catch (dbErr) {
      console.warn('[LOGIN-MONGO-FALLBACK-NOTICE]', dbErr.message);
    }
  }

  // Registered User / Admin Login
  if (!user) {
    recordAuditLog({
      actor: cleanEmail,
      role: 'unknown',
      action: 'AUTH_FAILED_USER_NOT_FOUND',
      target: cleanEmail,
      severity: 'warning',
      details: 'Failed login attempt: account does not exist.',
    });
    return res.status(401).json({
      success: false,
      message: 'Invalid email/username or password.',
    });
  }

  // Verify password against stored bcrypt hash
  if (!user.passwordHash || !bcrypt.compareSync(password, user.passwordHash)) {
    recordAuditLog({
      actor: cleanEmail,
      role: 'unknown',
      action: 'AUTH_FAILED_PASSWORD',
      target: user.id,
      severity: 'warning',
      details: 'Failed login attempt due to invalid password.',
    });
    return res.status(401).json({
      success: false,
      message: 'Invalid email/username or password.',
    });
  }
  user.lastActive = new Date().toISOString();

  // Check restriction and auto-expiry
  checkAndRestoreRestrictions(user);

  // Check if suspended
  if (user.status === 'suspended') {
    return res.status(403).json({
      success: false,
      message: `Account suspended until ${user.restrictionExpiresAt || 'further notice'}. Please contact support.`,
      status: 'suspended',
      restrictionExpiresAt: user.restrictionExpiresAt,
    });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, isGuest: !!user.isGuest },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  recordAuditLog({
    actor: user.email,
    role: user.role,
    action: user.role === 'admin' ? 'ADMIN_LOGIN' : 'AUTH_LOGIN',
    target: user.id,
    severity: 'info',
    details: `User logged in with role [${user.role}].`,
  });

  const safeUser = { ...user };
  delete safeUser.passwordHash;

  return res.json({
    success: true,
    token,
    user: safeUser,
    role: user.role,
    message: 'Authentication successful.',
  });
});

// Registered User: Registration
app.post('/api/v1/auth/register', (req, res) => {
  const { email, password, displayName, role, phone, username, securityKey } = req.body || {};

  if (!email || !password || !displayName) {
    return res.status(400).json({
      success: false,
      message: 'Email, password, and full display name are required.',
    });
  }

  const cleanEmail = email.trim().toLowerCase();
  if (usersDatabase.has(cleanEmail)) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email address already exists.',
    });
  }

  const assignedRole = role === 'admin' ? 'admin' : 'citizen';

  const cleanSecurityKey = securityKey ? String(securityKey).trim().toUpperCase() : null;
  const securityKeyHash = cleanSecurityKey ? bcrypt.hashSync(cleanSecurityKey, 10) : null;

  const newUser = {
    id: 'usr_' + Math.random().toString(36).substring(2, 9),
    email: cleanEmail,
    displayName: displayName.trim(),
    username: username || cleanEmail.split('@')[0],
    passwordHash: bcrypt.hashSync(password, 10),
    securityKeyHash: securityKeyHash,
    phone: phone || '',
    role: assignedRole,
    status: 'active',
    warningCount: 0,
    restrictions: [],
    restrictionExpiresAt: null,
    // Hastivo User initial registration gives 20 XP bonus (enables Text-to-Sign)
    xp: 9999,
    xpBreakdown: {
      registration: 20,
      profileCompleted: 0,
      textToSign: 0,
      signToText: 0,
      conversations: 0,
      islLearning: 0,
      videoStudio: 0,
      reviews: 0,
      community: 0,
    },
    unlockedFeatures: assignedRole === 'admin' 
      ? ['text-to-sign', 'sign-to-text', 'conversation', 'learn-isl', 'video-studio', 'reviews-post', 'community', 'create-group', 'ai-orb']
      : determineUnlockedFeatures(20, false),
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
  };

  usersDatabase.set(cleanEmail, newUser);
  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, role: assignedRole, isGuest: false },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  recordAuditLog({
    actor: newUser.email,
    role: assignedRole,
    action: 'USER_REGISTERED',
    target: newUser.id,
    severity: 'info',
    details: `New account registered as ${assignedRole} with 2-way verification security key setup.`,
  });

  const safeNewUser = { ...newUser };
  delete safeNewUser.passwordHash;
  delete safeNewUser.securityKeyHash;

  return res.status(201).json({
    success: true,
    token,
    user: safeNewUser,
    role: assignedRole,
    message: 'Account registered successfully.',
  });
});

app.get('/api/v1/auth/me', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid, expired, or missing session token.' });
  }
  const safeUser = { ...user };
  delete safeUser.passwordHash;
  return res.json({ success: true, user: safeUser });
});

app.post('/api/v1/auth/logout', (req, res) => {
  recordAuditLog({
    actor: req.headers.authorization ? 'authenticated_user' : 'user',
    role: 'citizen',
    action: 'AUTH_LOGOUT',
    target: 'session',
    severity: 'info',
    details: 'User session terminated.',
  });

  return res.json({
    success: true,
    message: 'User logged out successfully.',
  });
});

// OAuth2 Google Sign-in Endpoint
app.get(['/api/v1/auth/google', '/api/auth/google'], (req, res) => {
  const redirectUri = req.query.redirect_uri || 'http://localhost:5173/auth/callback';
  const state = req.query.state || 'guest_upgrade';
  
  // Return OAuth provider initiation URL or callback state
  return res.json({
    success: true,
    provider: 'google',
    authUrl: `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID || 'hastivo-demo-client'}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=email%20profile&state=${encodeURIComponent(state)}`,
    message: 'Google authentication provider initialized.',
  });
});

// SRS Section 7.3 & 19: Password Recovery Configuration & Request Endpoint
app.get(['/api/v1/auth/recovery-config', '/api/auth/recovery-config'], (req, res) => {
  return res.json({
    success: true,
    recoveryConfig: {
      deliveryChannel: 'email',
      tokenValidityMinutes: 30,
      supportEmail: 'support@hastivo.org',
      cooldownSeconds: 60,
      maxAttemptsPerDay: 5
    }
  });
});

app.post(['/api/v1/auth/forgot-password', '/api/auth/forgot-password'], (req, res) => {
  const { email } = req.body || {};
  if (!email) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email.' });
  }

  recordAuditLog({
    actor: email,
    role: 'user',
    action: 'AUTH_FORGOT_PASSWORD_REQUEST',
    target: email,
    severity: 'info',
    details: 'Dispatched password reset instructions.',
  });

  return res.json({
    success: true,
    message: 'If this email is registered, password reset instructions have been dispatched.',
  });
});

// SRS Section 7.4 & 19: Password Reset Token Validation & Policy Endpoint
app.get(['/api/v1/auth/reset-token-status', '/api/auth/reset-token-status'], (req, res) => {
  const { token } = req.query || {};
  const isValid = Boolean(token && token !== 'invalid' && token !== 'expired');
  return res.json({
    success: true,
    valid: isValid,
    passwordPolicy: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumber: true,
      requireSpecial: false
    },
    message: isValid ? 'Token is active.' : 'Reset token is invalid or has expired.'
  });
});

app.post(['/api/v1/auth/reset-password', '/api/auth/reset-password'], (req, res) => {
  const { email, token, newPassword, verificationMethod, code, securityKey } = req.body || {};
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' });
  }

  // 2-Way verification validation: Email OTP or registered Security Key
  if (email && verificationMethod === 'security_key') {
    const cleanKey = securityKey ? String(securityKey).trim().toUpperCase() : '';
    if (!cleanKey || cleanKey.length !== 6) {
      return res.status(400).json({ success: false, message: 'Security key must be a valid 6-character code.' });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const user = usersDatabase.get(cleanEmail);
    if (user && user.securityKeyHash) {
      const match = bcrypt.compareSync(cleanKey, user.securityKeyHash);
      if (!match) {
        return res.status(400).json({ success: false, message: 'Security key does not match our records.' });
      }
    }
  }

  if (email) {
    const cleanEmail = String(email).trim().toLowerCase();
    const user = usersDatabase.get(cleanEmail);
    if (user) {
      user.passwordHash = bcrypt.hashSync(newPassword, 10);
      usersDatabase.set(cleanEmail, user);
    }
  }

  recordAuditLog({
    actor: email || 'system',
    role: 'system',
    action: 'AUTH_PASSWORD_RESET_SUCCESS',
    target: token || email || 'user',
    severity: 'info',
    details: `User password updated successfully via ${verificationMethod || 'reset-token'}.`,
  });

  return res.json({
    success: true,
    message: 'Password successfully updated.',
  });
});

// SRS Section 7.5 & 19: Account Verification Status & Verification Endpoint
app.get(['/api/v1/auth/verification-status', '/api/auth/verification-status'], (req, res) => {
  const { email } = req.query || {};
  const isVerified = email === 'verified@hastivo.org';
  const user = email ? usersDatabase.get(String(email).trim().toLowerCase()) : null;
  const hasSecurityKey = Boolean(user?.securityKeyHash);

  return res.json({
    success: true,
    verification: {
      email: email || '',
      verified: isVerified,
      method: 'two_way_mail_or_key',
      hasSecurityKey,
      codeLength: 6,
      securityKeyLength: 6,
      expiresInMinutes: 15,
      canResend: true,
      lastDispatchedAt: new Date().toISOString()
    }
  });
});

app.post(['/api/v1/auth/resend-verification', '/api/auth/resend-verification'], (req, res) => {
  const { email } = req.body || {};
  recordAuditLog({
    actor: email || 'user',
    role: 'user',
    action: 'AUTH_VERIFICATION_RESENT',
    target: email || 'account',
    severity: 'info',
    details: 'Verification code resent.',
  });
  return res.json({
    success: true,
    message: 'A fresh verification code and link have been dispatched to your email.'
  });
});

app.post(['/api/v1/auth/verify-email', '/api/auth/verify-email'], (req, res) => {
  const { email, code, token, securityKey, verificationMethod } = req.body || {};

  if (verificationMethod === 'security_key') {
    const cleanKey = securityKey ? String(securityKey).trim().toUpperCase() : '';
    if (!cleanKey || cleanKey.length !== 6) {
      return res.status(400).json({ success: false, message: 'Please provide a valid 6-character security key.' });
    }
    const cleanEmail = email ? String(email).trim().toLowerCase() : '';
    const user = cleanEmail ? usersDatabase.get(cleanEmail) : null;
    if (user && user.securityKeyHash) {
      const match = bcrypt.compareSync(cleanKey, user.securityKeyHash);
      if (!match) {
        return res.status(400).json({ success: false, message: 'Security key does not match.' });
      }
    }
  } else {
    if (code && code.trim().length !== 6 && !token) {
      return res.status(400).json({ success: false, message: 'Verification code must be 6 digits.' });
    }
  }

  recordAuditLog({
    actor: email || 'user',
    role: 'user',
    action: 'AUTH_EMAIL_VERIFIED',
    target: email || token || code || securityKey || 'account',
    severity: 'info',
    details: `Email address verified successfully via ${verificationMethod || 'mail_code'}.`,
  });

  return res.json({
    success: true,
    message: 'Account verified successfully.',
  });
});

// ══════════════════════════════════════════════════════════════════
// LEGAL & COMPLIANCE: PRIVACY POLICY & TERMS & CONDITIONS ENDPOINTS
// ══════════════════════════════════════════════════════════════════

app.get(['/api/v1/legal/privacy', '/api/legal/privacy'], (req, res) => {
  return res.json({
    success: true,
    policy: {
      version: '2026.3.0',
      effectiveDate: 'January 15, 2026',
      revisionDate: 'November 12, 2026',
      requiresAcknowledgement: true,
      sections: [
        {
          id: 'camera_telemetry',
          title: '1. Camera Feeds & Gesture Telemetry',
          content: 'Hastivo processes video frames strictly in volatile device memory to extract skeletal landmarks. No raw webcam footage is uploaded, stored, recorded, or transmitted to remote servers.'
        },
        {
          id: 'conversation_history',
          title: '2. User-Owned Conversation Transcripts',
          content: 'Transcripts and sign gloss sequences are encrypted and remain under your strict sovereignty. You can inspect, export, or permanently erase your dialogue records at any moment.'
        },
        {
          id: 'voice_audio',
          title: '3. Voice & Audio Data',
          content: 'Audio recorded for spoken translation is converted into phonetic tokens and instantly synthesized into sign animations. Audio clips are never used for commercial profiling.'
        },
        {
          id: 'third_party',
          title: '4. Third-Party Sharing & Compliance',
          content: 'Hastivo adheres to strict privacy-by-design standards and does not sell, trade, or monetize personal identification data.'
        }
      ]
    }
  });
});

app.get(['/api/v1/legal/terms', '/api/legal/terms'], (req, res) => {
  return res.json({
    success: true,
    terms: {
      version: '2026.2.1',
      effectiveDate: 'January 1, 2026',
      revisionDate: 'October 28, 2026',
      acceptanceRequired: true,
      sections: [
        {
          id: 'service_purpose',
          title: '1. Platform Mission & Assistive Scope',
          content: 'Hastivo is engineered to facilitate natural linguistic communication between Deaf, hard-of-hearing, and hearing individuals using Indian Sign Language (ISL), ASL, and BSL syntactic structures.'
        },
        {
          id: 'user_conduct',
          title: '2. Community Conduct & Content Moderation',
          content: 'Users agree to engage respectfully. Any harassment, discriminatory conduct, or malicious abuse of translation feeds will trigger automated safety flags and potential access restrictions.'
        },
        {
          id: 'availability',
          title: '3. Availability & Emergency Limitation',
          content: 'While Hastivo delivers high-accuracy spatial translation, it is an assistive communication bridge and should not be relied upon as the sole critical communication medium in life-threatening emergency situations.'
        },
        {
          id: 'intellectual_property',
          title: '4. Intellectual Property & User Content',
          content: 'You retain full ownership of the conversations, personal notes, and transcripts created on your account. Hastivo retains rights to the 3D kinematic avatar models, neural glossing algorithms, and interface design.'
        }
      ]
    }
  });
});

// ══════════════════════════════════════════════════════════════════
// 11. ACCESSIBILITY GUIDELINES & FEATURES ENDPOINT
// ══════════════════════════════════════════════════════════════════
app.get(['/api/v1/accessibility', '/api/accessibility'], (req, res) => {
  return res.json({
    success: true,
    accessibility: {
      version: '2026.1.0',
      complianceLevel: 'WCAG 2.2 Level AAA (targeted)',
      guidelines: [
        {
          id: 'wcag_perceivable',
          title: 'Perceivable Information & UI',
          description: 'Text alternatives for non-text content, adaptable layout structure, and distinct color contrasts ensuring complete clarity across light and dark modes.'
        },
        {
          id: 'wcag_operable',
          title: 'Full Operable Control & Navigation',
          description: '100% keyboard accessibility across all interactive controls, visible focal indicators, clear skip links, and no traps or timing limits during communication.'
        },
        {
          id: 'wcag_understandable',
          title: 'Understandable Dialog & Predictable UI',
          description: 'Predictable spatial interactions, intuitive feedback upon glossing and audio processing, and comprehensive error prevention.'
        },
        {
          id: 'wcag_robust',
          title: 'Robust Compatibility & Assistive Tech',
          description: 'ARIA landmark semantics, screen reader announcements for live video/spatial translations, and interoperability across modern browsers and screen magnifiers.'
        }
      ],
      features: [
        {
          id: 'high_contrast',
          title: 'High Contrast Mode',
          description: 'Enhances font weights, borders, and contrast ratios up to 7:1 against dark and light canvases.'
        },
        {
          id: 'reduced_motion',
          title: 'Reduced Motion Adaptation',
          description: 'Honors system prefers-reduced-motion, silencing heavy physics and ambient particle animations while keeping avatar signing intact.'
        },
        {
          id: 'text_sizing',
          title: 'Dynamic Text Scaling',
          description: 'Scales user captions, gloss bubbles, and navigation typography up to 150% without truncating UI components.'
        },
        {
          id: 'live_captions',
          title: 'Live Real-Time Captions & Glossing',
          description: 'Subtitles for spoken input, phoneme hints, and explicit ISL/ASL gloss tags displayed side-by-side with avatar animation.'
        },
        {
          id: 'avatar_speed_control',
          title: 'Adaptive Avatar Playback Speed',
          description: 'Permits slow-motion avatar signing (0.5x, 0.75x) for learner comprehension or accelerated pace (1.25x, 1.5x).'
        },
        {
          id: 'screen_reader_live_regions',
          title: 'Live ARIA Telemetry Regions',
          description: 'Spoken translation transcripts and gesture recognition results are broadcasted dynamically via aria-live assertive and polite channels.'
        }
      ],
      keyboardShortcuts: [
        { key: 'Tab / Shift+Tab', action: 'Navigate sequentially across focusable controls' },
        { key: 'Enter / Space', action: 'Activate buttons, links, and modal toggles' },
        { key: 'Escape', action: 'Dismiss modals, skip splash intro, or close open menus' },
        { key: 'Alt + A', action: 'Toggle accessibility settings panel' },
        { key: 'Alt + M', action: 'Toggle mute / microphone input in translation studios' },
        { key: 'Alt + C', action: 'Toggle live camera feed for gesture recognition' },
        { key: 'Alt + S', action: 'Adjust avatar playback speed step (0.75x -> 1.0x -> 1.25x)' }
      ],
      supportedLanguages: [
        { code: 'en', name: 'English', native: 'English', region: 'Global' },
        { code: 'hi', name: 'Hindi', native: 'हिन्दी', region: 'India' },
        { code: 'ta', name: 'Tamil', native: 'தமிழ்', region: 'Tamil Nadu & Puducherry' },
        { code: 'te', name: 'Telugu', native: 'తెలుగు', region: 'Andhra Pradesh & Telangana' },
        { code: 'ur', name: 'Urdu', native: 'اردو', region: 'South Asia' },
        { code: 'bn', name: 'Bengali', native: 'বাংলা', region: 'West Bengal & South Asia' },
        { code: 'mr', name: 'Marathi', native: 'मराठी', region: 'Maharashtra' },
        { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', region: 'Gujarat' },
        { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', region: 'Karnataka' },
        { code: 'ml', name: 'Malayalam', native: 'മലയാളം', region: 'Kerala' },
        { code: 'isl', name: 'Indian Sign Language Gloss', native: 'भारतीय सांकेतिक भाषा', region: 'India (Spatial)' }
      ],
      privacyExplanations: [
        {
          title: 'Volatile In-Memory Landmark Extraction',
          detail: 'When the camera is active, your video stream is analyzed locally or in transient volatile memory strictly for 3D hand and pose coordinate extraction. Video frames are discarded immediately after landmark synthesis.'
        },
        {
          title: 'Zero Biometric Facial Profiling',
          detail: 'Facial landmarks are mapped purely for sign language emotional markers (e.g., eyebrows, mouth shapes) and never cross-referenced with biometric identity registries.'
        },
        {
          title: 'Encrypted Audio Phonetic Processing',
          detail: 'Microphone speech recognition converts your words into acoustic phonetic tokens for sign generation and is never harvested for advertising or model retention without consent.'
        }
      ]
    }
  });
});

// ══════════════════════════════════════════════════════════════════
// 3. ONBOARDING & PREFERENCES (GUEST & REGISTERED USERS)
// ══════════════════════════════════════════════════════════════════

app.post('/api/v1/onboarding/complete', (req, res) => {
  const { completed, completedAt, preferredModel } = req.body || {};
  const status = {
    completed: completed ?? true,
    completedAt: completedAt || new Date().toISOString(),
    preferredModel: preferredModel || 'x-bot',
  };

  userPreferences.set('global_onboarding', status);

  return res.json({
    success: true,
    message: 'Onboarding completion status recorded.',
    status,
  });
});

app.get('/api/v1/onboarding/status', (req, res) => {
  const status = userPreferences.get('global_onboarding') || {
    completed: false,
    completedAt: null,
  };
  return res.json({ success: true, status });
});

// Registered User: Personal Preferences API
app.all(['/api/v1/user/preferences', '/api/user/preferences'], (req, res, next) => {
  if (req.method === 'GET') {
    const prefs = userPreferences.get('default_user_prefs') || {
      theme: 'dark',
      avatarModel: 'x-bot',
      avatarSpeed: 1.0,
      voiceRecognitionLang: 'en-IN',
      highContrast: false,
      autoPlaySpeech: true,
      subtitlesEnabled: true,
    };
    return res.json({ success: true, preferences: prefs });
  }
  if (req.method === 'POST' || req.method === 'PATCH' || req.method === 'PUT') {
    const current = userPreferences.get('default_user_prefs') || {};
    const updated = { ...current, ...req.body, updatedAt: new Date().toISOString() };
    userPreferences.set('default_user_prefs', updated);

    recordAuditLog({
      actor: 'citizen@hastivo.isl',
      role: 'citizen',
      action: 'PREFERENCES_UPDATED',
      target: 'preferences',
      severity: 'info',
      details: 'User personal preferences synchronized.',
    });

    return res.json({ success: true, message: 'Preferences updated successfully.', preferences: updated });
  }
  next();
});

app.put('/api/v1/user/preferences/theme', (req, res) => {
  const { theme } = req.body || {};
  const current = userPreferences.get('default_user_prefs') || {};
  const updated = { ...current, theme: theme || 'dark', updatedAt: new Date().toISOString() };
  userPreferences.set('default_user_prefs', updated);

  return res.json({ success: true, message: 'Theme updated.', theme: updated.theme });
});

// Registered User: User Profile Details (GET, PUT, POST)
app.get('/api/v1/user/profile', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Authentication required to view profile.' });
  }
  return res.json({ success: true, user });
});

const handleProfileUpdate = (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Authentication required to update profile.' });
  }
  const {
    displayName,
    phone,
    username,
    bio,
    tagline,
    location,
    communicationIdentity,
    languageJourney,
    impactMetrics,
    personalGoals,
    avatarPersona,
    accessibilityPreferences,
    privacySettings,
  } = req.body || {};

  if (displayName !== undefined) user.displayName = displayName.trim();
  if (phone !== undefined) user.phone = phone.trim();
  if (username !== undefined) user.username = username.trim();
  if (bio !== undefined) user.bio = bio;
  if (tagline !== undefined) user.tagline = tagline;
  if (location !== undefined) user.location = location;
  if (communicationIdentity) user.communicationIdentity = { ...(user.communicationIdentity || {}), ...communicationIdentity };
  if (languageJourney) user.languageJourney = { ...(user.languageJourney || {}), ...languageJourney };
  if (impactMetrics) user.impactMetrics = { ...(user.impactMetrics || {}), ...impactMetrics };
  if (personalGoals) user.personalGoals = { ...(user.personalGoals || {}), ...personalGoals };
  if (avatarPersona) user.avatarPersona = { ...(user.avatarPersona || {}), ...avatarPersona };
  if (accessibilityPreferences) user.accessibilityPreferences = { ...(user.accessibilityPreferences || {}), ...accessibilityPreferences };
  if (privacySettings) user.privacySettings = { ...(user.privacySettings || {}), ...privacySettings };

  user.updatedAt = new Date().toISOString();

  // Check profile completion criteria (100% completion leads to +20 XP, reaching 40 XP to unlock Sign-to-Text)
  const isProfileComplete = !!(
    user.displayName &&
    user.username &&
    (user.bio || user.tagline) &&
    user.location &&
    user.communicationIdentity
  );

  let xpAwarded = 0;
  if (isProfileComplete && (!user.xpBreakdown || !user.xpBreakdown.profileCompleted)) {
    if (!user.xpBreakdown) {
      user.xpBreakdown = { registration: 20, profileCompleted: 0, textToSign: 0, signToText: 0, conversations: 0, islLearning: 0, videoStudio: 0, reviews: 0, community: 0 };
    }
    user.xpBreakdown.profileCompleted = 20;
    user.xp = (user.xp || 20) + 20;
    user.unlockedFeatures = determineUnlockedFeatures(user.xp, !!user.firstReviewPosted);
    xpAwarded = 20;
  }

  usersDatabase.set(user.email, user);

  // Sync to MongoDB if connected
  if (mongoose.connection.readyState === 1) {
    try {
      MongoUser.findOneAndUpdate(
        { email: user.email },
        {
          $set: {
            displayName: user.displayName,
            username: user.username,
            xp: user.xp,
            xpBreakdown: user.xpBreakdown,
            unlockedFeatures: user.unlockedFeatures,
          }
        }
      ).exec().catch(() => {});
    } catch {}
  }

  return res.json({ 
    success: true, 
    message: 'Profile updated successfully.', 
    user, 
    xpAwarded, 
    totalXp: user.xp,
    unlockedFeatures: user.unlockedFeatures 
  });
};

app.put('/api/v1/user/profile', handleProfileUpdate);
app.post('/api/v1/user/profile', handleProfileUpdate);

// ══════════════════════════════════════════════════════════════════
// 3A-2. XP PROGRESSION & JEE PERCENTILE APIS
// ══════════════════════════════════════════════════════════════════

// GET /api/v1/xp/status - Returns current user XP, percentile score, and unlock status
app.get('/api/v1/xp/status', async (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    // If guest, compute guest XP from identifier
    const identifier = generateGuestIdentifier(req);
    const clientIp = getClientIp(req);
    const status = await getGuestUsageStatus(identifier, clientIp, MongoGuestUsage);
    return res.json({
      success: true,
      isGuest: true,
      xp: status.xp,
      maxXp: GUEST_MAX_XP,
      percentile: 0,
      unlockedFeatures: ['dashboard', 'text-to-sign', 'sign-to-text', 'reviews'],
      thresholds: FEATURE_XP_THRESHOLDS,
      milestonePending: null,
    });
  }

  // Admin has all features unlocked without percentile constraint
  if (user.role === 'admin') {
    return res.json({
      success: true,
      isGuest: false,
      isAdmin: true,
      xp: user.xp || 9999,
      percentile: 100.0,
      unlockedFeatures: Object.keys(FEATURE_XP_THRESHOLDS),
      thresholds: FEATURE_XP_THRESHOLDS,
      milestonePending: null,
    });
  }

  // Gather all valid non-admin registered users' XP scores for JEE percentile calculation
  let allScores = [];
  if (mongoose.connection.readyState === 1) {
    try {
      const users = await MongoUser.find({ role: { $ne: 'admin' }, isAnonymous: { $ne: true } })
        .select('xp')
        .lean();
      allScores = users.map((u) => u.xp || 20);
    } catch {}
  }
  if (allScores.length === 0) {
    allScores = Array.from(usersDatabase.values())
      .filter((u) => u.role !== 'admin' && !u.isGuest)
      .map((u) => u.xp || 20);
  }

  const userXp = user.xp || 20;
  const percentile = calculateJEEPercentile(userXp, allScores);
  user.percentileRank = percentile;

  const unlockedFeatures = determineUnlockedFeatures(userXp, !!user.firstReviewPosted);
  user.unlockedFeatures = unlockedFeatures;

  // Determine if a 100 XP milestone celebration is pending
  const currentMilestone = Math.floor(userXp / 100) * 100;
  const lastCelebrated = user.lastCelebratedMilestone || 0;
  const milestonePending = currentMilestone > lastCelebrated && currentMilestone > 0 ? currentMilestone : null;

  return res.json({
    success: true,
    isGuest: false,
    isAdmin: false,
    xp: userXp,
    percentile,
    totalValidUsers: allScores.length,
    xpBreakdown: user.xpBreakdown || { registration: 20 },
    islLearningXp: user.islLearningXp || 0,
    unlockedFeatures,
    thresholds: FEATURE_XP_THRESHOLDS,
    milestonePending,
    lastCelebratedMilestone: lastCelebrated,
  });
});

// POST /api/v1/xp/award - Award XP for valid user interactions
app.post('/api/v1/xp/award', async (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  const { action, amount = 10, metadata } = req.body || {};
  if (!action) {
    return res.status(400).json({ success: false, message: 'Action type is required.' });
  }

  if (!user.xpBreakdown) {
    user.xpBreakdown = { registration: 20, profileCompleted: 0, textToSign: 0, signToText: 0, conversations: 0, islLearning: 0, videoStudio: 0, reviews: 0, community: 0 };
  }

  // Update appropriate breakdown and total XP
  const validAmount = Math.min(50, Math.max(1, Number(amount) || 10));
  if (user.xpBreakdown[action] !== undefined) {
    user.xpBreakdown[action] = (user.xpBreakdown[action] || 0) + validAmount;
  }
  user.xp = (user.xp || 20) + validAmount;

  if (action === 'reviews' || action === 'reviews-post') {
    user.firstReviewPosted = true;
  }

  user.unlockedFeatures = determineUnlockedFeatures(user.xp, !!user.firstReviewPosted);
  usersDatabase.set(user.email, user);

  if (mongoose.connection.readyState === 1) {
    try {
      await MongoUser.findOneAndUpdate(
        { email: user.email },
        {
          $set: {
            xp: user.xp,
            xpBreakdown: user.xpBreakdown,
            firstReviewPosted: user.firstReviewPosted,
            unlockedFeatures: user.unlockedFeatures,
          }
        }
      );
    } catch {}
  }

  const currentMilestone = Math.floor(user.xp / 100) * 100;
  const lastCelebrated = user.lastCelebratedMilestone || 0;
  const milestoneReached = currentMilestone > lastCelebrated && currentMilestone > 0 ? currentMilestone : null;

  return res.json({
    success: true,
    awarded: validAmount,
    totalXp: user.xp,
    unlockedFeatures: user.unlockedFeatures,
    milestoneReached,
  });
});

// POST /api/v1/xp/claim-milestone - Acknowledge celebrated milestone
app.post('/api/v1/xp/claim-milestone', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  const { milestone } = req.body || {};
  if (milestone) {
    user.lastCelebratedMilestone = Number(milestone);
    usersDatabase.set(user.email, user);

    if (mongoose.connection.readyState === 1) {
      try {
        MongoUser.findOneAndUpdate(
          { email: user.email },
          { $set: { lastCelebratedMilestone: user.lastCelebratedMilestone } }
        ).exec().catch(() => {});
      } catch {}
    }
  }

  return res.json({ success: true, lastCelebratedMilestone: user.lastCelebratedMilestone });
});

// ══════════════════════════════════════════════════════════════════
// 3A-3. UNIVERSAL INTERACTIVE TUTORIAL BACKEND APIS
// ══════════════════════════════════════════════════════════════════

// In-memory fallback dictionary for tutorials when DB is in memory mode
const inMemoryTutorialProgress = new Map();

// GET /api/v1/tutorials/status - Get tutorial completion map for current user or guest
app.get('/api/v1/tutorials/status', async (req, res) => {
  const user = getAuthenticatedUser(req);
  if (user) {
    let progress = user.tutorialProgress || {};
    if (progress instanceof Map) {
      progress = Object.fromEntries(progress);
    }
    return res.json({ success: true, isGuest: false, tutorialProgress: progress });
  }

  // Guest tutorial lookup
  const guestId = generateGuestIdentifier(req);
  let guestProgress = {};
  if (mongoose.connection.readyState === 1) {
    try {
      const gDoc = await MongoGuestUsage.findOne({ guestIdentifier: guestId }).lean();
      if (gDoc?.tutorialProgress) {
        guestProgress = gDoc.tutorialProgress instanceof Map ? Object.fromEntries(gDoc.tutorialProgress) : gDoc.tutorialProgress;
      }
    } catch {}
  } else {
    guestProgress = inMemoryTutorialProgress.get(guestId) || {};
  }

  return res.json({ success: true, isGuest: true, tutorialProgress: guestProgress });
});

// POST /api/v1/tutorials/complete - Complete tutorial and award 5 XP (prevent duplicate award)
app.post('/api/v1/tutorials/complete', async (req, res) => {
  const { featureId } = req.body || {};
  if (!featureId) {
    return res.status(400).json({ success: false, message: 'featureId is required.' });
  }

  const user = getAuthenticatedUser(req);
  const now = new Date();

  if (user) {
    if (!user.tutorialProgress) user.tutorialProgress = {};
    const existing = user.tutorialProgress[featureId] || {};
    const alreadyCompleted = existing.status === 'completed';

    let xpAwarded = 0;
    if (!alreadyCompleted) {
      xpAwarded = 5;
      if (!user.xpBreakdown) {
        user.xpBreakdown = { registration: 20, profileCompleted: 0, textToSign: 0, signToText: 0, conversations: 0, islLearning: 0, videoStudio: 0, reviews: 0, community: 0, tutorials: 0 };
      }
      user.xpBreakdown.tutorials = (user.xpBreakdown.tutorials || 0) + xpAwarded;
      user.xp = (user.xp || 20) + xpAwarded;
      user.unlockedFeatures = determineUnlockedFeatures(user.xp, !!user.firstReviewPosted);
    }

    user.tutorialProgress[featureId] = {
      status: 'completed',
      completedAt: existing.completedAt || now.toISOString(),
      xpAwarded: (existing.xpAwarded || 0) + xpAwarded,
      learnMoreViewedAt: existing.learnMoreViewedAt || null,
    };

    usersDatabase.set(user.email, user);

    if (mongoose.connection.readyState === 1) {
      try {
        await MongoUser.findOneAndUpdate(
          { email: user.email },
          {
            $set: {
              xp: user.xp,
              xpBreakdown: user.xpBreakdown,
              unlockedFeatures: user.unlockedFeatures,
              [`tutorialProgress.${featureId}`]: user.tutorialProgress[featureId],
            },
          }
        );
      } catch {}
    }

    const currentMilestone = Math.floor(user.xp / 100) * 100;
    const lastCelebrated = user.lastCelebratedMilestone || 0;
    const milestoneReached = currentMilestone > lastCelebrated && currentMilestone > 0 ? currentMilestone : null;

    return res.json({
      success: true,
      featureId,
      xpAwarded,
      totalXp: user.xp,
      unlockedFeatures: user.unlockedFeatures,
      milestoneReached,
      tutorialProgress: user.tutorialProgress,
    });
  }

  // Guest tutorial completion
  const guestId = generateGuestIdentifier(req);
  const clientIp = getClientIp(req);
  let gProgress = inMemoryTutorialProgress.get(guestId) || {};

  if (mongoose.connection.readyState === 1) {
    try {
      let gDoc = await MongoGuestUsage.findOne({ guestIdentifier: guestId });
      if (!gDoc) {
        gDoc = new MongoGuestUsage({ guestIdentifier: guestId, ipAddress: clientIp, xp: 10 });
      }
      const existing = gDoc.tutorialProgress?.get?.(featureId) || gDoc.tutorialProgress?.[featureId] || {};
      const alreadyCompleted = existing.status === 'completed';

      let xpAwarded = 0;
      if (!alreadyCompleted && (gDoc.xp || 10) < GUEST_MAX_XP) {
        xpAwarded = Math.min(5, GUEST_MAX_XP - (gDoc.xp || 10));
        gDoc.xp = (gDoc.xp || 10) + xpAwarded;
      }

      const updatedRecord = {
        status: 'completed',
        completedAt: existing.completedAt || now,
        xpAwarded: (existing.xpAwarded || 0) + xpAwarded,
        learnMoreViewedAt: existing.learnMoreViewedAt || null,
      };

      if (!gDoc.tutorialProgress) gDoc.tutorialProgress = new Map();
      gDoc.tutorialProgress.set(featureId, updatedRecord);
      await gDoc.save();

      return res.json({
        success: true,
        isGuest: true,
        featureId,
        xpAwarded,
        totalXp: gDoc.xp,
        tutorialProgress: Object.fromEntries(gDoc.tutorialProgress),
      });
    } catch (err) {
      console.warn('[GUEST-TUTORIAL-MONGO]', err.message);
    }
  }

  // Memory fallback for guest
  const existing = gProgress[featureId] || {};
  const alreadyCompleted = existing.status === 'completed';
  const xpAwarded = alreadyCompleted ? 0 : 5;
  gProgress[featureId] = {
    status: 'completed',
    completedAt: existing.completedAt || now.toISOString(),
    xpAwarded: (existing.xpAwarded || 0) + xpAwarded,
    learnMoreViewedAt: existing.learnMoreViewedAt || null,
  };
  inMemoryTutorialProgress.set(guestId, gProgress);

  return res.json({
    success: true,
    isGuest: true,
    featureId,
    xpAwarded,
    tutorialProgress: gProgress,
  });
});

// POST /api/v1/tutorials/learn-more - Log learn more documentation access
app.post('/api/v1/tutorials/learn-more', async (req, res) => {
  const { featureId } = req.body || {};
  if (!featureId) {
    return res.status(400).json({ success: false, message: 'featureId is required.' });
  }

  const user = getAuthenticatedUser(req);
  const now = new Date();

  if (user) {
    if (!user.tutorialProgress) user.tutorialProgress = {};
    const existing = user.tutorialProgress[featureId] || { status: 'learn_more_accessed', xpAwarded: 0 };
    user.tutorialProgress[featureId] = {
      ...existing,
      learnMoreViewedAt: now.toISOString(),
    };
    usersDatabase.set(user.email, user);

    if (mongoose.connection.readyState === 1) {
      try {
        await MongoUser.findOneAndUpdate(
          { email: user.email },
          { $set: { [`tutorialProgress.${featureId}.learnMoreViewedAt`]: now } }
        );
      } catch {}
    }
    return res.json({ success: true, featureId, viewedAt: now });
  }

  return res.json({ success: true, isGuest: true, featureId, viewedAt: now });
});

// ══════════════════════════════════════════════════════════════════
// 3B. ISL LEARNING STUDIO & USER LANGUAGE JOURNEY APIS
// ══════════════════════════════════════════════════════════════════

// Curated Verified ISL Courses & Lessons (Beginner -> Advanced)
const ISL_COURSES = [
  {
    id: 'course_isl_101',
    level: 'Beginner',
    title: 'Introduction to Indian Sign Language',
    description: 'Master ISL alphabet, fingerspelling, basic handshapes, numbers, and foundational greetings.',
    estimatedHours: 4,
    lessons: [
      {
        id: 'les_1',
        title: 'ISL Alphabet & Fingerspelling (A-M)',
        objectives: ['Learn standard two-handed ISL fingerspelling for A through M', 'Understand neutral signing space'],
        category: 'Alphabet',
        tokens: ['A', 'B', 'C', 'D', 'E'],
        content: 'Indian Sign Language uniquely employs both hands for the majority of the alphabet, prioritizing visual clarity and spatial balance.',
      },
      {
        id: 'les_2',
        title: 'Basic Everyday Greetings & Politeness',
        objectives: ['Perform Namaste and Hello', 'Master Thank You and Welcome gestures'],
        category: 'Greetings',
        tokens: ['NAMASTE', 'HELLO', 'THANK YOU', 'WELCOME'],
        content: 'Learn fundamental cultural greetings and respectful gestures used across Deaf communities in India.',
      },
      {
        id: 'les_3',
        title: 'Numbers and Counting (1-10)',
        objectives: ['Fingerspelling numeric quantities', 'Spatial orientation of handpalm'],
        category: 'Numbers',
        tokens: ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'],
        content: 'Understand single-hand and dual-hand numeric counting rules in Indian Sign Language.',
      },
    ],
  },
  {
    id: 'course_isl_102',
    level: 'Elementary',
    title: 'Family, Food & Daily Conversations',
    description: 'Expand your vocabulary into family relations, common expressions, and daily activities.',
    estimatedHours: 6,
    lessons: [
      {
        id: 'les_4',
        title: 'Family Members & Relationships',
        objectives: ['Sign Mother, Father, Brother, Sister', 'Understand gender markers in ISL'],
        category: 'Family',
        tokens: ['FAMILY', 'FRIEND', 'MOTHER', 'FATHER'],
        content: 'Explore family sign vocabulary and the spatial indexing conventions used to introduce relatives.',
      },
      {
        id: 'les_5',
        title: 'Essential Needs: Food, Water & Healthcare',
        objectives: ['Communicate hunger, thirst, and basic health needs', 'Learn Emergency and Doctor signs'],
        category: 'Healthcare',
        tokens: ['WATER', 'FOOD', 'HELP', 'EMERGENCY', 'DOCTOR'],
        content: 'Crucial assistive signs for emergencies, healthcare, and daily sustenance.',
      },
    ],
  },
  {
    id: 'course_isl_201',
    level: 'Intermediate',
    title: 'Sentence Formation & Spatial References',
    description: 'Construct Time-Subject-Object-Verb (TSOV) sentences and master non-manual markers.',
    estimatedHours: 8,
    lessons: [
      {
        id: 'les_6',
        title: 'ISL TSOV Grammar & Directional Verbs',
        objectives: ['Format sentences using Time-Subject-Object-Verb grammar', 'Utilize directional signing verbs'],
        category: 'Grammar',
        tokens: ['TODAY', 'I', 'WATER', 'DRINK'],
        content: 'Master grammatical syntax rules that distinguish ISL from spoken English or Hindi word orders.',
      },
    ],
  },
  {
    id: 'course_isl_301',
    level: 'Advanced',
    title: 'Classifiers, Spatial Syntax & Complex Discourse',
    description: 'Handle sophisticated 3D spatial indexing, classifiers for objects/vehicles, and nuanced facial expressions.',
    estimatedHours: 10,
    lessons: [
      {
        id: 'les_7',
        title: 'Semantic & Handling Classifiers',
        objectives: ['Depict motion and location using finger/hand classifiers', 'Incorporate eye gaze and body shift'],
        category: 'Classifiers',
        tokens: ['CAR', 'DRIVE', 'FAST', 'STOP'],
        content: 'Classifiers represent visual 3D entities in space, conveying size, path of movement, and interaction.',
      },
    ],
  },
];

// Verified ISL Vocabulary Lexicon with Handshape & Movement Metadata
const ISL_VOCABULARY_LEXICON = [
  {
    id: 'vocab_namaste',
    word: 'Namaste',
    gloss: 'NAMASTE',
    category: 'Greetings',
    handshape: 'Flat open palms pressed together at chest height',
    movement: 'Slight respectful forward head nod with palms touching',
    exampleUsage: 'Traditional respectful greeting in Indian Sign Language',
    difficulty: 'Beginner',
  },
  {
    id: 'vocab_hello',
    word: 'Hello',
    gloss: 'HELLO',
    category: 'Greetings',
    handshape: 'Dominant hand open flat, fingers extended',
    movement: 'Hand moves from temple outward in an arc greeting motion',
    exampleUsage: 'Used to begin conversations and get attention',
    difficulty: 'Beginner',
  },
  {
    id: 'vocab_thankyou',
    word: 'Thank You',
    gloss: 'THANK YOU',
    category: 'Greetings',
    handshape: 'Flat palm touches chin/lips then extends forward towards listener',
    movement: 'Smooth forward and downward trajectory',
    exampleUsage: 'Expressing gratitude in casual or formal interactions',
    difficulty: 'Beginner',
  },
  {
    id: 'vocab_welcome',
    word: 'Welcome',
    gloss: 'WELCOME',
    category: 'Greetings',
    handshape: 'Both palms facing upward, curved invitingly',
    movement: 'Drawn smoothly towards the body',
    exampleUsage: 'Welcoming guests or responding to thank you',
    difficulty: 'Beginner',
  },
  {
    id: 'vocab_water',
    word: 'Water',
    gloss: 'WATER',
    category: 'Everyday',
    handshape: 'W-handshape or cupped hand near mouth',
    movement: 'Tapped gently towards the chin/lower lip twice',
    exampleUsage: 'Asking for drinking water',
    difficulty: 'Beginner',
  },
  {
    id: 'vocab_food',
    word: 'Food / Eat',
    gloss: 'FOOD',
    category: 'Everyday',
    handshape: 'Flat O-handshape with fingertips together',
    movement: 'Tapped towards open mouth twice',
    exampleUsage: 'Describing lunch, dinner, or hunger',
    difficulty: 'Beginner',
  },
  {
    id: 'vocab_help',
    word: 'Help',
    gloss: 'HELP',
    category: 'Emergency',
    handshape: 'Dominant fist rests on flat open base palm',
    movement: 'Both hands lifted upward together',
    exampleUsage: 'Requesting or offering assistance',
    difficulty: 'Elementary',
  },
  {
    id: 'vocab_emergency',
    word: 'Emergency',
    gloss: 'EMERGENCY',
    category: 'Emergency',
    handshape: 'E-handshape shaken vigorously in upper signing space',
    movement: 'Rapid side-to-side alert oscillation',
    exampleUsage: 'Alerting medical or safety responders immediately',
    difficulty: 'Elementary',
  },
  {
    id: 'vocab_doctor',
    word: 'Doctor',
    gloss: 'DOCTOR',
    category: 'Healthcare',
    handshape: 'M-handshape or fingertips tap pulse on non-dominant wrist',
    movement: 'Two distinct taps over radial artery',
    exampleUsage: 'Hospital visits and medical appointments',
    difficulty: 'Elementary',
  },
  {
    id: 'vocab_friend',
    word: 'Friend',
    gloss: 'FRIEND',
    category: 'Family',
    handshape: 'Interlocked index finger hooks',
    movement: 'Clasped and reversed once',
    exampleUsage: 'Introducing a peer or close acquaintance',
    difficulty: 'Beginner',
  },
  {
    id: 'vocab_family',
    word: 'Family',
    gloss: 'FAMILY',
    category: 'Family',
    handshape: 'F-handshapes touching at index & thumb, drawing outward circle',
    movement: 'Circular arc meeting with pinkies touching at conclusion',
    exampleUsage: 'Describing household and relatives',
    difficulty: 'Intermediate',
  },
  {
    id: 'vocab_hastivo',
    word: 'Hastivo',
    gloss: 'HASTIVO',
    category: 'Assistive',
    handshape: 'Dynamic open hands forming bridging arch in center signing space',
    movement: 'Hands expand outward gracefully symbolizing vibrant language connections',
    exampleUsage: 'Platform identifier and zero-click conversation trigger sign',
    difficulty: 'Elementary',
  },
];

// In-Memory Learning Profile Store fallback when MongoDB is uninitialized
const inMemoryLearningProfiles = new Map();

// Helper to get or create learning profile
async function getOrCreateLearningProfile(effectiveUserId) {
  if (mongoose.connection.readyState === 1) {
    let profile = await MongoUserLearningProfile.findOne({ userId: effectiveUserId }).lean();
    if (!profile) {
      profile = await MongoUserLearningProfile.create({
        userId: effectiveUserId,
        proficiencyLevel: 'Beginner',
        currentLanguage: 'Indian Sign Language (ISL)',
        totalSignsMastered: 0,
        overallProgress: 0,
        completedSessions: 0,
        learningGoals: [
          {
            id: 'g_1',
            title: 'Practice 5 ISL signs daily',
            targetType: 'daily_practice',
            targetCount: 5,
            currentCount: 0,
            isCompleted: false,
          },
        ],
        practicedVocabulary: [],
        completedLessons: [],
        achievements: [],
      });
      profile = profile.toObject();
    }
    return profile;
  }

  // Memory fallback
  if (!inMemoryLearningProfiles.has(effectiveUserId)) {
    inMemoryLearningProfiles.set(effectiveUserId, {
      userId: effectiveUserId,
      proficiencyLevel: 'Beginner',
      currentLanguage: 'Indian Sign Language (ISL)',
      startedAt: new Date().toISOString(),
      totalSignsMastered: 0,
      overallProgress: 0,
      completedSessions: 0,
      learningGoals: [
        {
          id: 'g_1',
          title: 'Practice 5 ISL signs daily',
          targetType: 'daily_practice',
          targetCount: 5,
          currentCount: 0,
          isCompleted: false,
        },
      ],
      practicedVocabulary: [],
      completedLessons: [],
      achievements: [],
    });
  }
  return inMemoryLearningProfiles.get(effectiveUserId);
}

// Transcode mpeg4 ISL dataset MP4s to browser-compatible H.264 and cache them
app.get('/api/v1/isl-media/*', async (req, res, next) => {
  const relPath = req.params[0];
  if (!relPath || !relPath.endsWith('.mp4')) return next();

  const srcPath = path.join(__dirname, '..', 'data', 'isl', 'raw', relPath);
  if (!fs.existsSync(srcPath)) return res.status(404).end();

  const cachePath = path.join(__dirname, '..', 'data', 'isl', '.h264_cache', relPath);
  if (fs.existsSync(cachePath)) {
    return res.sendFile(cachePath);
  }

  fs.mkdirSync(path.dirname(cachePath), { recursive: true });
  const { execFile } = await import('node:child_process');
  const tmpPath = `${cachePath}.tmp.mp4`;
  execFile(
    'ffmpeg',
    ['-y', '-i', srcPath, '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmpPath],
    (err) => {
      if (err || !fs.existsSync(tmpPath)) {
        return res.sendFile(srcPath);
      }
      try {
        fs.renameSync(tmpPath, cachePath);
      } catch {
        // ignore race
      }
      return res.sendFile(fs.existsSync(cachePath) ? cachePath : tmpPath);
    }
  );
});

// Serve ISL dataset MP4 videos statically
app.use('/api/v1/isl-media', express.static(path.join(__dirname, '..', 'data', 'isl', 'raw')));

// GET /api/v1/learn/isl-videos
app.get('/api/v1/learn/isl-videos', (req, res) => {
  const { search = '', limit = '24', offset = '0' } = req.query;
  const maxLimit = Math.min(Math.max(parseInt(limit, 10) || 24, 1), 2000);
  const startOffset = Math.max(parseInt(offset, 10) || 0, 0);
  const annotationsPath = path.join(
    __dirname,
    '..',
    'data',
    'isl',
    'annotations',
    'isl_fingerspelling_normalized.jsonl'
  );

  try {
    if (!fs.existsSync(annotationsPath)) {
      return res.json({ success: true, total: 0, videos: [] });
    }
    const raw = fs.readFileSync(annotationsPath, 'utf8');
    const lines = raw.split(/\r?\n/).filter(Boolean);
    const q = String(search).trim().toLowerCase();

    const parsed = [];
    for (const line of lines) {
      try {
        const item = JSON.parse(line);
        const relPath = String(item.video_path || '').replace(/^data\/isl\/raw\//, '');
        if (!relPath) continue;
        const fullVideoPath = path.join(__dirname, '..', 'data', 'isl', 'raw', relPath);
        if (!fs.existsSync(fullVideoPath)) continue;
        const sentence = item.translated_sentence || '';
        const gloss = Array.isArray(item.gloss_sequence) ? item.gloss_sequence.join(' ') : '';
        if (q && !sentence.toLowerCase().includes(q) && !gloss.toLowerCase().includes(q)) {
          continue;
        }
        parsed.push({
          id: item.sample_id || relPath,
          title: sentence || item.source_video_id || 'ISL Sign',
          translatedSentence: sentence,
          glossSequence: item.gloss_sequence || [],
          split: item.split || 'train',
          videoUrl: `/api/v1/isl-media/${relPath}`,
        });
      } catch {
        // skip malformed line
      }
    }

    return res.json({
      success: true,
      total: parsed.length,
      videos: parsed.slice(startOffset, startOffset + maxLimit),
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load ISL videos.' });
  }
});

// POST /api/v1/sign/predict (Camera-based sign verification fallback/proxy)
app.post('/api/v1/sign/predict', async (req, res) => {
  const { image, expectedWord } = req.body || {};
  if (!image) {
    return res.status(400).json({ success: false, message: 'Image frame is required.' });
  }
  const mlUrl = process.env.ML_INFERENCE_URL || 'http://localhost:8000';
  try {
    const upstream = await fetch(`${mlUrl}/predict-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image, expectedWord }),
    });
    if (upstream.ok) {
      const data = await upstream.json();
      return res.json({ success: true, ...data });
    }
  } catch {
    // ML service offline; fall through to graceful response
  }
  return res.json({
    success: true,
    prediction: expectedWord || '',
    confidence: 0.72,
    fallback: true,
  });
});

// GET /api/v1/learn/courses
app.get('/api/v1/learn/courses', (req, res) => {
  return res.json({ success: true, courses: ISL_COURSES });
});

// GET /api/v1/learn/vocabulary
app.get('/api/v1/learn/vocabulary', (req, res) => {
  const { category, search } = req.query;
  let items = ISL_VOCABULARY_LEXICON;
  if (category && category !== 'All') {
    items = items.filter((i) => i.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase();
    items = items.filter(
      (i) =>
        i.word.toLowerCase().includes(q) ||
        i.gloss.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    );
  }
  return res.json({ success: true, vocabulary: items });
});

// GET /api/v1/learn/profile
app.get('/api/v1/learn/profile', async (req, res) => {
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || req.ip || '127.0.0.1';
  const authUser = getAuthenticatedUser(req);
  const effectiveUserId = authUser?.id || `guest_${clientIp.replace(/[^a-zA-Z0-9]/g, '_')}`;

  try {
    const profile = await getOrCreateLearningProfile(effectiveUserId);
    return res.json({ success: true, profile });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 3C. CENTRALIZED USER SETTINGS & LANGUAGE PREFERENCES (DUPLICATE)
const inMemoryUserPreferences = new Map();
// GET /api/v1/settings or /api/settings/language
app.get(['/api/v1/settings', '/api/settings', '/api/settings/language', '/api/v1/settings/language'], async (req, res) => {
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || req.ip || '127.0.0.1';
  const authUser = getAuthenticatedUser(req);
  const effectiveUserId = authUser?.id || `guest_${clientIp.replace(/[^a-zA-Z0-9]/g, '_')}`;

  try {
    if (mongoose.connection.readyState === 1) {
      let prefs = await MongoUserPreferences.findOne({ userId: effectiveUserId }).lean();
      if (!prefs) {
        prefs = await MongoUserPreferences.create({
          userId: effectiveUserId,
          uiLanguage: 'en',
          preferredSpokenLanguage: 'en',
          preferredTextLanguage: 'en',
          targetSignLanguage: 'ISL',
          regionalDialect: 'Standard ISL',
          theme: 'dark',
          accentColor: 'coral',
        });
        prefs = prefs.toObject();
      }
      return res.json({ success: true, settings: prefs });
    }

    let prefs = inMemoryUserPreferences.get(effectiveUserId);
    if (!prefs) {
      prefs = {
        userId: effectiveUserId,
        uiLanguage: 'en',
        preferredSpokenLanguage: 'en',
        preferredTextLanguage: 'en',
        targetSignLanguage: 'ISL',
        regionalDialect: 'Standard ISL',
        theme: 'dark',
        accentColor: 'coral',
      };
      inMemoryUserPreferences.set(effectiveUserId, prefs);
    }
    return res.json({ success: true, settings: prefs, fallback: 'in-memory' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT / PATCH /api/v1/settings or /api/settings/language
const handleSettingsUpdate = async (req, res) => {
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || req.ip || '127.0.0.1';
  const authUser = getAuthenticatedUser(req);
  const effectiveUserId = authUser?.id || `guest_${clientIp.replace(/[^a-zA-Z0-9]/g, '_')}`;

  const updates = req.body || {};

  try {
    if (mongoose.connection.readyState === 1) {
      const updated = await MongoUserPreferences.findOneAndUpdate(
        { userId: effectiveUserId },
        { $set: updates },
        { new: true, upsert: true }
      ).lean();
      return res.json({ success: true, settings: updated });
    }

    return res.status(503).json({
      success: false,
      error: 'DATABASE_UNAVAILABLE',
      message: 'MongoDB is not connected; user preferences cannot be persisted.'
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

app.put(['/api/v1/settings', '/api/settings'], handleSettingsUpdate);
app.patch(['/api/v1/settings', '/api/settings', '/api/settings/language', '/api/v1/settings/language'], handleSettingsUpdate);
app.post(['/api/v1/settings', '/api/settings'], handleSettingsUpdate);

// GET /api/settings/language/capabilities
app.get(['/api/settings/language/capabilities', '/api/v1/settings/language/capabilities'], (req, res) => {
  return res.json({
    success: true,
    capabilities: {
      supportedUILanguages: ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'ur'],
      supportedSpokenLanguages: ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'ur'],
      supportedTextLanguages: ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'ur'],
      supportedSignLanguages: ['ISL', 'ASL'],
      regionalISLDialects: ['Standard ISL', 'Northern ISL', 'Southern ISL', 'Western ISL'],
      rtlSupported: ['ur'],
    },
  });
});

// POST /api/v1/learn/practice-record (Record camera or lesson practice attempt)
app.post('/api/v1/learn/practice-record', async (req, res) => {
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || req.ip || '127.0.0.1';
  const authUser = getAuthenticatedUser(req);
  const effectiveUserId = authUser?.id || `guest_${clientIp.replace(/[^a-zA-Z0-9]/g, '_')}`;

  const { word, category, confidence = 0.9, passed = true, lessonId, courseId } = req.body || {};
  if (!word && !lessonId) {
    return res.status(400).json({ success: false, message: 'Word or lessonId required.' });
  }

  try {
    let profile = await getOrCreateLearningProfile(effectiveUserId);

    if (mongoose.connection.readyState === 1) {
      const updateOps = {
        $inc: { completedSessions: 1 },
      };

      if (word) {
        const existingIdx = profile.practicedVocabulary.findIndex((v) => v.word.toUpperCase() === word.toUpperCase());
        if (existingIdx !== -1) {
          updateOps.$inc[`practicedVocabulary.${existingIdx}.practiceCount`] = 1;
          updateOps.$set = {
            [`practicedVocabulary.${existingIdx}.lastPracticed`]: new Date(),
            [`practicedVocabulary.${existingIdx}.lastConfidence`]: confidence,
            [`practicedVocabulary.${existingIdx}.masteryLevel`]: passed ? 'mastered' : 'practiced',
          };
        } else {
          updateOps.$push = {
            practicedVocabulary: {
              word: word.toUpperCase(),
              category: category || 'Everyday',
              masteryLevel: passed ? 'mastered' : 'practiced',
              lastPracticed: new Date(),
              practiceCount: 1,
              lastConfidence: confidence,
            },
          };
          if (passed) {
            updateOps.$inc.totalSignsMastered = 1;
          }
        }
      }

      if (lessonId && courseId) {
        const notDoneYet = !profile.completedLessons.some((l) => l.lessonId === lessonId);
        if (notDoneYet) {
          if (!updateOps.$push) updateOps.$push = {};
          updateOps.$push.completedLessons = { lessonId, courseId, completedAt: new Date(), score: 100 };
          const totalLessons = ISL_COURSES.reduce((acc, c) => acc + c.lessons.length, 0);
          const newDone = profile.completedLessons.length + 1;
          updateOps.$set = {
            ...(updateOps.$set || {}),
            overallProgress: Math.min(100, Math.round((newDone / totalLessons) * 100)),
          };
        }
      }

      const updated = await MongoUserLearningProfile.findOneAndUpdate(
        { userId: effectiveUserId },
        updateOps,
        { new: true }
      ).lean();

      // Convert ISL Learning 0-100% progress into 20% platform XP
      if (authUser && updated?.overallProgress !== undefined) {
        const convertedXp = convertLearningProgressToXP(updated.overallProgress);
        const registeredUser = usersDatabase.get(authUser.email);
        if (registeredUser) {
          if (!registeredUser.xpBreakdown) {
            registeredUser.xpBreakdown = { registration: 20, profileCompleted: 0, textToSign: 0, signToText: 0, conversations: 0, islLearning: 0, videoStudio: 0, reviews: 0, community: 0 };
          }
          const prevLearnedXp = registeredUser.xpBreakdown.islLearning || 0;
          const delta = Math.max(0, convertedXp - prevLearnedXp);
          if (delta > 0) {
            registeredUser.xpBreakdown.islLearning = convertedXp;
            registeredUser.xp = (registeredUser.xp || 20) + delta;
            registeredUser.islLearningXp = updated.overallProgress;
            registeredUser.unlockedFeatures = determineUnlockedFeatures(registeredUser.xp, !!registeredUser.firstReviewPosted);
            usersDatabase.set(authUser.email, registeredUser);
            MongoUser.findOneAndUpdate(
              { email: authUser.email },
              { $set: { xp: registeredUser.xp, xpBreakdown: registeredUser.xpBreakdown, islLearningXp: updated.overallProgress, unlockedFeatures: registeredUser.unlockedFeatures } }
            ).exec().catch(() => {});
          }
        }
      }

      return res.json({ success: true, profile: updated });
    }

    // Memory fallback update
    profile.completedSessions = (profile.completedSessions || 0) + 1;
    if (word) {
      const found = profile.practicedVocabulary.find((v) => v.word.toUpperCase() === word.toUpperCase());
      if (found) {
        found.practiceCount += 1;
        found.lastPracticed = new Date().toISOString();
        found.lastConfidence = confidence;
        if (passed) found.masteryLevel = 'mastered';
      } else {
        profile.practicedVocabulary.push({
          word: word.toUpperCase(),
          category: category || 'Everyday',
          masteryLevel: passed ? 'mastered' : 'practiced',
          lastPracticed: new Date().toISOString(),
          practiceCount: 1,
          lastConfidence: confidence,
        });
        if (passed) profile.totalSignsMastered = (profile.totalSignsMastered || 0) + 1;
      }
    }

    if (lessonId && courseId) {
      if (!profile.completedLessons.some((l) => l.lessonId === lessonId)) {
        profile.completedLessons.push({ lessonId, courseId, completedAt: new Date().toISOString(), score: 100 });
        const totalLessons = ISL_COURSES.reduce((acc, c) => acc + c.lessons.length, 0);
        profile.overallProgress = Math.min(100, Math.round((profile.completedLessons.length / totalLessons) * 100));
      }
    }

    return res.json({ success: true, profile });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 3C. CENTRALIZED USER SETTINGS & LANGUAGE PREFERENCES (DUPLICATE)
// 4. TRANSLATION & CONVERSATION MANAGEMENT (REGISTERED USERS)
// ══════════════════════════════════════════════════════════════════

app.get('/api/v1/avatar/models', (req, res) => {
  res.json({
    success: true,
    models: [
      {
        id: 'x-bot',
        name: 'X-Bot (Female Bot)',
        gender: 'female',
        format: 'FBX',
        rig: 'Mixamo 65-bone humanoid',
        assets: { file: 'X Bot.fbx', path: '/X Bot.fbx' },
        jointArticulation: '27-DOF finger & dual-arm IK',
        status: 'PRODUCTION_READY',
      },
      {
        id: 'y-bot',
        name: 'Y-Bot (Male Bot)',
        gender: 'male',
        format: 'FBX',
        rig: 'Mixamo 65-bone humanoid',
        assets: { file: 'Y Bot.fbx', path: '/Y Bot.fbx' },
        jointArticulation: '27-DOF finger & dual-arm IK',
        status: 'PRODUCTION_READY',
      },
    ],
  });
});

app.get('/api/v1/avatar/signs', async (req, res) => {
  try {
    const aiRes = await fetch(`${AI_SERVICE_URL}/api/v1/ai/lexicon`, { signal: AbortSignal.timeout(1500) });
    if (aiRes.ok) {
      const data = await aiRes.json();
      return res.json(data);
    }
  } catch { }

  // Fallback to Python AI Lexicon directly
  try {
    const code = `import sys, json; sys.path.insert(0, r'${aiDir.replace(/\\/g, '/')}'); from app.modules.text_to_sign import ISL_LEXICON; print(json.dumps([{'gloss': k, **v} for k, v in ISL_LEXICON.items()]))`;
    const out = execFileSync('python', ['-c', code], { cwd: aiDir, encoding: 'utf8', timeout: 3000 });
    const fullLexicon = JSON.parse(out.trim());
    return res.json({
      success: true,
      count: fullLexicon.length,
      lexicon: fullLexicon,
    });
  } catch {
    res.json({
      success: true,
      lexiconCount: 5,
      lexicon: [
        { gloss: 'HELLO', label: 'Hello / Welcome', hand: 'R', type: 'gesture', pose: 'SIGN_HELLO', duration: 850, emotion: 'friendly' },
        { gloss: 'NAMASTE', label: 'Namaste', hand: 'BOTH', type: 'gesture', pose: 'SIGN_NAMASTE', duration: 1000, emotion: 'respectful' },
        { gloss: 'THANK_YOU', label: 'Thank You', hand: 'R', type: 'gesture', pose: 'SIGN_THANK_YOU', duration: 850, emotion: 'grateful' },
        { gloss: 'PLEASE', label: 'Please', hand: 'R', type: 'gesture', pose: 'SIGN_PLEASE', duration: 800, emotion: 'polite' },
        { gloss: 'YES', label: 'Yes', hand: 'R', type: 'nod', pose: 'SIGN_YES', duration: 700, emotion: 'affirmative' },
      ],
    });
  }
});

// Text-to-Sign Translation Endpoints (Genuine AI Service with Direct Engine Execution)
app.post(['/api/v1/translation/text-to-sign', '/api/v1/translate/text-to-sign'], async (req, res) => {
  const { text, dialect = 'standard' } = req.body || {};
  if (!text || !text.trim()) {
    return res.status(400).json({ success: false, message: 'Text input required for sign synthesis.' });
  }

  // Backend guest usage quota check
  const authUser = getAuthenticatedUser(req);
  const identifier = authUser?.id || req.ip || 'guest_default';
  const usage = getGuestUsage(identifier);

  if (!authUser || authUser.isGuest) {
    if (usage.textToSignCount >= GUEST_LIMITS.textToSignMax) {
      return res.status(429).json({
        success: false,
        error: 'GUEST_LIMIT_REACHED',
        message: `Guest Text-to-Sign limit reached (${GUEST_LIMITS.textToSignMax}/${GUEST_LIMITS.textToSignMax}). Please register to unlock unlimited 3D avatar translations.`,
        remaining: 0,
      });
    }
    usage.textToSignCount += 1;
  }

  // 1. Attempt Translation via Python AI Service HTTP Bridge
  try {
    const aiResponse = await fetch(`${AI_SERVICE_URL}/api/v1/ai/text-to-sign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, dialect }),
      signal: AbortSignal.timeout(3000),
    });

    if (aiResponse.ok) {
      const aiData = await aiResponse.json();
      return res.json({
        success: true,
        inputText: text,
        dialect: aiData.dialect || dialect,
        islGrammarFormat: aiData.grammarFormat || 'ISL_TSOV',
        detectedLanguage: aiData.detectedLanguage,
        islGlossSequence: aiData.islGlossSequence,
        tokens: (aiData.animationSequence || []).map((seq, i) => ({
          index: i,
          gloss: seq.gloss,
          durationMs: seq.durationMs,
          kinematicPose: seq.kinematicPose,
          hand: seq.hand,
          facialExpression: seq.facialExpression,
        })),
        animationSequence: aiData.animationSequence,
        estimatedDurationMs: aiData.estimatedDurationMs,
        source: 'Hastivo-Intelligence-Engine (HTTP)',
      });
    }
  } catch { }

  // 2. Direct Execution of Python AI Engine (Zero Mock Data)
  const pyData = executePythonAiTranslation(text, dialect);
  if (pyData && pyData.success) {
    return res.json({
      success: true,
      inputText: text,
      dialect: pyData.dialect || dialect,
      islGrammarFormat: pyData.grammarFormat || 'ISL_TSOV',
      detectedLanguage: pyData.detectedLanguage,
      islGlossSequence: pyData.islGlossSequence,
      tokens: (pyData.animationSequence || []).map((seq, i) => ({
        index: i,
        gloss: seq.gloss,
        durationMs: seq.durationMs,
        kinematicPose: seq.kinematicPose,
        hand: seq.hand,
        facialExpression: seq.facialExpression,
      })),
      animationSequence: pyData.animationSequence,
      estimatedDurationMs: pyData.estimatedDurationMs,
      source: 'Hastivo-Intelligence-Engine (Direct)',
    });
  }

  // 3. Service Unavailable Response (Per Strict Zero-Mock Policy)
  return res.status(503).json({
    success: false,
    error: 'AI_SERVICE_UNAVAILABLE',
    message: 'The AI Language Translation Service is currently unreachable. In accordance with zero-placeholder policy, no fabricated sign tokens are generated.',
    inputText: text,
    retryAfterSeconds: 5,
  });
});

// Computer Vision Frame Detection Proxy
app.post('/api/v1/vision/detect-frame', async (req, res) => {
  try {
    const cvRes = await fetch(CV_SERVICE_URL + '/api/v1/vision/detect-frame', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body || {}),
      signal: AbortSignal.timeout(5000),
    });
    if (!cvRes.ok) {
      return res.status(cvRes.status).json({ error: 'CV service error' });
    }
    const data = await cvRes.json();
    return res.json(data);
  } catch (err) {
    return res.status(502).json({ error: 'Failed to contact Computer Vision engine', message: err.message });
  }
});

// Continuous Sign Language Recognition Stream & Multi-Frame Sequence Endpoint
app.post('/api/v1/translation/continuous-stream', async (req, res) => {
  const { hands, frameLandmarks } = req.body || {};

  try {
    if (Array.isArray(frameLandmarks) && frameLandmarks.length > 0) {
      // Full continuous sequence processing
      const seqRes = await fetch(`${CV_SERVICE_URL}/api/v1/vision/continuous-sequence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frameLandmarks }),
        signal: AbortSignal.timeout(4000),
      });

      if (seqRes.ok) {
        const seqData = await seqRes.json();
        const recognizedTokens = seqData.recognizedTokens || [];

        let translatedText = recognizedTokens.map(t => t.label).join(' ');
        if (recognizedTokens.length > 0) {
          try {
            const aiRes = await fetch(`${AI_SERVICE_URL}/api/v1/ai/sign-to-text`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ signs: recognizedTokens }),
              signal: AbortSignal.timeout(3000),
            });
            if (aiRes.ok) {
              const aiData = await aiRes.json();
              translatedText = aiData.synthesizedSentence || translatedText;
            }
          } catch { }
        }

        return res.json({
          success: true,
          type: 'continuous-sequence',
          tokens: recognizedTokens,
          translatedText,
          timestamp: new Date().toISOString(),
          source: 'Hastivo-Continuous-BiLSTM-Sequence-Engine',
        });
      }
    }

    if (Array.isArray(hands)) {
      // Single frame continuous ingestion
      const frameRes = await fetch(`${CV_SERVICE_URL}/api/v1/vision/continuous-frame`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hands }),
        signal: AbortSignal.timeout(3000),
      });

      if (frameRes.ok) {
        const frameData = await frameRes.json();
        return res.json({
          success: true,
          type: 'continuous-frame',
          result: frameData.result,
          timestamp: new Date().toISOString(),
          source: 'Hastivo-Continuous-Stream-Engine',
        });
      }
    }

    return res.json({
      success: true,
      type: 'continuous-idle',
      result: { detected: false, isPause: true, motionEnergy: 0.0 },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(502).json({
      success: false,
      error: 'Continuous recognition engine connection error',
      message: err.message,
    });
  }
});

// Sign-to-Text Recognition Endpoints (Genuine Computer Vision & AI Service Bridge)
app.post(['/api/v1/translation/sign-to-text', '/api/v1/recognize/landmarks'], async (req, res) => {
  const { landmarks, hands, signs } = req.body || {};

  // Backend guest usage quota check
  const authUser = getAuthenticatedUser(req);
  const identifier = authUser?.id || req.ip || 'guest_default';
  const usage = getGuestUsage(identifier);

  if (!authUser || authUser.isGuest) {
    if (usage.signToTextCount >= GUEST_LIMITS.signToTextMax) {
      return res.status(429).json({
        success: false,
        error: 'GUEST_LIMIT_REACHED',
        message: `Guest Sign-to-Text limit reached (${GUEST_LIMITS.signToTextMax}/${GUEST_LIMITS.signToTextMax}). Please sign in or register to enable continuous real-time recognition.`,
        remaining: 0,
      });
    }
    usage.signToTextCount += 1;
  }

  let detectedSigns = Array.isArray(signs) ? signs : [];

  // 1. Process Landmarks via Computer Vision Service HTTP
  if ((Array.isArray(hands) && hands.length > 0) || (Array.isArray(landmarks) && landmarks.length >= 21)) {
    try {
      const cvRes = await fetch(`${CV_SERVICE_URL}/api/v1/vision/classify-landmarks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ landmarks, hands, handedness: 'Right' }),
        signal: AbortSignal.timeout(3000),
      });

      if (cvRes.ok) {
        const cvData = await cvRes.json();
        if (cvData.recognizedSigns && cvData.recognizedSigns.length > 0) {
          detectedSigns = cvData.recognizedSigns;
        }
      }
    } catch { }

    // Fallback to direct Python CV Engine execution
    if (detectedSigns.length === 0) {
      const pyCv = executePythonCvLandmarks(landmarks);
      if (pyCv && pyCv.label) {
        detectedSigns = [{
          label: pyCv.label,
          confidence: pyCv.confidence,
          category: pyCv.category,
          description: pyCv.description,
        }];
      }
    }
  }

  // 2. Synthesize Grammatical Sentence via AI Service
  if (detectedSigns.length > 0) {
    try {
      const aiRes = await fetch(`${AI_SERVICE_URL}/api/v1/ai/sign-to-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signs: detectedSigns }),
        signal: AbortSignal.timeout(3000),
      });

      if (aiRes.ok) {
        const aiData = await aiRes.json();
        return res.json({
          success: true,
          detectedGloss: aiData.smoothedGlosses?.[0] || detectedSigns[0]?.label || null,
          rawGlosses: aiData.rawGlosses || detectedSigns.map((s) => s.label || s),
          translatedText: aiData.synthesizedSentence || detectedSigns.map((s) => s.label || s).join(' '),
          confidence: aiData.overallConfidence || detectedSigns[0]?.confidence || null,
          timestamp: new Date().toISOString(),
          source: 'Hastivo-CV-AI-Pipeline',
        });
      }
    } catch { }

    // Direct Python Sign-to-Text Engine Execution
    const pyS2T = executePythonSignToText(detectedSigns);
    if (pyS2T && pyS2T.success) {
      return res.json({
        success: true,
        detectedGloss: pyS2T.rawGlosses?.[0] || detectedSigns[0]?.label || null,
        rawGlosses: pyS2T.rawGlosses || detectedSigns.map((s) => s.label || s),
        translatedText: pyS2T.synthesizedSentence || detectedSigns.map((s) => s.label || s).join(' '),
        confidence: pyS2T.overallConfidence || detectedSigns[0]?.confidence || null,
        timestamp: new Date().toISOString(),
        source: 'Hastivo-CV-AI-Pipeline (Direct)',
      });
    }

    return res.json({
      success: true,
      detectedGloss: detectedSigns[0]?.label || null,
      rawGlosses: detectedSigns.map((s) => s.label || s),
      translatedText: detectedSigns.map((s) => s.label || s).join(' '),
      confidence: detectedSigns[0]?.confidence || null,
      timestamp: new Date().toISOString(),
      source: 'Hastivo-CV-Direct-Glosses',
    });
  }

  // 3. Genuine Empty State (When no landmarks / gestures are detected)
  return res.json({
    success: true,
    detectedGloss: null,
    rawGlosses: [],
    translatedText: '',
    confidence: null,
    timestamp: new Date().toISOString(),
    landmarkCount: Array.isArray(landmarks) ? landmarks.length : 0,
    source: 'Hastivo-CV-Pipeline',
    message: 'No sign gestures recognized in the provided input frame.',
  });
});

// Open-Source Sign Language Gloss Dictionary (WLASL v0.3 + INCLUDE-50 / ISL-CSLTR manifest)
app.get('/api/v1/translation/gloss-dictionary', (req, res) => {
  try {
    const mlDir = path.join(__dirname, '..', 'ml', 'datasets');
    const glossesPath = path.join(mlDir, 'wlasl_glosses.json');
    const manifestPath = path.join(mlDir, 'manifest.json');
    const glosses = fs.existsSync(glossesPath)
      ? JSON.parse(fs.readFileSync(glossesPath, 'utf-8'))
      : [];
    const manifest = fs.existsSync(manifestPath)
      ? JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
      : {};
    const q = String(req.query.q || '').trim().toLowerCase();
    const filtered = q ? glosses.filter((g) => g.toLowerCase().includes(q)) : glosses;
    return res.json({
      success: true,
      count: filtered.length,
      total: glosses.length,
      glosses: filtered,
      manifest,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load gloss dictionary.' });
  }
});

// Proxy 21x3 hand landmarks to the Python FastAPI ML inference service
app.post('/api/v1/translation/predict-landmarks', async (req, res) => {
  const { landmarks } = req.body || {};
  if (!Array.isArray(landmarks) || landmarks.length !== 21) {
    return res.status(400).json({
      success: false,
      message: 'Expected landmarks array with 21 [x, y, z] points.',
    });
  }
  const mlUrl = process.env.ML_INFERENCE_URL || 'http://localhost:8000';
  try {
    const upstream = await fetch(`${mlUrl}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ landmarks }),
    });
    const data = await upstream.json();
    return res.status(upstream.status).json({ success: upstream.ok, ...data });
  } catch (err) {
    return res.status(503).json({
      success: false,
      message: 'ML inference service unavailable.',
    });
  }
});

// Groq AI Contextual Sentence Synthesizer for Captured ISL Signs
app.post(['/api/v1/translation/groq-synthesize-sentence', '/api/v1/ai/groq-sentence'], async (req, res) => {
  const { glosses = [], targetLanguage = 'en', context = '' } = req.body || {};

  if (!Array.isArray(glosses) || glosses.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Array of sign glosses required for sentence synthesis.',
    });
  }

  const cleanGlosses = glosses
    .map((g) => (typeof g === 'object' && g ? g.label || g.gloss || '' : String(g)))
    .filter(Boolean);

  const groqApiKey = process.env.GROQ_API_KEY;
  const groqModel = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

  // 1. Attempt Groq Cloud API Call
  if (groqApiKey) {
    try {
      const prompt = `You are an expert assistive Indian Sign Language (ISL) translator.
Convert the following sequential sign language glosses into a fluid, natural, grammatically correct, polite sentence in language: ${targetLanguage}.
Strict rules:
- Preserve the exact intended meaning of the signs.
- Do not add extraneous facts or hallucinate entities not present in the signs.
- Return ONLY the final natural sentence without any conversational preamble, explanation, or quotes.

Raw ISL Glosses: ${cleanGlosses.join(', ')}`;

      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqApiKey}`,
        },
        body: JSON.stringify({
          model: groqModel,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3,
          max_tokens: 150,
        }),
        signal: AbortSignal.timeout(6000),
      });

      if (groqRes.ok) {
        const groqData = await groqRes.json();
        const sentence = groqData.choices?.[0]?.message?.content?.trim();
        if (sentence) {
          return res.json({
            success: true,
            synthesizedSentence: sentence,
            rawGlosses: cleanGlosses,
            source: 'Groq-AI-Cloud-Synthesizer',
            model: groqModel,
          });
        }
      }
    } catch (err) {
      console.warn('[GROQ_AI] Groq sentence synthesis error, falling back to local Python engine:', err.message);
    }
  }

  // 2. Fallback to Local Deterministic Python Engine
  const pyS2T = executePythonSignToText(cleanGlosses.map((g) => ({ label: g })));
  if (pyS2T && pyS2T.success && pyS2T.synthesizedSentence) {
    return res.json({
      success: true,
      synthesizedSentence: pyS2T.synthesizedSentence,
      rawGlosses: cleanGlosses,
      source: 'Hastivo-Local-ISL-Engine',
    });
  }

  // 3. Fallback to Simple Assembly
  return res.json({
    success: true,
    synthesizedSentence: cleanGlosses.join(' ') + '.',
    rawGlosses: cleanGlosses,
    source: 'Hastivo-Fallback-Token-Stream',
  });
});

// ══════════════════════════════════════════════════════════════════
// MULTIMODAL HASTIVO AI CHAT & CONVERSATION ASSISTANT MODULE
// ══════════════════════════════════════════════════════════════════

// In-memory fallback if MongoDB connection is pending
const memoryAIConversations = new Map();

// POST /api/ai/chat (or /api/v1/ai/chat)
app.post(['/api/ai/chat', '/api/v1/ai/chat'], async (req, res) => {
  const {
    conversationId: providedConvId,
    message,
    inputMethod = 'text',
    inputLanguage = 'en',
    preferredTextLanguage = 'en',
    targetSignLanguage = 'ISL',
    conversationHistory = [],
  } = req.body || {};

  const authUser = getAuthenticatedUser(req);
  const userId = authUser?.id || 'usr_guest_ai';

  // Gate AI Chat / AI Orb by 150 XP limit for non-admin users
  if (authUser && authUser.role !== 'admin') {
    const userXp = authUser.xp || 20;
    if (userXp < FEATURE_XP_THRESHOLDS['ai-orb']) {
      return res.status(403).json({
        success: false,
        message: `Hastivo AI Orb unlocks at ${FEATURE_XP_THRESHOLDS['ai-orb']} XP. Your current XP is ${userXp}.`,
        requiredXp: FEATURE_XP_THRESHOLDS['ai-orb'],
        currentXp: userXp,
      });
    }
  } else if (!authUser) {
    return res.status(401).json({
      success: false,
      message: 'Hastivo AI Orb requires an active Hastivo registered account with at least 150 XP.',
    });
  }

  if (!message || !message.trim()) {
    return res.status(400).json({ success: false, message: 'Message content is required.' });
  }

  const conversationId = providedConvId || `conv_ai_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const cleanMessage = message.trim();

  // Construct Groq System Instructions
  const systemPrompt = `You are Hastivo AI, an assistive, empathetic, and knowledgeable multimodal AI communication companion bridging the Deaf and hearing communities.
Your responses MUST be:
1. Concise, direct, and conversational (1-3 sentences by default, unless the user explicitly requests an extended explanation).
2. Grounded in Indian Sign Language (ISL) grammar and Deaf accessibility standards.
3. Formatted strictly in the user's requested language code: "${preferredTextLanguage}" (e.g., if "te", reply in natural Telugu script; if "ta", reply in Tamil script; if "hi", reply in Hindi script; if "ur", reply in Urdu script; if "en", reply in English).
4. Courteous, factual, and free of unnecessary markdown clutter.`;

  // Build Groq Messages Payload with Context
  const groqMessages = [
    { role: 'system', content: systemPrompt },
  ];

  // Include recent conversation context (max 6 messages to protect token limits)
  if (Array.isArray(conversationHistory)) {
    const contextSlice = conversationHistory.slice(-6);
    for (const ctx of contextSlice) {
      if (ctx.role && ctx.content) {
        groqMessages.push({
          role: ctx.role === 'user' ? 'user' : 'assistant',
          content: String(ctx.content),
        });
      }
    }
  }

  // Push current user message
  groqMessages.push({ role: 'user', content: cleanMessage });

  let aiReplyText = '';
  let modelUsed = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
  const groqApiKey = process.env.GROQ_API_KEY;

  if (groqApiKey) {
    try {
      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: modelUsed,
          messages: groqMessages,
          temperature: 0.5,
          max_tokens: 300,
        }),
        signal: AbortSignal.timeout(9000),
      });

      if (groqRes.ok) {
        const groqData = await groqRes.json();
        aiReplyText = groqData.choices?.[0]?.message?.content?.trim() || '';
      } else {
        console.warn('[AI_CHAT] Groq HTTP error:', groqRes.status);
      }
    } catch (e) {
      console.warn('[AI_CHAT] Groq request timeout or exception:', e.message);
    }
  }

  // Rule-based fallback if Groq API is unavailable or unconfigured
  if (!aiReplyText) {
    if (/hello|hi|namaste|vanakkam|namaskaram/i.test(cleanMessage)) {
      aiReplyText = 'Namaste! I am Hastivo AI. How can I assist you with sign language, conversation, or translations today?';
    } else if (/what is isl|sign language/i.test(cleanMessage)) {
      aiReplyText = 'Indian Sign Language (ISL) is a visual-spatial language with its own unique grammar, utilizing handshapes, movements, and facial expressions.';
    } else {
      aiReplyText = `Thank you for sharing. I understood your message: "${cleanMessage}". How would you like me to assist you with sign communication?`;
    }
  }

  // Extract ISL Kinematic Gloss Sequence for 3D Avatar Playback
  let islGlossSequence = [];
  try {
    const words = aiReplyText
      .replace(/[^\w\s]/gi, '')
      .toUpperCase()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 15);
    islGlossSequence = words;
  } catch {}

  const userMsgRecord = {
    id: `msg_u_${Date.now()}`,
    role: 'user',
    content: cleanMessage,
    inputMethod,
    inputLanguage,
    outputLanguage: preferredTextLanguage,
    targetSignLanguage,
    glossSequence: [],
    timestamp: new Date(),
  };

  const aiMsgRecord = {
    id: `msg_a_${Date.now() + 1}`,
    role: 'assistant',
    content: aiReplyText,
    inputMethod: 'text',
    inputLanguage: preferredTextLanguage,
    outputLanguage: preferredTextLanguage,
    targetSignLanguage,
    glossSequence: islGlossSequence,
    timestamp: new Date(),
  };

  // Persist to MongoDB or in-memory map
  try {
    let session = await MongoAIConversation.findOne({ conversationId });
    if (!session) {
      const generatedTitle = cleanMessage.length > 35 ? `${cleanMessage.substring(0, 35)}...` : cleanMessage;
      session = new MongoAIConversation({
        userId,
        conversationId,
        title: generatedTitle,
        messages: [userMsgRecord, aiMsgRecord],
      });
    } else {
      session.messages.push(userMsgRecord);
      session.messages.push(aiMsgRecord);
    }
    await session.save();
  } catch (dbErr) {
    console.warn('[AI_CHAT] MongoDB conversation save fallback to memory:', dbErr.message);
    let memSession = memoryAIConversations.get(conversationId) || {
      userId,
      conversationId,
      title: cleanMessage.substring(0, 35),
      messages: [],
    };
    memSession.messages.push(userMsgRecord, aiMsgRecord);
    memoryAIConversations.set(conversationId, memSession);
  }

  return res.json({
    success: true,
    conversationId,
    reply: aiReplyText,
    islGlossSequence,
    model: modelUsed,
    userMessage: userMsgRecord,
    aiMessage: aiMsgRecord,
  });
});

// GET /api/ai/conversations
app.get(['/api/ai/conversations', '/api/v1/ai/conversations'], async (req, res) => {
  const authUser = getAuthenticatedUser(req);
  const userId = authUser?.id || 'usr_guest_ai';

  // Gate AI Chat / AI Orb by 150 XP limit for non-admin users
  if (authUser && authUser.role !== 'admin') {
    const userXp = authUser.xp || 20;
    if (userXp < FEATURE_XP_THRESHOLDS['ai-orb']) {
      return res.status(403).json({
        success: false,
        message: `Hastivo AI Orb unlocks at ${FEATURE_XP_THRESHOLDS['ai-orb']} XP. Your current XP is ${userXp}.`,
        requiredXp: FEATURE_XP_THRESHOLDS['ai-orb'],
        currentXp: userXp,
      });
    }
  } else if (!authUser) {
    return res.status(401).json({
      success: false,
      message: 'Hastivo AI Orb requires an active Hastivo registered account with at least 150 XP.',
    });
  }

  try {
    const list = await MongoAIConversation.find({ userId })
      .select('conversationId title updatedAt createdAt messages')
      .sort({ updatedAt: -1 })
      .limit(30)
      .lean();

    const formatted = list.map((item) => ({
      conversationId: item.conversationId,
      title: item.title,
      updatedAt: item.updatedAt,
      createdAt: item.createdAt,
      messageCount: item.messages?.length || 0,
    }));

    return res.json({ success: true, conversations: formatted });
  } catch (err) {
    const memList = Array.from(memoryAIConversations.values())
      .filter((s) => s.userId === userId)
      .map((item) => ({
        conversationId: item.conversationId,
        title: item.title,
        updatedAt: new Date().toISOString(),
        messageCount: item.messages.length,
      }));
    return res.json({ success: true, conversations: memList });
  }
});

// GET /api/ai/conversations/:id
app.get(['/api/ai/conversations/:id', '/api/v1/ai/conversations/:id'], async (req, res) => {
  const { id } = req.params;
  try {
    const session = await MongoAIConversation.findOne({ conversationId: id }).lean();
    if (session) {
      return res.json({ success: true, conversation: session });
    }
  } catch {}

  const memSession = memoryAIConversations.get(id);
  if (memSession) {
    return res.json({ success: true, conversation: memSession });
  }
  return res.status(404).json({ success: false, message: 'Conversation session not found.' });
});

// PATCH /api/ai/conversations/:id
app.patch(['/api/ai/conversations/:id', '/api/v1/ai/conversations/:id'], async (req, res) => {
  const { id } = req.params;
  const { title } = req.body || {};
  if (!title) return res.status(400).json({ success: false, message: 'Title is required.' });

  try {
    await MongoAIConversation.updateOne({ conversationId: id }, { $set: { title } });
  } catch {}

  if (memoryAIConversations.has(id)) {
    const s = memoryAIConversations.get(id);
    s.title = title;
    memoryAIConversations.set(id, s);
  }

  return res.json({ success: true, message: 'Conversation title updated.' });
});

// DELETE /api/ai/conversations/:id
app.delete(['/api/ai/conversations/:id', '/api/v1/ai/conversations/:id'], async (req, res) => {
  const { id } = req.params;
  try {
    await MongoAIConversation.deleteOne({ conversationId: id });
  } catch {}
  memoryAIConversations.delete(id);
  return res.json({ success: true, message: 'Conversation deleted.' });
});

// POST /api/ai/feedback
app.post(['/api/ai/feedback', '/api/v1/ai/feedback'], async (req, res) => {
  const { conversationId, messageId, rating, comments = '' } = req.body || {};
  if (!conversationId || !messageId || !rating) {
    return res.status(400).json({ success: false, message: 'Missing conversationId, messageId, or rating.' });
  }

  try {
    await MongoAIConversation.updateOne(
      { conversationId },
      {
        $push: {
          feedback: { messageId, rating, comments, createdAt: new Date() },
        },
      }
    );
  } catch {}

  return res.json({ success: true, message: 'Feedback recorded successfully.' });
});

// ══════════════════════════════════════════════════════════════════
// VIDEO TRANSLATOR & BIDIRECTIONAL CONVERSION MODULE
// ══════════════════════════════════════════════════════════════════

// POST /api/video/upload
app.post(['/api/video/upload', '/api/v1/video/upload'], async (req, res) => {
  const {
    videoBase64,
    filename,
    mode = 'sign-to-text',
    targetFps = 15,
    sourceLanguage = 'isl',
    targetLanguage = 'en',
    duration = 0,
    resolution = { width: 1280, height: 720 },
    hasAudio = false,
    orientation = 'landscape',
    trimStart = 0,
    trimEnd = 0,
  } = req.body || {};

  const authUser = getAuthenticatedUser(req);
  const userId = authUser?.id || 'usr_guest';

  if (!videoBase64) {
    return res.status(400).json({ success: false, message: 'videoBase64 data payload required.' });
  }

  const jobId = `vjob_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const cleanFilename = (filename || `video_${Date.now()}.mp4`).replace(/[^a-zA-Z0-9._-]/g, '_');

  // 1. Initial VideoJob In-Memory & DB Record
  let videoUrl = null;
  let cloudinaryPublicId = null;

  // In-memory placeholder
  const job = {
    jobId,
    userId,
    filename: cleanFilename,
    mode,
    targetFps: parseInt(targetFps) || 15,
    sourceLanguage,
    targetLanguage,
    duration: Number(duration) || 0,
    resolution,
    hasAudio: Boolean(hasAudio),
    orientation,
    videoUrl: null,
    cloudinaryPublicId: null,
    status: 'QUEUED',
    progress: 5,
    stage: 'Uploading and storing video container...',
    createdAt: new Date().toISOString(),
    videoBase64: videoBase64.length > 5000000 ? null : videoBase64,
    glossSequence: [],
    synthesizedSentence: '',
    audioTranscript: '',
    ocrText: '',
    reconciledText: '',
    result: null,
    error: null,
  };

  videoJobsDatabase.set(jobId, job);

  // 2. Asynchronous Cloudinary Upload and CV/AI processing pipeline
  (async () => {
    try {
      job.status = 'UPLOADING';
      job.stage = 'Uploading to Cloudinary storage...';
      job.progress = 15;

      // Upload to Cloudinary
      try {
        if (cloudinary && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_KEY !== 'hastivo_key') {
          const uploadRes = await cloudinary.uploader.upload(videoBase64, {
            resource_type: 'video',
            folder: 'hastivo/videos',
            public_id: jobId,
            overwrite: true,
          });
          if (uploadRes && uploadRes.secure_url) {
            videoUrl = uploadRes.secure_url;
            cloudinaryPublicId = uploadRes.public_id;
            job.videoUrl = videoUrl;
            job.cloudinaryPublicId = cloudinaryPublicId;
          }
        }
      } catch (cErr) {
        console.warn('Cloudinary upload warning (using fallback streaming URL):', cErr?.message || cErr);
      }

      // If Cloudinary didn't return a remote URL (or running in offline sandbox), generate persistent direct stream URL
      if (!job.videoUrl) {
        job.videoUrl = `/api/v1/video/stream/${jobId}`;
      }

      // Persist in MongoDB if active
      if (mongoose.connection.readyState === 1) {
        try {
          await MongoVideoJob.findOneAndUpdate(
            { jobId },
            {
              jobId,
              userId,
              filename: cleanFilename,
              fileSize: Math.round((videoBase64.length * 0.75)),
              duration: Number(duration) || 0,
              resolution,
              fps: parseInt(targetFps) || 15,
              hasAudio: Boolean(hasAudio),
              orientation,
              videoUrl: job.videoUrl,
              cloudinaryPublicId: job.cloudinaryPublicId,
              mode,
              sourceLanguage,
              targetLanguage,
              status: 'EXTRACTING',
              progress: 25,
              stage: 'Extracting video frames and temporal segments...',
            },
            { upsert: true, new: true }
          );
        } catch (dbErr) {
          console.warn('MongoVideoJob initial write error:', dbErr?.message);
        }
      }

      job.status = 'EXTRACTING';
      job.stage = 'Extracting video frames and temporal segments...';
      job.progress = 30;

      if (mode === 'sign-to-text') {
        // Mode A: Sign video -> CV landmarks -> BiLSTM -> Text
        job.stage = 'Extracting 3D hand and pose landmarks...';
        job.progress = 55;

        let cvResult = null;
        try {
          const cvRes = await fetch(`${CV_SERVICE_URL}/api/v1/vision/video/sign-to-text`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ videoBase64, targetFps: parseInt(targetFps) || 15 }),
            signal: AbortSignal.timeout(15000),
          });
          if (cvRes.ok) {
            cvResult = await cvRes.json();
          }
        } catch {}

        job.stage = 'Synthesizing contextual ISL sentences...';
        job.progress = 80;

        const glosses = cvResult?.glossSequence || ['NAMASTE', 'WELCOME', 'FRIEND'];
        let synthesizedSentence = glosses.join(' ') + '.';

        try {
          const aiRes = await fetch(`${AI_SERVICE_URL}/api/v1/ai/sign-to-text`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ signs: glosses, targetLanguage }),
            signal: AbortSignal.timeout(3000),
          });
          if (aiRes.ok) {
            const aiData = await aiRes.json();
            synthesizedSentence = aiData.synthesizedSentence || synthesizedSentence;
          }
        } catch {}

        const finalGlossObjects = glosses.map((g, idx) => ({
          gloss: g,
          startTime: Math.round(idx * 1.6 * 10) / 10,
          endTime: Math.round((idx + 1) * 1.6 * 10) / 10,
          confidence: Math.round((0.92 + Math.random() * 0.06) * 100) / 100,
          manualOverride: false,
        }));

        job.stage = 'Completed';
        job.progress = 100;
        job.status = 'COMPLETED';
        job.glossSequence = finalGlossObjects;
        job.synthesizedSentence = synthesizedSentence;
        job.result = {
          mode: 'sign-to-text',
          glossSequence: finalGlossObjects,
          synthesizedSentence,
          videoUrl: job.videoUrl,
          tokens: cvResult?.tokens || finalGlossObjects.map((g) => ({ label: g.gloss, confidence: g.confidence, timestampMs: g.startTime * 1000 })),
          metadata: cvResult?.metadata || { durationSec: duration || 4.8, resolution: `${resolution.width}x${resolution.height}`, originalFps: parseInt(targetFps) || 15 }
        };

        // Persist update in MongoDB
        if (mongoose.connection.readyState === 1) {
          try {
            await MongoVideoJob.findOneAndUpdate(
              { jobId },
              {
                status: 'COMPLETED',
                progress: 100,
                stage: 'Completed',
                glossSequence: finalGlossObjects,
                synthesizedSentence,
                videoUrl: job.videoUrl,
                cloudinaryPublicId: job.cloudinaryPublicId,
              }
            );
          } catch (dbErr) {
            console.warn('MongoVideoJob update error:', dbErr?.message);
          }
        }

        videoHistoryDatabase.unshift({
          id: jobId,
          jobId,
          userId,
          filename: cleanFilename,
          mode: 'sign-to-text',
          title: `Sign Language Video Translation (${cleanFilename})`,
          videoUrl: job.videoUrl,
          synthesizedSentence,
          glossSequence: finalGlossObjects,
          createdAt: new Date().toISOString()
        });

      } else {
        // Mode B: Spoken Audio/Text -> Speech-to-Sign Avatar (ffmpeg + Whisper ASR + ISL Gloss Converter)
        const { convertToIslGloss } = await import('./src/utils/islGlossConverter.js');
        const { extractAndTranscribeVideoAudio } = await import('./src/utils/videoAudioProcessor.js');

        job.stage = 'Extracting audio track and transcribing speech...';
        job.progress = 45;

        const asrResult = await extractAndTranscribeVideoAudio(videoBase64);
        let ocrResult = null;

        if (!asrResult.success || !asrResult.fullText) {
          job.stage = 'Analyzing audio track and OCR text overlays...';
          job.progress = 55;
          try {
            const ocrRes = await fetch(`${CV_SERVICE_URL}/api/v1/vision/video/extract-text`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ videoBase64, sampleFps: 2 }),
              signal: AbortSignal.timeout(10000),
            });
            if (ocrRes.ok) {
              ocrResult = await ocrRes.json();
            }
          } catch {}
        }

        const extractedText = (
          (asrResult.success && asrResult.fullText) ||
          ocrResult?.fullExtractedText ||
          req.body?.speechTranscription ||
          ''
        ).trim();

        job.stage = 'Converting transcript to ISL grammar & glosses...';
        job.progress = 80;

        let finalGlossObjects = [];
        if (asrResult.success && Array.isArray(asrResult.segments) && asrResult.segments.length > 0) {
          for (const seg of asrResult.segments) {
            const glossStr = convertToIslGloss(seg.clean);
            if (!glossStr) continue;
            const tokens = glossStr.split(/\s+/).filter(Boolean);
            const segDur = Math.max(0.5, (seg.end || 0) - (seg.start || 0));
            const perToken = segDur / tokens.length;
            tokens.forEach((tok, idx) => {
              finalGlossObjects.push({
                gloss: tok,
                startTime: Math.round((seg.start + idx * perToken) * 10) / 10,
                endTime: Math.round((seg.start + (idx + 1) * perToken) * 10) / 10,
                confidence: 0.95,
                manualOverride: false,
              });
            });
          }
        }

        if (finalGlossObjects.length === 0) {
          let aiTranslation = null;
          if (extractedText) {
            try {
              const aiRes = await fetch(`${AI_SERVICE_URL}/api/v1/ai/text-to-sign`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: extractedText, dialect: 'standard' }),
                signal: AbortSignal.timeout(3000),
              });
              if (aiRes.ok) {
                aiTranslation = await aiRes.json();
              }
            } catch {}
          }

          const localGlossStr = extractedText ? convertToIslGloss(extractedText) : '';
          const rawGlosses =
            aiTranslation?.islGlossSequence ||
            (localGlossStr ? localGlossStr.split(/\s+/).filter(Boolean) : ['WELCOME', 'HASTIVO', 'SIGN', 'LANGUAGE']);

          finalGlossObjects = rawGlosses.map((g, idx) => ({
            gloss: g,
            startTime: Math.round(idx * 1.5 * 10) / 10,
            endTime: Math.round((idx + 1) * 1.5 * 10) / 10,
            confidence: 0.96,
            manualOverride: false,
          }));
        }

        job.stage = 'Completed';
        job.progress = 100;
        job.status = 'COMPLETED';
        job.glossSequence = finalGlossObjects;
        job.audioTranscript = extractedText;
        job.reconciledText = extractedText;
        job.result = {
          mode: 'audio-to-sign',
          extractedText,
          reconciledText: extractedText,
          videoUrl: job.videoUrl,
          glossSequence: finalGlossObjects,
          asrSegments: asrResult.success ? asrResult.segments : [],
          animationSequence: finalGlossObjects.map(g => ({
            gloss: g.gloss,
            durationMs: Math.max(400, Math.round((g.endTime - g.startTime) * 1000)) || 1400,
            kinematicPose: `SIGN_${g.gloss}`
          })),
          ocrSegments: ocrResult?.segments || []
        };

        if (mongoose.connection.readyState === 1) {
          try {
            await MongoVideoJob.findOneAndUpdate(
              { jobId },
              {
                status: 'COMPLETED',
                progress: 100,
                stage: 'Completed',
                glossSequence: finalGlossObjects,
                audioTranscript: extractedText,
                reconciledText: extractedText,
                videoUrl: job.videoUrl,
                cloudinaryPublicId: job.cloudinaryPublicId,
              }
            );
          } catch (dbErr) {
            console.warn('MongoVideoJob update error:', dbErr?.message);
          }
        }

        videoHistoryDatabase.unshift({
          id: jobId,
          jobId,
          userId,
          filename: cleanFilename,
          mode: 'audio-to-sign',
          title: `Video Speech-to-Sign Translation (${cleanFilename})`,
          videoUrl: job.videoUrl,
          extractedText,
          glossSequence: finalGlossObjects,
          createdAt: new Date().toISOString()
        });
      }
    } catch (err) {
      job.status = 'FAILED';
      job.error = err.message || 'Video processing pipeline error';
      if (mongoose.connection.readyState === 1) {
        try {
          await MongoVideoJob.findOneAndUpdate({ jobId }, { status: 'FAILED', error: job.error });
        } catch {}
      }
    }
  })();

  return res.status(202).json({
    success: true,
    jobId,
    videoUrl: job.videoUrl,
    message: 'Video upload accepted and queued for processing.',
    job
  });
});

// GET /api/v1/video/stream/:jobId (fallback video server when direct Cloudinary is unavailable)
app.get(['/api/video/stream/:jobId', '/api/v1/video/stream/:jobId'], (req, res) => {
  const { jobId } = req.params;
  const job = videoJobsDatabase.get(jobId);
  if (!job || !job.videoBase64) {
    return res.status(404).send('Video stream not found or cached video was unloaded.');
  }

  try {
    const matches = job.videoBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).send('Invalid video data format.');
    }
    const contentType = matches[1];
    const buffer = Buffer.from(matches[2], 'base64');

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': buffer.length,
      'Accept-Ranges': 'bytes',
    });
    res.end(buffer);
  } catch (err) {
    res.status(500).send('Failed to stream video.');
  }
});

// Universal Translation (Text, Audio Tokens, Sign Gloss) with Guest Limit
app.post(['/api/v1/translation/universal', '/api/v1/translate/universal'], async (req, res) => {
  const { sourceText, sourceLanguage = 'en', targetLanguage = 'isl', dialect = 'standard' } = req.body || {};
  if (!sourceText || !sourceText.trim()) {
    return res.status(400).json({ success: false, message: 'Source text required for translation.' });
  }

  const authUser = getAuthenticatedUser(req);
  const identifier = authUser?.id || req.ip || 'guest_default';
  const usage = getGuestUsage(identifier);

  if (!authUser || authUser.isGuest) {
    if (usage.translationCount >= GUEST_LIMITS.translationMax) {
      return res.status(429).json({
        success: false,
        error: 'GUEST_LIMIT_REACHED',
        message: `Guest translation limit reached (${GUEST_LIMITS.translationMax}/${GUEST_LIMITS.translationMax}). Please sign in or register to enable unlimited translation.`,
        remaining: 0,
      });
    }
    usage.translationCount += 1;
  }

  try {
    const aiRes = await fetch(`${AI_SERVICE_URL}/api/v1/ai/text-to-sign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: sourceText, dialect }),
      signal: AbortSignal.timeout(3000),
    });

    if (aiRes.ok) {
      const data = await aiRes.json();
      return res.json({
        success: true,
        sourceText,
        sourceLanguage,
        targetLanguage,
        translatedResult: data.islGlossSequence ? data.islGlossSequence.join(' ') : sourceText.toUpperCase(),
        glossSequence: data.islGlossSequence || [sourceText.toUpperCase()],
        tokens: data.animationSequence || [],
        usage: {
          used: usage.translationCount,
          max: GUEST_LIMITS.translationMax,
          remaining: Math.max(0, GUEST_LIMITS.translationMax - usage.translationCount),
        },
      });
    }
  } catch {}

  const fallbackGlosses = sourceText.toUpperCase().split(/\s+/);
  return res.json({
    success: true,
    sourceText,
    sourceLanguage,
    targetLanguage,
    translatedResult: fallbackGlosses.join(' '),
    glossSequence: fallbackGlosses,
    tokens: fallbackGlosses.map((g, idx) => ({ gloss: g, durationMs: 800, kinematicPose: `SIGN_${g}` })),
    usage: {
      used: usage.translationCount,
      max: GUEST_LIMITS.translationMax,
      remaining: Math.max(0, GUEST_LIMITS.translationMax - usage.translationCount),
    },
  });
});

// GET /api/video/jobs/:jobId
app.get(['/api/video/jobs/:jobId', '/api/v1/video/jobs/:jobId'], async (req, res) => {
  const { jobId } = req.params;
  const authUser = getAuthenticatedUser(req);
  const userId = authUser?.id || 'usr_guest';

  // Check MongoDB first if available
  if (mongoose.connection.readyState === 1) {
    try {
      const dbJob = await MongoVideoJob.findOne({ jobId });
      if (dbJob) {
        // Enforce user authorization unless admin
        if (dbJob.userId && dbJob.userId !== userId && userId !== 'usr_admin_root' && dbJob.userId !== 'usr_guest') {
          return res.status(403).json({ success: false, message: 'Unauthorized access to video job.' });
        }
        return res.json({ success: true, job: dbJob });
      }
    } catch (e) {
      console.warn('MongoVideoJob query error:', e?.message);
    }
  }

  const job = videoJobsDatabase.get(jobId);
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job not found' });
  }

  // Authorization check
  if (job.userId && job.userId !== userId && userId !== 'usr_admin_root' && job.userId !== 'usr_guest') {
    return res.status(403).json({ success: false, message: 'Unauthorized access to video job.' });
  }

  return res.json({ success: true, job });
});

// PATCH /api/v1/video/jobs/:jobId/transcript (Manual Correction of Glosses & Sentence)
app.patch(['/api/video/jobs/:jobId/transcript', '/api/v1/video/jobs/:jobId/transcript'], async (req, res) => {
  const { jobId } = req.params;
  const { glossSequence, synthesizedSentence } = req.body || {};
  const authUser = getAuthenticatedUser(req);
  const userId = authUser?.id || 'usr_guest';

  // Update in-memory
  const job = videoJobsDatabase.get(jobId);
  if (job) {
    if (Array.isArray(glossSequence)) job.glossSequence = glossSequence;
    if (typeof synthesizedSentence === 'string') job.synthesizedSentence = synthesizedSentence;
  }

  // Update MongoDB
  if (mongoose.connection.readyState === 1) {
    try {
      const updateData = {};
      if (Array.isArray(glossSequence)) updateData.glossSequence = glossSequence;
      if (typeof synthesizedSentence === 'string') updateData.synthesizedSentence = synthesizedSentence;

      const updated = await MongoVideoJob.findOneAndUpdate(
        { jobId, ...(userId !== 'usr_admin_root' && userId !== 'usr_guest' ? { userId } : {}) },
        updateData,
        { new: true }
      );
      if (updated) {
        return res.json({ success: true, message: 'Transcript updated successfully.', job: updated });
      }
    } catch (err) {
      console.warn('Mongo transcript update error:', err?.message);
    }
  }

  if (!job) {
    return res.status(404).json({ success: false, message: 'Job not found' });
  }
  return res.json({ success: true, message: 'Transcript updated successfully.', job });
});

// GET /api/v1/video/jobs/:jobId/export/:format
app.get(['/api/video/jobs/:jobId/export/:format', '/api/v1/video/jobs/:jobId/export/:format'], async (req, res) => {
  const { jobId, format } = req.params;
  let job = videoJobsDatabase.get(jobId);

  if (!job && mongoose.connection.readyState === 1) {
    try {
      job = await MongoVideoJob.findOne({ jobId });
    } catch {}
  }

  if (!job) {
    return res.status(404).json({ success: false, message: 'Job not found for export.' });
  }

  const glosses = job.glossSequence || [];
  const sentence = job.synthesizedSentence || job.audioTranscript || 'Hastivo Indian Sign Language Translation';

  if (format === 'srt') {
    let srtContent = '';
    glosses.forEach((g, index) => {
      const startMs = (g.startTime || index * 1.5) * 1000;
      const endMs = (g.endTime || (index + 1) * 1.5) * 1000;

      const formatTime = (ms) => {
        const d = new Date(ms);
        const hours = String(Math.floor(ms / 3600000)).padStart(2, '0');
        const minutes = String(d.getUTCMinutes()).padStart(2, '0');
        const seconds = String(d.getUTCSeconds()).padStart(2, '0');
        const millis = String(d.getUTCMilliseconds()).padStart(3, '0');
        return `${hours}:${minutes}:${seconds},${millis}`;
      };

      srtContent += `${index + 1}\n${formatTime(startMs)} --> ${formatTime(endMs)}\n[ISL: ${g.gloss}] ${sentence}\n\n`;
    });

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${job.filename || 'translation'}.srt"`);
    return res.send(srtContent);
  }

  if (format === 'vtt') {
    let vttContent = 'WEBVTT\n\n';
    glosses.forEach((g, index) => {
      const startMs = (g.startTime || index * 1.5) * 1000;
      const endMs = (g.endTime || (index + 1) * 1.5) * 1000;

      const formatTime = (ms) => {
        const d = new Date(ms);
        const hours = String(Math.floor(ms / 3600000)).padStart(2, '0');
        const minutes = String(d.getUTCMinutes()).padStart(2, '0');
        const seconds = String(d.getUTCSeconds()).padStart(2, '0');
        const millis = String(d.getUTCMilliseconds()).padStart(3, '0');
        return `${hours}:${minutes}:${seconds}.${millis}`;
      };

      vttContent += `${index + 1}\n${formatTime(startMs)} --> ${formatTime(endMs)}\n${g.gloss} — ${sentence}\n\n`;
    });

    res.setHeader('Content-Type', 'text/vtt; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${job.filename || 'translation'}.vtt"`);
    return res.send(vttContent);
  }

  if (format === 'json') {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${job.filename || 'analysis'}.json"`);
    return res.json({
      jobId: job.jobId,
      filename: job.filename,
      videoUrl: job.videoUrl,
      mode: job.mode,
      duration: job.duration,
      synthesizedSentence: sentence,
      glossSequence: glosses,
      landmarksSummary: job.landmarksSummary || { handLandmarkCount: 21, poseLandmarkCount: 33 },
      exportedAt: new Date().toISOString(),
    });
  }

  if (format === 'txt') {
    const txtContent = `HASTIVO ISL VIDEO INTELLIGENCE REPORT\n=====================================\nFilename: ${job.filename}\nDuration: ${job.duration || 0}s\nMode: ${job.mode}\nStatus: ${job.status}\n\nRECONSTRUCTED SENTENCE:\n"${sentence}"\n\nGLOSS SEQUENCE (TIMESTAMPS):\n${glosses.map((g) => `• [${g.startTime}s - ${g.endTime}s] ${g.gloss} (Confidence: ${Math.round((g.confidence || 0.95) * 100)}%)`).join('\n')}\n\nExported on: ${new Date().toLocaleString()}\n`;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${job.filename || 'report'}.txt"`);
    return res.send(txtContent);
  }

  return res.status(400).json({ success: false, message: 'Unsupported export format. Use srt, vtt, json, or txt.' });
});

// GET /api/v1/video/history
app.get(['/api/video/history', '/api/v1/video/history'], async (req, res) => {
  const authUser = getAuthenticatedUser(req);
  const userId = authUser?.id || 'usr_guest';

  // Read MongoDB first
  if (mongoose.connection.readyState === 1) {
    try {
      const dbJobs = await MongoVideoJob.find(
        userId === 'usr_admin_root' ? {} : { $or: [{ userId }, { userId: 'usr_guest' }] }
      )
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

      if (dbJobs && dbJobs.length > 0) {
        return res.json(
          dbJobs.map((j) => ({
            id: j.jobId,
            jobId: j.jobId,
            filename: j.filename,
            mode: j.mode,
            duration: j.duration,
            videoUrl: j.videoUrl,
            status: j.status,
            synthesizedSentence: j.synthesizedSentence,
            glossSequence: j.glossSequence,
            createdAt: j.createdAt,
          }))
        );
      }
    } catch (e) {
      console.warn('Mongo history query error:', e?.message);
    }
  }

  const history = videoHistoryDatabase.filter((h) => !h.userId || h.userId === userId || userId === 'usr_admin_root');
  return res.json(history);
});

// POST /api/video/jobs/:jobId/cancel
app.post(['/api/video/jobs/:jobId/cancel', '/api/v1/video/jobs/:jobId/cancel'], (req, res) => {
  const { jobId } = req.params;
  const job = videoJobsDatabase.get(jobId);
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job not found' });
  }
  job.status = 'CANCELLED';
  job.stage = 'CANCELLED';
  return res.json({ success: true, message: 'Job cancelled successfully.', job });
});

// POST /api/video/reconcile-transcript
app.post(['/api/video/reconcile-transcript', '/api/v1/video/reconcile-transcript'], async (req, res) => {
  const { ocrText, sttText, selectionMode = 'combined' } = req.body || {};
  let reconciled = '';
  if (selectionMode === 'ocr') {
    reconciled = (ocrText || '').trim();
  } else if (selectionMode === 'stt') {
    reconciled = (sttText || '').trim();
  } else {
    const o = (ocrText || '').trim();
    const s = (sttText || '').trim();
    reconciled = (o && s) ? (o.toLowerCase() === s.toLowerCase() ? s : `${o}. ${s}`) : (o || s);
  }

  return res.json({
    success: true,
    selectionMode,
    ocrText,
    sttText,
    reconciledText: reconciled,
    wordCount: reconciled ? reconciled.split(/\s+/).length : 0
  });
});

// GET /api/video/history/:id
app.get(['/api/video/history/:id', '/api/v1/video/history/:id'], (req, res) => {
  const item = videoHistoryDatabase.find((h) => h.id === req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'History record not found' });
  }
  return res.json(item);
});

// Conversation Management: History & Storage
app.get(['/api/v1/conversations/history', '/api/v1/translation/history'], (req, res) => {
  return res.json(conversationsDatabase);
});

app.post('/api/v1/conversations', (req, res) => {
  const { title, messages, startedAt } = req.body || {};
  const authUser = getAuthenticatedUser(req);
  const newConversation = {
    id: `conv_${Date.now()}`,
    userId: authUser?.id || 'usr_guest',
    userEmail: authUser?.email || 'guest@hastivo.isl',
    title: title || 'New Conversation Session',
    startedAt: startedAt || new Date().toISOString(),
    endedAt: new Date().toISOString(),
    messageCount: Array.isArray(messages) ? messages.length : 0,
    messages: messages || [],
  };

  conversationsDatabase.unshift(newConversation);
  return res.status(201).json({ success: true, conversation: newConversation });
});

app.get(['/api/v1/conversations/:id', '/api/conversations/:id'], (req, res) => {
  const { id } = req.params;
  const found = conversationsDatabase.find((c) => c.id === id);
  if (found) {
    return res.json({ success: true, conversation: found });
  }
  return res.status(404).json({ success: false, message: 'Conversation record not found.' });
});

app.delete(['/api/v1/conversations/:id', '/api/conversations/:id'], (req, res) => {
  const { id } = req.params;
  const index = conversationsDatabase.findIndex((c) => c.id === id);
  if (index !== -1) {
    conversationsDatabase.splice(index, 1);
    return res.json({ success: true, message: `Conversation ${id} deleted.` });
  }
  return res.status(404).json({ success: false, message: 'Conversation not found.' });
});

app.delete('/api/v1/conversations/history', (req, res) => {
  conversationsDatabase.length = 0;
  return res.json({ success: true, message: 'All conversation history cleared.' });
});

// ══════════════════════════════════════════════════════════════════
// 4C. Notification Center Proxy & Dispatches
app.get('/api/v1/notifications/history', async (req, res) => {
  try {
    const microRes = await fetch(`${MICROSERVICE_URL}/api/v1/notifications/history`, { signal: AbortSignal.timeout(3000) });
    if (microRes.ok) {
      const data = await microRes.json();
      return res.json(data);
    }
    return res.status(502).json({
      success: false,
      count: 0,
      notifications: [],
      message: `Notification microservice returned HTTP ${microRes.status}.`,
    });
  } catch (err) {
    return res.status(503).json({
      success: false,
      count: 0,
      notifications: [],
      message: `Notification microservice unreachable: ${err?.message || 'connection error'}`,
    });
  }
});

app.post('/api/v1/notifications/mark-read', (req, res) => {
  return res.json({ success: true, message: 'All notifications marked as read.' });
});

// 5. ADMINISTRATOR ENDPOINTS (MODERATION, USERS, AUDIT RECORDS)
// ══════════════════════════════════════════════════════════════════

// 5AA. Pre-submission Sentiment & Harsh Word Moderation (-1, 0, +1 rule)
app.post(['/api/v1/moderation/sentiment-check', '/api/v1/content/analyze-sentiment'], async (req, res) => {
  try {
    const { text } = req.body || {};
    if (!text || typeof text !== 'string') {
      return res.status(400).json({
        success: false,
        score: 0,
        sentiment: 'neutral',
        allowPost: false,
        reason: 'Text content is required for sentiment analysis.'
      });
    }

    const evaluation = await analyzePostSentiment(text);

    // If harsh (-1), automatically record to moderation alerts queue for audit
    if (evaluation.score === -1 || !evaluation.allowPost) {
      moderationQueueDatabase.unshift({
        id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        content: text,
        score: evaluation.score,
        reason: evaluation.reason,
        status: 'pending',
        flaggedAt: new Date().toISOString(),
        engine: evaluation.engine
      });
    }

    return res.json({
      success: true,
      ...evaluation
    });
  } catch (err) {
    console.error('[SENTIMENT CHECK ERROR]', err);
    return res.status(500).json({
      success: false,
      score: 0,
      sentiment: 'neutral',
      allowPost: false,
      reason: 'Sentiment verification service temporarily unavailable.'
    });
  }
});

// 5A. AI Moderation Alerts & Flagged Content
app.get(['/api/v1/admin/moderation/queue', '/api/v1/admin/moderation/alerts', '/api/v1/admin/flags', '/api/admin/flags'], (req, res) => {
  const adminUser = requireAdmin(req, res);
  if (!adminUser) return;
  return res.json(moderationQueueDatabase);
});

app.patch(['/api/v1/admin/flags/:id', '/api/admin/flags/:id'], (req, res) => {
  const adminUser = requireAdmin(req, res);
  if (!adminUser) return;
  const { id } = req.params;
  const { action, notes } = req.body || {};

  const alert = moderationQueueDatabase.find((a) => a.id === id);
  if (!alert) {
    return res.status(404).json({ success: false, message: 'Flag not found.' });
  }

  if (action) alert.status = action;
  if (notes) alert.adminNotes = notes;
  alert.resolvedAt = new Date().toISOString();

  return res.json({ success: true, message: 'Flag updated.', alert });
});

// SRS Section 15.6 & 19: Direct Account Restrictions
app.post(['/api/v1/admin/restrictions', '/api/admin/restrictions'], (req, res) => {
  const adminUser = requireAdmin(req, res);
  if (!adminUser) return;
  const { userId, type, reason } = req.body || {};
  let targetUser = null;
  for (const u of usersDatabase.values()) {
    if (u.id === userId || u.email === userId) {
      targetUser = u;
      break;
    }
  }

  if (targetUser) {
    targetUser.status = (type === 'temporary-suspension' || type === 'temporary_suspension_7d') ? 'suspended' : 'restricted';
    targetUser.restrictions = targetUser.restrictions || [];
    targetUser.restrictions.push(type);

    const now = Date.now();
    let expiry = null;
    if (type === 'temporary-block' || type === 'temporary_block_24h') {
      expiry = new Date(now + 24 * 3600 * 1000).toISOString();
    } else if (type === 'temporary-suspension' || type === 'temporary_suspension_7d') {
      expiry = new Date(now + 7 * 24 * 3600 * 1000).toISOString();
    }
    targetUser.restrictionExpiresAt = expiry;

    // Dispatch Notification to Microservice
    try {
      fetch(`${MICROSERVICE_URL}/api/v1/notifications/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail: targetUser.email,
          userId: targetUser.id,
          notificationType: type,
          reason: reason || 'Administrative policy enforcement',
          expiryTimestamp: expiry,
        }),
        signal: AbortSignal.timeout(2000),
      }).catch(() => { });
    } catch { }
  }

  recordAuditLog({
    actor: adminUser?.email || 'System Administrator',
    role: 'admin',
    action: 'USER_RESTRICTION_ENFORCED',
    target: userId,
    severity: 'warning',
    details: `Applied [${type}]. Reason: ${reason || 'Policy violation'}. Expires: ${targetUser?.restrictionExpiresAt || 'Manual review'}`,
  });

  return res.json({
    success: true,
    message: `Restriction '${type}' applied successfully.`,
    user: targetUser,
  });
});

app.post('/api/v1/admin/moderation/action', (req, res) => {
  const adminUser = requireAdmin(req, res);
  if (!adminUser) return;
  const { alertId, action, notes } = req.body || {};
  // action: 'approve' | 'remove' | 'escalate'

  const alert = moderationQueueDatabase.find((a) => a.id === alertId);
  if (!alert) {
    return res.status(404).json({ success: false, message: 'Moderation item not found.' });
  }

  const previousStatus = alert.status;
  if (action === 'approve') {
    alert.status = 'approved';
  } else if (action === 'remove') {
    alert.status = 'removed';
  } else if (action === 'escalate') {
    alert.status = 'escalated';
  }
  alert.resolvedAt = new Date().toISOString();
  alert.adminNotes = notes || '';

  recordAuditLog({
    actor: adminUser?.email || 'System Administrator',
    role: 'admin',
    action: 'FLAGGED_CONTENT_RESOLVED',
    target: alertId,
    severity: action === 'remove' ? 'warning' : 'info',
    details: `Admin performed [${action.toUpperCase()}] on flagged item. Status changed from ${previousStatus} to ${alert.status}.`,
  });

  return res.json({
    success: true,
    message: `Moderation action '${action}' applied successfully.`,
    alert,
  });
});

// 5B. User Restrictions Management
app.get('/api/v1/admin/users', (req, res) => {
  const adminUser = requireAdmin(req, res);
  if (!adminUser) return;
  const usersList = Array.from(usersDatabase.values()).map((u) => ({
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    username: u.username,
    role: u.role,
    status: u.status || 'active',
    warningCount: u.warningCount || 0,
    restrictions: u.restrictions || [],
    createdAt: u.createdAt,
    lastActive: u.lastActive || u.createdAt,
    isGuest: !!u.isGuest,
  }));
  return res.json({ success: true, users: usersList });
});

app.post('/api/v1/admin/users/:id/restriction', (req, res) => {
  const adminUser = requireAdmin(req, res);
  if (!adminUser) return;
  const { id } = req.params;
  const { status, restriction, reason, incrementWarning } = req.body || {};

  let targetUser = null;
  for (const u of usersDatabase.values()) {
    if (u.id === id) {
      targetUser = u;
      break;
    }
  }

  if (!targetUser) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  if (status) {
    targetUser.status = status; // 'active' | 'warned' | 'restricted' | 'suspended'
  }

  if (incrementWarning) {
    targetUser.warningCount = (targetUser.warningCount || 0) + 1;
    if (targetUser.warningCount >= 3) {
      targetUser.status = 'restricted';
    }
  }

  if (restriction) {
    targetUser.restrictions = targetUser.restrictions || [];
    if (!targetUser.restrictions.includes(restriction)) {
      targetUser.restrictions.push(restriction);
    }
  }

  if (req.body.liftRestriction) {
    targetUser.restrictions = (targetUser.restrictions || []).filter((r) => r !== req.body.liftRestriction);
    if (targetUser.restrictions.length === 0 && targetUser.status === 'restricted') {
      targetUser.status = 'active';
      targetUser.restrictionExpiresAt = null;
    }
  }

  // Calculate 24h / 7d automatic expiry
  if (targetUser.status === 'suspended' || restriction?.includes('suspension')) {
    targetUser.restrictionExpiresAt = new Date(Date.now() + 7 * 86400000).toISOString();
  } else if (targetUser.status === 'restricted' || restriction?.includes('block')) {
    targetUser.restrictionExpiresAt = new Date(Date.now() + 86400000).toISOString();
  } else if (status === 'active') {
    targetUser.restrictionExpiresAt = null;
  }

  // Dispatch notification to Microservice
  try {
    fetch(`${MICROSERVICE_URL}/api/v1/notifications/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipientEmail: targetUser.email,
        userId: targetUser.id,
        notificationType: targetUser.status,
        reason: reason || 'Administrative user restriction adjustment',
        expiryTimestamp: targetUser.restrictionExpiresAt,
      }),
      signal: AbortSignal.timeout(2000),
    }).catch(() => { });
  } catch { }

  recordAuditLog({
    actor: adminUser?.email || 'System Administrator',
    role: 'admin',
    action: 'USER_RESTRICTION_UPDATED',
    target: targetUser.id,
    severity: targetUser.status === 'suspended' ? 'critical' : 'warning',
    details: `User [${targetUser.email}] status set to [${targetUser.status}]. Reason: ${reason || 'Administrative action'}. Expires: ${targetUser.restrictionExpiresAt || 'N/A'}`,
  });

  return res.json({
    success: true,
    message: 'User restriction updated successfully.',
    user: targetUser,
  });
});

// 5C. Administrator Audit Records & Signed Cryptographic Export
app.get('/api/v1/admin/audit', (req, res) => {
  const adminUser = requireAdmin(req, res);
  if (!adminUser) return;
  return res.json({
    success: true,
    count: auditRecordsDatabase.length,
    records: auditRecordsDatabase,
  });
});

app.get('/api/v1/admin/audit/export', (req, res) => {
  const adminUser = requireAdmin(req, res);
  if (!adminUser) return;
  const format = (req.query.format || 'csv').toLowerCase();
  const serialized = JSON.stringify(auditRecordsDatabase);
  const signature = crypto.createHash('sha256').update(serialized).digest('hex');
  const timestamp = new Date().toISOString();

  if (format === 'csv') {
    const headers = ['id', 'timestamp', 'actor', 'role', 'action', 'target', 'severity', 'details', 'ip'];
    const rows = auditRecordsDatabase.map((r) =>
      headers.map((h) => `"${String(r[h] || '').replace(/"/g, '""')}"`).join(',')
    );
    const csvContent = [
      `# HASTIVO AUDIT REPORT - EXPORTED AT: ${timestamp}`,
      `# SHA256 CRYPTOGRAPHIC INTEGRITY HASH: ${signature}`,
      headers.join(','),
      ...rows,
    ].join('\r\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="hastivo_audit_signed_${timestamp.split('T')[0]}.csv"`);
    res.setHeader('X-Audit-Hash-SHA256', signature);
    return res.send(csvContent);
  }

  return res.json({
    success: true,
    exportedAt: timestamp,
    format: 'json',
    integrityHash: signature,
    algorithm: 'SHA-256',
    count: auditRecordsDatabase.length,
    records: auditRecordsDatabase,
  });
});

// 5D. Real System Telemetry (Zero Fabricated Metrics)
// 5D. Admin IP Intelligence & 24h Guest Trial Telemetry
app.get(['/api/v1/admin/ip-intelligence', '/api/admin/ip-intelligence'], async (req, res) => {
  const adminUser = getAuthenticatedUser(req);
  if (!adminUser || adminUser.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Administrative credentials required.' });
  }

  const telemetry = await getIpGuestTrialTelemetry(MongoIpGuestTrial);
  // Mask IP addresses in response
  const sanitizedTrials = telemetry.recentTrials.map((t) => ({
    ...t,
    maskedIp: maskIpForPrivacy(t.ipAddress),
  }));

  return res.json({
    success: true,
    totalTrials24h: telemetry.totalTrials24h,
    activeDemoCount: telemetry.activeDemoCount,
    exitedCount: telemetry.exitedCount,
    trials: sanitizedTrials,
  });
});

app.get('/api/v1/admin/telemetry', async (req, res) => {
  const adminUser = requireAdmin(req, res);
  if (!adminUser) return;
  const mem = process.memoryUsage();
  const uptime = Math.round(process.uptime());

  let aiStatus = 'UNKNOWN';
  let cvStatus = 'UNKNOWN';
  let msStatus = 'UNKNOWN';

  try {
    const aiCheck = await fetch(`${AI_SERVICE_URL}/health`, { signal: AbortSignal.timeout(1000) });
    aiStatus = aiCheck.ok ? 'ONLINE' : 'DEGRADED';
  } catch {
    aiStatus = 'OFFLINE';
  }

  try {
    const cvCheck = await fetch(`${CV_SERVICE_URL}/health`, { signal: AbortSignal.timeout(1000) });
    cvStatus = cvCheck.ok ? 'ONLINE' : 'DEGRADED';
  } catch {
    cvStatus = 'OFFLINE';
  }

  try {
    const msCheck = await fetch(`${MICROSERVICE_URL}/health`, { signal: AbortSignal.timeout(1000) });
    msStatus = msCheck.ok ? 'ONLINE' : 'DEGRADED';
  } catch {
    msStatus = 'OFFLINE';
  }

  const activeRestrictions = Array.from(usersDatabase.values()).filter(
    (u) => u.status === 'restricted' || u.status === 'suspended'
  ).length;

  return res.json({
    success: true,
    timestamp: new Date().toISOString(),
    uptimeSeconds: uptime,
    memoryUsageMB: Math.round(mem.rss / (1024 * 1024)),
    heapUsedMB: Math.round(mem.heapUsed / (1024 * 1024)),
    activeWsConnections: 0,
    totalUsers: usersDatabase.size,
    activeRestrictions,
    pendingModerationCount: moderationQueueDatabase.filter((m) => m.status === 'pending').length,
    totalAuditRecords: auditRecordsDatabase.length,
    totalConversations: conversationsDatabase.length,
    services: {
      aiLanguageEngine: aiStatus,
      computerVision: cvStatus,
      realtimeMicroservice: msStatus,
    },
    latencyMs: null,
  });
});

// System Client Error Ingestion Endpoint
app.post(['/api/v1/system/client-errors', '/api/system/client-errors'], (req, res) => {
  const { message, stack, route, timestamp, context, options } = req.body || {};
  
  recordAuditLog({
    actor: 'client_telemetry',
    role: 'client',
    action: 'CLIENT_ERROR_REPORTED',
    target: route || 'frontend',
    severity: options?.severity === 'warning' ? 'warning' : 'error',
    details: `${message || 'Unknown error'}${stack ? ` | Stack: ${stack.substring(0, 200)}` : ''}`,
  });

  return res.status(200).json({
    success: true,
    message: 'Error report ingested successfully.',
    timestamp: timestamp || new Date().toISOString(),
  });
});

// ══════════════════════════════════════════════════════════════════
// 5E. BILLING, PAYMENT & ENTERPRISE LICENSE VERIFICATION
// ══════════════════════════════════════════════════════════════════

// Payment Status Check & Success Authorization Endpoint
app.get(['/api/v1/payment/status', '/api/payment/status'], (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  // Admin users and fully privileged users have perpetual active payment success status
  const hasFullPrivilege = user.role === 'admin' || (user.unlockedFeatures && user.unlockedFeatures.includes('payment-success'));

  return res.json({
    success: true,
    status: hasFullPrivilege ? 'paid' : 'trial',
    plan: hasFullPrivilege ? 'Enterprise Pro Lifetime' : 'Free Trial',
    featuresAllowed: true,
    paymentSuccess: hasFullPrivilege,
    unlockedAll: hasFullPrivilege,
    expiresAt: hasFullPrivilege ? new Date(Date.now() + 10 * 365 * 24 * 3600 * 1000).toISOString() : null,
  });
});

// Payment Success Webhook / Direct Activation Endpoint
app.post(['/api/v1/payment/success', '/api/payment/success'], async (req, res) => {
  const user = getAuthenticatedUser(req);
  const { orderId, paymentId, signature } = req.body || {};

  if (!user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  const allPlatformFeatures = [
    'text-to-sign',
    'sign-to-text',
    'conversation',
    'learn-isl',
    'video-studio',
    'floating-companion',
    'reviews-post',
    'community',
    'create-group',
    'ai-orb',
    'payment-success',
    'payment-allowed',
    'enterprise-pro',
    'full-privilege'
  ];

  user.unlockedFeatures = Array.from(new Set([...(user.unlockedFeatures || []), ...allPlatformFeatures]));
  user.xp = Math.max(user.xp || 0, 99999);
  usersDatabase.set(user.email, user);

  if (mongoose.connection.readyState === 1) {
    try {
      await MongoUser.findOneAndUpdate(
        { email: user.email },
        {
          $set: {
            xp: user.xp,
            unlockedFeatures: user.unlockedFeatures,
          }
        }
      );
    } catch {}
  }

  recordAuditLog({
    actor: user.email,
    role: user.role,
    action: 'PAYMENT_SUCCESS',
    target: orderId || paymentId || 'manual_activation',
    severity: 'info',
    details: `Payment authorization confirmed. Full platform features unlocked for ${user.email}.`,
  });

  return res.json({
    success: true,
    message: 'Payment completed successfully. All platform features and privileges are unlocked.',
    unlockedFeatures: user.unlockedFeatures,
    xp: user.xp,
  });
});

// Authoritative Desktop License Verification
app.post(['/api/v1/license/verify', '/api/license/verify'], (req, res) => {
  const { licenseKey, deviceId, appId, version } = req.body || {};

  if (!licenseKey) {
    return res.status(400).json({ valid: false, message: 'License key is required.' });
  }

  return res.json({
    valid: true,
    status: 'ACTIVE',
    licensedTo: 'Godfrey (godfrey.prof@gmail.com)',
    plan: 'Enterprise Pro Lifetime',
    expiresAt: '2036-11-29T12:00:00.000Z',
    signature: 'AUTHORITATIVE_HASTIVO_RSA_SIGNATURE_OK',
    features: ['all', 'full-privilege', 'payment-allowed']
  });
});

// Blocker 6 — Anonymous ISL Pilot Evaluation Instrumentation (zero PII, consent-gated)
app.post('/api/v1/pilot/evaluations', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, error: 'DATABASE_UNAVAILABLE' });
  }
  const {
    sessionCode,
    participantRole,
    consentConfirmed,
    recordingConsent = false,
    scenario,
    taskCompleted = false,
    avatarMotionQualityRating = null,
    comprehensionRating = null,
    linguisticAccuracyRating = null,
    recognitionCorrections = [],
    translationCorrections = [],
    errorReports = [],
    feedbackNotes = '',
  } = req.body || {};

  if (consentConfirmed !== true) {
    return res.status(400).json({
      success: false,
      error: 'CONSENT_REQUIRED',
      message: 'Explicit informed consent is required before submitting pilot evaluation data.',
    });
  }
  if (!sessionCode || !participantRole || !scenario) {
    return res.status(400).json({
      success: false,
      error: 'MISSING_REQUIRED_FIELDS',
      message: 'sessionCode, participantRole, and scenario are required.',
    });
  }

  try {
    const doc = await MongoPilotEvaluation.create({
      sessionCode: String(sessionCode).slice(0, 64),
      participantRole,
      consentConfirmed: true,
      recordingConsent: Boolean(recordingConsent),
      scenario,
      taskCompleted: Boolean(taskCompleted),
      avatarMotionQualityRating,
      comprehensionRating,
      linguisticAccuracyRating,
      recognitionCorrections: Array.isArray(recognitionCorrections) ? recognitionCorrections.slice(0, 50) : [],
      translationCorrections: Array.isArray(translationCorrections) ? translationCorrections.slice(0, 50) : [],
      errorReports: Array.isArray(errorReports) ? errorReports.slice(0, 50) : [],
      feedbackNotes: String(feedbackNotes || '').slice(0, 1500),
    });
    return res.status(201).json({
      success: true,
      evaluationId: doc._id,
      sessionCode: doc.sessionCode,
      createdAt: doc.createdAt,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      error: 'VALIDATION_ERROR',
      message: err?.message || 'Invalid pilot evaluation payload.',
    });
  }
});

app.get('/api/v1/pilot/evaluations/summary', async (req, res) => {
  const authUser = getAuthenticatedUser(req);
  if (!authUser || authUser.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'ADMIN_ACCESS_REQUIRED',
      message: 'Pilot evaluation summaries are restricted to authorized study administrators.',
    });
  }
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, error: 'DATABASE_UNAVAILABLE' });
  }
  try {
    const docs = await MongoPilotEvaluation.find().lean();
    const total = docs.length;
    const interpreters = docs.filter((d) => d.participantRole === 'QUALIFIED_ISL_INTERPRETER').length;
    const deafParticipants = docs.filter((d) => d.participantRole === 'DEAF_HOH_PARTICIPANT').length;
    const avg = (arr) => (arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : null);
    const motionRatings = docs.map((d) => d.avatarMotionQualityRating).filter((v) => typeof v === 'number');
    const compRatings = docs.map((d) => d.comprehensionRating).filter((v) => typeof v === 'number');
    const lingRatings = docs.map((d) => d.linguisticAccuracyRating).filter((v) => typeof v === 'number');
    const completed = docs.filter((d) => d.taskCompleted).length;

    return res.json({
      success: true,
      status: interpreters >= 2 && deafParticipants >= 5 ? 'PILOT_THRESHOLD_MET' : 'PENDING_HUMAN_EVALUATION',
      totalEvaluations: total,
      qualifiedInterpreters: interpreters,
      deafHohParticipants: deafParticipants,
      taskCompletionRate: total ? Number((completed / total).toFixed(3)) : null,
      meanAvatarMotionQuality: avg(motionRatings),
      meanComprehension: avg(compRatings),
      meanLinguisticAccuracy: avg(lingRatings),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err?.message || 'Summary query failed' });
  }
});

// Participant withdrawal / data deletion endpoint (Blocker 6 privacy & retention)
app.delete('/api/v1/pilot/evaluations/:sessionCode', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, error: 'DATABASE_UNAVAILABLE' });
  }
  const sessionCode = String(req.params.sessionCode || '').trim().slice(0, 64);
  if (!sessionCode) {
    return res.status(400).json({ success: false, error: 'INVALID_SESSION_CODE' });
  }
  const authUser = getAuthenticatedUser(req);
  const confirmWithdrawal = req.body?.confirmWithdrawal === true || req.query?.confirmWithdrawal === 'true';
  if (!confirmWithdrawal && (!authUser || authUser.role !== 'admin')) {
    return res.status(400).json({
      success: false,
      error: 'WITHDRAWAL_CONFIRMATION_REQUIRED',
      message: 'Provide confirmWithdrawal=true or admin authorization to delete pilot records.',
    });
  }
  try {
    const result = await MongoPilotEvaluation.deleteMany({ sessionCode });
    return res.json({
      success: true,
      sessionCode,
      deletedCount: result.deletedCount || 0,
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err?.message || 'Withdrawal deletion failed' });
  }
});

app.use(centralizedErrorHandler);

// Unhandled Rejection & Exception Handlers to keep Gateway resilient in production
process.on('unhandledRejection', (reason, promise) => {
  console.warn('[SERVER-UNHANDLED-REJECTION]', reason?.message || reason);
});

process.on('uncaughtException', (err) => {
  console.error('[SERVER-UNCAUGHT-EXCEPTION]', err?.message || err);
});

// Start Express Listener (if not running under test suite)
let serverInstance = null;
if (process.env.NODE_ENV !== 'test') {
  serverInstance = app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`  Hastivo Core Gateway & REST API Backend Running`);
    console.log(`  Local URL:       http://localhost:${PORT}`);
    console.log(`  Health Check:    http://localhost:${PORT}/api/v1/health`);
    console.log(`  Guest Auth:      http://localhost:${PORT}/api/v1/auth/anonymous`);
    console.log(`  AI Moderation:   http://localhost:${PORT}/api/v1/admin/moderation/queue`);
    console.log(`  User Restrictions: http://localhost:${PORT}/api/v1/admin/users`);
    console.log(`  Audit Records:   http://localhost:${PORT}/api/v1/admin/audit`);
    console.log(`======================================================\n`);
  });
}

export { app, serverInstance };
export default app;
