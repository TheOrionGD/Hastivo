import { readFirebaseConfig, isFirebaseConfigured } from "./firebaseAnonymousAuth";
import { sessionManager } from "./sessionManager";

let authModulePromise = null;
let messagingModulePromise = null;

async function getFirebaseAuth() {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase web configuration missing. Please check your .env variables.");
  }

  if (!authModulePromise) {
    authModulePromise = (async () => {
      const [{ initializeApp, getApps, getApp }, authSdk] = await Promise.all([
        import("firebase/app"),
        import("firebase/auth"),
      ]);

      const config = readFirebaseConfig();
      const app = getApps().length ? getApp() : initializeApp(config);
      const auth = authSdk.getAuth(app);
      try {
        await authSdk.setPersistence(auth, authSdk.browserLocalPersistence);
      } catch {
        // Fallback if browser tracking prevention blocks persistent storage
        await authSdk.setPersistence(auth, authSdk.inMemoryPersistence).catch(() => {});
      }
      return { app, auth, authSdk };
    })();
  }
  return authModulePromise;
}

export async function getFirebaseMessaging() {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return null;
  }
  if (!isFirebaseConfigured()) {
    return null;
  }

  if (!messagingModulePromise) {
    messagingModulePromise = (async () => {
      try {
        const [{ getApp }, messagingSdk] = await Promise.all([
          import("firebase/app"),
          import("firebase/messaging"),
        ]);
        const app = getApp();
        const messaging = messagingSdk.getMessaging(app);
        return { messaging, messagingSdk };
      } catch (err) {
        console.warn(
          "[FCM-INIT] Firebase Messaging not supported in this environment:",
          err.message,
        );
        return null;
      }
    })();
  }
  return messagingModulePromise;
}

// Request notification permission and get FCM Device Push Token
export async function requestFCMToken(vapidKey = undefined) {
  try {
    if (typeof window === "undefined" || !("Notification" in window)) return null;
    if (Notification.permission === "denied") return null;
    const permission =
      Notification.permission === "granted"
        ? "granted"
        : await Notification.requestPermission();
    if (permission !== "granted") {
      return null;
    }

    const messagingWrapper = await getFirebaseMessaging();
    if (!messagingWrapper) return null;

    const { messaging, messagingSdk } = messagingWrapper;
    const options = vapidKey ? { vapidKey } : undefined;
    const currentToken = await messagingSdk.getToken(messaging, options);

    if (currentToken) {
      // Sync device push token with Hastivo backend
      const authToken = sessionManager.getToken();
      await fetch("/api/v1/auth/fcm-token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ fcmToken: currentToken }),
      }).catch(() => {});
      return currentToken;
    }
  } catch (err) {
    console.warn("[FCM-TOKEN] Could not retrieve FCM token:", err.message);
  }
  return null;
}

// Listen for incoming FCM messages in foreground
export async function onFCMMessage(callback) {
  const messagingWrapper = await getFirebaseMessaging();
  if (!messagingWrapper) return () => {};
  const { messaging, messagingSdk } = messagingWrapper;
  return messagingSdk.onMessage(messaging, (payload) => {
    callback?.(payload);
  });
}

async function parseJsonResponse(res, fallbackMessage) {
  const contentType = res.headers?.get?.("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      `Backend API server is unreachable (HTTP ${res.status}). Make sure the backend server is running on port 5000.`,
    );
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.success) {
    throw new Error(data?.message || fallbackMessage);
  }
  return data;
}

// Firebase Sign Up with Email and Password
export async function signUpWithFirebaseEmail({ email, password, fullName, username, phone }) {
  const { auth, authSdk } = await getFirebaseAuth();
  const userCredential = await authSdk.createUserWithEmailAndPassword(auth, email, password);

  if (fullName && auth.currentUser) {
    await authSdk.updateProfile(auth.currentUser, { displayName: fullName });
  }

  const idToken = await userCredential.user.getIdToken();
  const fcmToken = await requestFCMToken();

  // Exchange and synchronize with backend
  const res = await fetch("/api/v1/auth/firebase", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idToken,
      fcmToken,
      displayName: fullName,
      username,
      phone,
    }),
  });

  const data = await parseJsonResponse(
    res,
    "Failed to synchronize Firebase user with backend.",
  );

  sessionManager.setSession(data.token, data.user);
  return data;
}

// Firebase Sign In with Email and Password
export async function signInWithFirebaseEmail({ email, password }) {
  const { auth, authSdk } = await getFirebaseAuth();
  const userCredential = await authSdk.signInWithEmailAndPassword(auth, email, password);
  const idToken = await userCredential.user.getIdToken();
  const fcmToken = await requestFCMToken();

  const res = await fetch("/api/v1/auth/firebase", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idToken,
      fcmToken,
    }),
  });

  const data = await parseJsonResponse(res, "Failed to authenticate session with backend.");

  sessionManager.setSession(data.token, data.user);
  return data;
}

// Firebase Sign In with Google Popup
export async function signInWithFirebaseGoogle() {
  const { auth, authSdk } = await getFirebaseAuth();
  const provider = new authSdk.GoogleAuthProvider();
  provider.addScope("profile");
  provider.addScope("email");

  const userCredential = await authSdk.signInWithPopup(auth, provider);
  const idToken = await userCredential.user.getIdToken();
  const fcmToken = await requestFCMToken();

  const res = await fetch("/api/v1/auth/firebase", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idToken,
      fcmToken,
      displayName: userCredential.user.displayName,
    }),
  });

  const data = await parseJsonResponse(res, "Google sign-in sync failed.");

  sessionManager.setSession(data.token, data.user);
  return data;
}
