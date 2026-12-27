/**
 * Hastivo Client Local Session Manager
 * Stores JWT authentication tokens, active user profile, and session state
 * backed by localStorage for standard local/MongoDB backend architecture.
 */

import { getConfiguredApiBase } from "@/lib/localEndpointBridge";

const TOKEN_KEY = "hastivo_auth_token";
const USER_KEY = "hastivo_auth_user";

type AuthListener = (user: any | null) => void;
const listeners = new Set<AuthListener>();

export const sessionManager = {
  getToken(): string | null {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  setSession(token: string, user: any) {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      listeners.forEach((fn) => fn(user));
    } catch {}
  },

  getUser(): any | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  clearSession() {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      listeners.forEach((fn) => fn(null));
    } catch {}
  },

  subscribe(callback: AuthListener) {
    listeners.add(callback);
    return () => {
      listeners.delete(callback);
    };
  },
};

function isApiV1Request(url: string): boolean {
  if (!url) return false;
  if (url.startsWith("/api/v1/")) return true;
  try {
    const parsed = new URL(url, window.location.origin);
    if (!parsed.pathname.startsWith("/api/v1/")) return false;
    if (parsed.origin === window.location.origin) return true;
    const configuredBase = getConfiguredApiBase();
    if (configuredBase) {
      return parsed.origin === new URL(configuredBase).origin;
    }
  } catch {
    return false;
  }
  return false;
}

// Automatically attach Bearer token to all same-origin or configured-API /api/v1/ requests
if (typeof window !== "undefined" && typeof window.fetch === "function") {
  const originalFetch = window.fetch.bind(window);
  const patchedKey = "__hastivo_fetch_patched__";
  if (!(window as any)[patchedKey]) {
    (window as any)[patchedKey] = true;
    window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (isApiV1Request(url)) {
        const token = sessionManager.getToken();
        if (token) {
          const headers = new Headers(input instanceof Request ? input.headers : undefined);
          if (init?.headers) {
            new Headers(init.headers).forEach((value, key) => {
              headers.set(key, value);
            });
          }
          if (!headers.has("Authorization")) {
            headers.set("Authorization", `Bearer ${token}`);
          }
          return originalFetch(input, { ...init, headers });
        }
      }
      return originalFetch(input, init);
    };
  }
}
