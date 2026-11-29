import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import path from 'path';
import fs from 'fs';

let firebaseApp = null;
let messagingInstance = null;

export function initFirebaseMessaging() {
  if (firebaseApp) return messagingInstance;

  try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    let privateKey = process.env.FIREBASE_PRIVATE_KEY;
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

    let credential = null;

    if (serviceAccountPath) {
      const resolvedPath = path.isAbsolute(serviceAccountPath)
        ? serviceAccountPath
        : path.resolve(process.cwd(), serviceAccountPath);
      if (fs.existsSync(resolvedPath)) {
        const fileContent = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
        credential = cert(fileContent);
      }
    }

    // Auto-detect root service account if not explicitly found
    if (!credential) {
      const candidates = [
        path.resolve(process.cwd(), 'hastivo-firebase-adminsdk-fbsvc-1faab8f5a2.json'),
        path.resolve(process.cwd(), '../hastivo-firebase-adminsdk-fbsvc-1faab8f5a2.json'),
      ];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
          const fileContent = JSON.parse(fs.readFileSync(candidate, 'utf8'));
          credential = cert(fileContent);
          break;
        }
      }
    }

    if (!credential && projectId && clientEmail && privateKey) {
      if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
        privateKey = privateKey.slice(1, -1);
      }
      privateKey = privateKey.replace(/\\n/g, '\n');

      credential = cert({
        projectId,
        clientEmail,
        privateKey,
      });
    }

    if (credential) {
      const apps = getApps();
      const appName = 'hastivo-microservice';
      const existing = apps.find(a => a.name === appName);
      if (existing) {
        firebaseApp = existing;
      } else {
        firebaseApp = initializeApp({
          credential,
          projectId,
        }, appName);
      }
      messagingInstance = getMessaging(firebaseApp);
      console.log('[MICROSERVICE-FCM] Firebase Cloud Messaging initialized.');
    }
  } catch (err) {
    console.warn(`[MICROSERVICE-FCM] Notice: ${err.message}`);
  }

  return messagingInstance;
}

export async function dispatchFCM({ token, topic, tokens, title, body, data = {} }) {
  const messaging = initFirebaseMessaging();
  if (!messaging) {
    return { success: true, simulated: true, messageId: `mock_fcm_${Date.now()}` };
  }

  try {
    const payload = {
      notification: { title, body },
      data: Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])
      ),
    };

    if (token) {
      const response = await messaging.send({ ...payload, token });
      return { success: true, messageId: response };
    } else if (tokens && tokens.length > 0) {
      const response = await messaging.sendEachForMulticast({ ...payload, tokens });
      return { success: true, successCount: response.successCount, failureCount: response.failureCount };
    }
  } catch (err) {
    return { success: false, error: err.message };
  }
}
