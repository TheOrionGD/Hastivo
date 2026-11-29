import crypto from 'crypto';
import mongoose from 'mongoose';
import { extractClientIp, normalizeIp } from './ipUtils.js';

/**
 * 24-Hour Rolling Rate Limiter
 *
 * Rules:
 * - 2 requests allowed per 24 hours per feature.
 * - Rolling window: The 24-hour window starts at the EXACT timestamp of the first request
 *   (e.g., initialized at 12:45 AM -> resets at 12:45 AM of the next day).
 * - Identifies guest by hashed normalized IP address + client guest token.
 */

// In-memory fallback tracker if MongoDB is disconnected
const inMemoryGuestUsage = new Map();

export function generateGuestIdentifier(req) {
  const ip = typeof req === 'string' ? normalizeIp(req).normalizedIp : extractClientIp(req);
  const clientGuestId = (typeof req === 'object' && req) 
    ? (req.headers?.['x-guest-id'] || req.query?.guestId || req.body?.guestId || '') 
    : '';
  return crypto.createHash('sha256').update(`${ip}:${clientGuestId}`).digest('hex');
}

export function getClientIp(req) {
  if (typeof req === 'string') {
    return normalizeIp(req).normalizedIp;
  }
  return extractClientIp(req);
}

/**
 * Checks and increments 24h rolling usage for a feature.
 * @param {string} identifier - sha256 guest identifier
 * @param {string} ipAddress - raw IP
 * @param {'textToSign' | 'signToText'} featureKey
 * @param {object} MongoGuestUsageModel - Mongoose model
 * @returns {Promise<{ allowed: boolean, remaining: number, resetAt: string, resetInSeconds: number, currentCount: number }>}
 */
export async function checkAndConsumeGuestLimit(identifier, ipAddress, featureKey, MongoGuestUsageModel) {
  const WINDOW_MS = 24 * 60 * 60 * 1000;
  const MAX_LIMIT = 2; // Strict 2 requests per 24h duration
  const now = new Date();

  const countProp = featureKey === 'textToSign' ? 'textToSignCount' : 'signToTextCount';
  const windowProp = featureKey === 'textToSign' ? 'textToSignWindowStart' : 'signToTextWindowStart';

  if (mongoose.connection.readyState === 1 && MongoGuestUsageModel) {
    try {
      let doc = await MongoGuestUsageModel.findOne({ guestIdentifier: identifier });
      if (!doc) {
        doc = new MongoGuestUsageModel({
          guestIdentifier: identifier,
          ipAddress,
          [countProp]: 1,
          [windowProp]: now,
          xp: 10,
        });
        await doc.save();
        return {
          allowed: true,
          remaining: MAX_LIMIT - 1,
          resetAt: new Date(now.getTime() + WINDOW_MS).toISOString(),
          resetInSeconds: Math.round(WINDOW_MS / 1000),
          currentCount: 1,
        };
      }

      const windowStart = doc[windowProp] ? new Date(doc[windowProp]) : null;

      // Check if window has elapsed
      if (!windowStart || now.getTime() - windowStart.getTime() >= WINDOW_MS) {
        // Window expired -> Reset window to current request
        doc[countProp] = 1;
        doc[windowProp] = now;
        await doc.save();
        return {
          allowed: true,
          remaining: MAX_LIMIT - 1,
          resetAt: new Date(now.getTime() + WINDOW_MS).toISOString(),
          resetInSeconds: Math.round(WINDOW_MS / 1000),
          currentCount: 1,
        };
      }

      // Inside window
      if (doc[countProp] >= MAX_LIMIT) {
        const msRemaining = windowStart.getTime() + WINDOW_MS - now.getTime();
        return {
          allowed: false,
          remaining: 0,
          resetAt: new Date(windowStart.getTime() + WINDOW_MS).toISOString(),
          resetInSeconds: Math.max(0, Math.round(msRemaining / 1000)),
          currentCount: doc[countProp],
        };
      }

      // Increment count
      doc[countProp] = (doc[countProp] || 0) + 1;
      await doc.save();

      const msRemaining = windowStart.getTime() + WINDOW_MS - now.getTime();
      return {
        allowed: true,
        remaining: Math.max(0, MAX_LIMIT - doc[countProp]),
        resetAt: new Date(windowStart.getTime() + WINDOW_MS).toISOString(),
        resetInSeconds: Math.max(0, Math.round(msRemaining / 1000)),
        currentCount: doc[countProp],
      };
    } catch (err) {
      console.warn('[RATE-LIMITER-MONGO]', err.message);
    }
  }

  // Memory fallback
  let mem = inMemoryGuestUsage.get(identifier);
  if (!mem) {
    mem = {
      ipAddress,
      textToSignCount: 0,
      textToSignWindowStart: null,
      signToTextCount: 0,
      signToTextWindowStart: null,
      xp: 10,
    };
    inMemoryGuestUsage.set(identifier, mem);
  }

  const windowStart = mem[windowProp];
  if (!windowStart || now.getTime() - windowStart.getTime() >= WINDOW_MS) {
    mem[countProp] = 1;
    mem[windowProp] = now;
    return {
      allowed: true,
      remaining: MAX_LIMIT - 1,
      resetAt: new Date(now.getTime() + WINDOW_MS).toISOString(),
      resetInSeconds: Math.round(WINDOW_MS / 1000),
      currentCount: 1,
    };
  }

  if (mem[countProp] >= MAX_LIMIT) {
    const msRemaining = windowStart.getTime() + WINDOW_MS - now.getTime();
    return {
      allowed: false,
      remaining: 0,
      resetAt: new Date(windowStart.getTime() + WINDOW_MS).toISOString(),
      resetInSeconds: Math.max(0, Math.round(msRemaining / 1000)),
      currentCount: mem[countProp],
    };
  }

  mem[countProp] += 1;
  const msRemaining = windowStart.getTime() + WINDOW_MS - now.getTime();
  return {
    allowed: true,
    remaining: Math.max(0, MAX_LIMIT - mem[countProp]),
    resetAt: new Date(windowStart.getTime() + WINDOW_MS).toISOString(),
    resetInSeconds: Math.max(0, Math.round(msRemaining / 1000)),
    currentCount: mem[countProp],
  };
}

/**
 * Reads current usage status without consuming an allowance.
 */
export async function getGuestUsageStatus(identifier, ipAddress, MongoGuestUsageModel) {
  const WINDOW_MS = 24 * 60 * 60 * 1000;
  const MAX_LIMIT = 2;
  const now = new Date();

  let textToSign = { used: 0, max: MAX_LIMIT, remaining: MAX_LIMIT, resetAt: null, resetInSeconds: 0 };
  let signToText = { used: 0, max: MAX_LIMIT, remaining: MAX_LIMIT, resetAt: null, resetInSeconds: 0 };
  let xp = 10;

  let doc = null;
  if (mongoose.connection.readyState === 1 && MongoGuestUsageModel) {
    try {
      doc = await MongoGuestUsageModel.findOne({ guestIdentifier: identifier }).lean();
    } catch {}
  }
  if (!doc) {
    doc = inMemoryGuestUsage.get(identifier);
  }

  if (doc) {
    xp = Math.min(50, doc.xp || 10);

    // Text to sign status
    if (doc.textToSignWindowStart) {
      const start = new Date(doc.textToSignWindowStart);
      if (now.getTime() - start.getTime() < WINDOW_MS) {
        const msRemaining = start.getTime() + WINDOW_MS - now.getTime();
        textToSign.used = doc.textToSignCount || 0;
        textToSign.remaining = Math.max(0, MAX_LIMIT - textToSign.used);
        textToSign.resetAt = new Date(start.getTime() + WINDOW_MS).toISOString();
        textToSign.resetInSeconds = Math.round(msRemaining / 1000);
      }
    }

    // Sign to text status
    if (doc.signToTextWindowStart) {
      const start = new Date(doc.signToTextWindowStart);
      if (now.getTime() - start.getTime() < WINDOW_MS) {
        const msRemaining = start.getTime() + WINDOW_MS - now.getTime();
        signToText.used = doc.signToTextCount || 0;
        signToText.remaining = Math.max(0, MAX_LIMIT - signToText.used);
        signToText.resetAt = new Date(start.getTime() + WINDOW_MS).toISOString();
        signToText.resetInSeconds = Math.round(msRemaining / 1000);
      }
    }
  }

  return { textToSign, signToText, xp };
}
