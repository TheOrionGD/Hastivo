import mongoose from 'mongoose';
import { normalizeIp } from './ipUtils.js';

/**
 * In-memory fallback map for IP Guest Trials when MongoDB is disconnected.
 * Map<normalizedIp, { ipAddress, sessionId, guestId, trialUsedAt, sessionExitedAt, hasExited, expireAt }>
 */
const inMemoryIpGuestTrials = new Map();

const TRIAL_WINDOW_MS = 24 * 60 * 60 * 1000; // Strict 24-hour limit

/**
 * Checks if an IP address is eligible to initialize or use a one-time guest demo session.
 *
 * Rules:
 * - If no trial record exists within 24h -> ELIGIBLE.
 * - If a trial record exists and `hasExited` is true -> EXHAUSTED (Cannot create or resume guest; must register).
 * - If a trial record exists, `hasExited` is false, and matching sessionId is provided -> ACTIVE (allowed to continue active session).
 * - If a trial record exists, `hasExited` is false, but NO or DIFFERENT sessionId is provided -> EXHAUSTED (Closed/reopened in new session context).
 *
 * @param {string} rawIp
 * @param {string|null} activeSessionId
 * @param {object} MongoIpGuestTrialModel
 * @returns {Promise<{
 *   eligible: boolean,
 *   isExhausted: boolean,
 *   isActiveSession: boolean,
 *   resetInSeconds: number,
 *   resetAt: string|null,
 *   message: string
 * }>}
 */
export async function checkIpGuestEligibility(rawIp, activeSessionId = null, MongoIpGuestTrialModel = null) {
  const { normalizedIp } = normalizeIp(rawIp);
  const now = new Date();

  // Try MongoDB if connected
  if (mongoose.connection.readyState === 1 && MongoIpGuestTrialModel) {
    try {
      const record = await MongoIpGuestTrialModel.findOne({ ipAddress: normalizedIp });

      if (!record) {
        return {
          eligible: true,
          isExhausted: false,
          isActiveSession: false,
          resetInSeconds: 0,
          resetAt: null,
          message: 'Guest demo trial is available for this IP.',
        };
      }

      // Check if 24h window has expired
      const trialTime = new Date(record.trialUsedAt).getTime();
      const elapsed = now.getTime() - trialTime;

      if (elapsed >= TRIAL_WINDOW_MS) {
        // Expired -> Clean up record and allow new trial
        await MongoIpGuestTrialModel.deleteOne({ _id: record._id });
        return {
          eligible: true,
          isExhausted: false,
          isActiveSession: false,
          resetInSeconds: 0,
          resetAt: null,
          message: 'Guest demo trial window has reset.',
        };
      }

      const msRemaining = TRIAL_WINDOW_MS - elapsed;
      const resetInSeconds = Math.max(0, Math.round(msRemaining / 1000));
      const resetAt = new Date(trialTime + TRIAL_WINDOW_MS).toISOString();

      // If session was explicitly exited OR different session ID
      if (record.hasExited) {
        return {
          eligible: false,
          isExhausted: true,
          isActiveSession: false,
          resetInSeconds,
          resetAt,
          message: 'Your IP address has already used its one-time 24-hour guest demo. Please register a free account to enter the dashboard.',
        };
      }

      // If active session ID matches the currently open session
      if (activeSessionId && record.sessionId === activeSessionId) {
        return {
          eligible: true,
          isExhausted: false,
          isActiveSession: true,
          resetInSeconds,
          resetAt,
          message: 'Current guest demo session is active.',
        };
      }

      // No matching session provided or attempted new session from same IP
      return {
        eligible: false,
        isExhausted: true,
        isActiveSession: false,
        resetInSeconds,
        resetAt,
        message: 'Your IP address has already used its one-time 24-hour guest demo. Please register a free account to enter the dashboard.',
      };
    } catch (err) {
      console.warn('[IP_TRIAL_SERVICE] Mongo query error, using memory fallback:', err.message);
    }
  }

  // Memory fallback
  const memRecord = inMemoryIpGuestTrials.get(normalizedIp);
  if (!memRecord) {
    return {
      eligible: true,
      isExhausted: false,
      isActiveSession: false,
      resetInSeconds: 0,
      resetAt: null,
      message: 'Guest demo trial is available for this IP.',
    };
  }

  const trialTime = new Date(memRecord.trialUsedAt).getTime();
  const elapsed = now.getTime() - trialTime;

  if (elapsed >= TRIAL_WINDOW_MS) {
    inMemoryIpGuestTrials.delete(normalizedIp);
    return {
      eligible: true,
      isExhausted: false,
      isActiveSession: false,
      resetInSeconds: 0,
      resetAt: null,
      message: 'Guest demo trial window has reset.',
    };
  }

  const msRemaining = TRIAL_WINDOW_MS - elapsed;
  const resetInSeconds = Math.max(0, Math.round(msRemaining / 1000));
  const resetAt = new Date(trialTime + TRIAL_WINDOW_MS).toISOString();

  if (memRecord.hasExited) {
    return {
      eligible: false,
      isExhausted: true,
      isActiveSession: false,
      resetInSeconds,
      resetAt,
      message: 'Your IP address has already used its one-time 24-hour guest demo. Please register a free account to enter the dashboard.',
    };
  }

  if (activeSessionId && memRecord.sessionId === activeSessionId) {
    return {
      eligible: true,
      isExhausted: false,
      isActiveSession: true,
      resetInSeconds,
      resetAt,
      message: 'Current guest demo session is active.',
    };
  }

  return {
    eligible: false,
    isExhausted: true,
    isActiveSession: false,
    resetInSeconds,
    resetAt,
    message: 'Your IP address has already used its one-time 24-hour guest demo. Please register a free account to enter the dashboard.',
  };
}

/**
 * Records the initiation of a one-time 24-hour guest demo session for an IP address.
 * @param {string} rawIp
 * @param {string} sessionId
 * @param {string} guestId
 * @param {object} MongoIpGuestTrialModel
 * @returns {Promise<{ success: boolean, trialUsedAt: Date, expireAt: Date }>}
 */
export async function recordGuestTrialStart(rawIp, sessionId, guestId, MongoIpGuestTrialModel = null) {
  const { normalizedIp, ipVersion } = normalizeIp(rawIp);
  const now = new Date();
  const expireAt = new Date(now.getTime() + TRIAL_WINDOW_MS);

  const trialData = {
    ipAddress: normalizedIp,
    ipVersion,
    sessionId,
    guestId,
    trialUsedAt: now,
    sessionExitedAt: null,
    hasExited: false,
    expireAt,
  };

  inMemoryIpGuestTrials.set(normalizedIp, trialData);

  if (mongoose.connection.readyState === 1 && MongoIpGuestTrialModel) {
    try {
      await MongoIpGuestTrialModel.findOneAndUpdate(
        { ipAddress: normalizedIp },
        { $set: trialData },
        { upsert: true, new: true }
      );
    } catch (err) {
      console.warn('[IP_TRIAL_SERVICE] Error saving trial start to Mongo:', err.message);
    }
  }

  return { success: true, trialUsedAt: now, expireAt };
}

/**
 * Marks a guest session as closed/exited for an IP address.
 * Once marked exited, the IP is locked out of guest mode for the remaining 24 hours.
 * @param {string} rawIp
 * @param {string|null} sessionId
 * @param {object} MongoIpGuestTrialModel
 * @returns {Promise<{ success: boolean, message: string }>}
 */
export async function markGuestSessionExited(rawIp, sessionId = null, MongoIpGuestTrialModel = null) {
  const { normalizedIp } = normalizeIp(rawIp);
  const now = new Date();

  const memRecord = inMemoryIpGuestTrials.get(normalizedIp);
  if (memRecord) {
    memRecord.hasExited = true;
    memRecord.sessionExitedAt = now;
    inMemoryIpGuestTrials.set(normalizedIp, memRecord);
  } else {
    inMemoryIpGuestTrials.set(normalizedIp, {
      ipAddress: normalizedIp,
      ipVersion: normalizedIp.includes(':') ? 'IPv6' : 'IPv4',
      sessionId: sessionId || 'unknown',
      guestId: 'guest_exited',
      trialUsedAt: now,
      sessionExitedAt: now,
      hasExited: true,
      expireAt: new Date(now.getTime() + TRIAL_WINDOW_MS),
    });
  }

  if (mongoose.connection.readyState === 1 && MongoIpGuestTrialModel) {
    try {
      await MongoIpGuestTrialModel.findOneAndUpdate(
        { ipAddress: normalizedIp },
        {
          $set: {
            hasExited: true,
            sessionExitedAt: now,
          },
          $setOnInsert: {
            sessionId: sessionId || 'unknown',
            guestId: 'guest_exited',
            trialUsedAt: now,
            expireAt: new Date(now.getTime() + TRIAL_WINDOW_MS),
          },
        },
        { upsert: true }
      );
    } catch (err) {
      console.warn('[IP_TRIAL_SERVICE] Error marking session exit in Mongo:', err.message);
    }
  }

  return {
    success: true,
    message: 'Guest demo session terminated. 24-hour IP quota is now locked until expiration.',
  };
}

/**
 * Retrieves IP guest trial status metrics for the administrative dashboard.
 * @param {object} MongoIpGuestTrialModel
 * @returns {Promise<{ totalTrials24h: number, activeDemoCount: number, exitedCount: number, recentTrials: Array }>}
 */
export async function getIpGuestTrialTelemetry(MongoIpGuestTrialModel = null) {
  if (mongoose.connection.readyState === 1 && MongoIpGuestTrialModel) {
    try {
      const records = await MongoIpGuestTrialModel.find().sort({ trialUsedAt: -1 }).limit(100).lean();
      const activeCount = records.filter((r) => !r.hasExited).length;
      const exitedCount = records.filter((r) => r.hasExited).length;

      return {
        totalTrials24h: records.length,
        activeDemoCount: activeCount,
        exitedCount: exitedCount,
        recentTrials: records.map((r) => ({
          ipAddress: r.ipAddress,
          ipVersion: r.ipVersion,
          trialUsedAt: r.trialUsedAt,
          sessionExitedAt: r.sessionExitedAt,
          hasExited: r.hasExited,
          expireAt: r.expireAt,
        })),
      };
    } catch (err) {
      console.warn('[IP_TRIAL_SERVICE] Error retrieving Mongo telemetry:', err.message);
    }
  }

  const records = Array.from(inMemoryIpGuestTrials.values());
  const activeCount = records.filter((r) => !r.hasExited).length;
  const exitedCount = records.filter((r) => r.hasExited).length;

  return {
    totalTrials24h: records.length,
    activeDemoCount: activeCount,
    exitedCount: exitedCount,
    recentTrials: records,
  };
}
