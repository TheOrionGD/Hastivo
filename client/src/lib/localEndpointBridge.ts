export const DEFAULT_LOCAL_API_BASE = "http://localhost:5000";
export const DEFAULT_LOCAL_WS_BASE = "ws://localhost:5002";

const STORAGE_API_KEY = "hastivo_local_api_base";
const STORAGE_WS_KEY = "hastivo_local_ws_base";
const STORAGE_CONNECTOR_KEY = "hastivo_show_local_connector";
export const LOCAL_CONNECTIVITY_EVENT = "hastivo:local-connectivity";

export interface LocalConnectivityStatus {
  apiBase: string;
  wsBase: string;
  hostedStatic: boolean;
  gatewayConnected: boolean;
  microserviceConnected: boolean;
  gatewayLatencyMs: number | null;
  checkedAt: string | null;
  error: string | null;
}

/** Resolve a public asset path relative to Vite's configured BASE_URL. */
export function assetUrl(path: string): string {
  const clean = path.replace(/^\/+/, "");
  const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
  return base ? `${base}/${clean}` : `/${clean}`;
}

export function getRouterBasePath(): string {
  const raw = import.meta.env.BASE_URL || "/";
  if (raw === "./" || raw === ".") return "/";
  return raw.startsWith("/") ? raw : `/${raw}`;
}

export function isHostedStaticEnvironment(): boolean {
  if (typeof window === "undefined") return false;
  const { hostname, protocol } = window.location;
  return hostname.endsWith(".github.io") || protocol === "file:";
}

function normalizeHttpOrigin(raw: string | null | undefined): string {
  if (!raw) return "";
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `http://${trimmed}`;
}

function normalizeWsOrigin(raw: string | null | undefined): string {
  if (!raw) return "";
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  if (/^wss?:\/\//i.test(trimmed)) return trimmed;
  if (/^https:\/\//i.test(trimmed)) return trimmed.replace(/^https:\/\//i, "wss://");
  if (/^http:\/\//i.test(trimmed)) return trimmed.replace(/^http:\/\//i, "ws://");
  return `ws://${trimmed}`;
}

export function getConfiguredApiBase(): string {
  if (typeof window !== "undefined") {
    try {
      const saved = normalizeHttpOrigin(window.localStorage.getItem(STORAGE_API_KEY));
      if (saved) return saved;
    } catch {}
  }
  const envUrl = normalizeHttpOrigin(import.meta.env.VITE_API_URL);
  if (isHostedStaticEnvironment()) {
    return envUrl || DEFAULT_LOCAL_API_BASE;
  }
  return envUrl || "";
}

export function getConfiguredWsBase(): string {
  if (typeof window !== "undefined") {
    try {
      const saved = normalizeWsOrigin(window.localStorage.getItem(STORAGE_WS_KEY));
      if (saved) return saved;
    } catch {}
  }
  const envWs = normalizeWsOrigin(import.meta.env.VITE_MICROSERVICE_URL);
  return envWs || DEFAULT_LOCAL_WS_BASE;
}

export function setLocalEndpointConfig({ apiBase, wsBase }: { apiBase?: string; wsBase?: string }) {
  if (typeof window === "undefined") return;
  try {
    if (apiBase !== undefined) {
      const normalized = normalizeHttpOrigin(apiBase);
      if (normalized) window.localStorage.setItem(STORAGE_API_KEY, normalized);
      else window.localStorage.removeItem(STORAGE_API_KEY);
    }
    if (wsBase !== undefined) {
      const normalized = normalizeWsOrigin(wsBase);
      if (normalized) window.localStorage.setItem(STORAGE_WS_KEY, normalized);
      else window.localStorage.removeItem(STORAGE_WS_KEY);
    }
  } catch {}
}

export function clearLocalEndpointConfig() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_API_KEY);
    window.localStorage.removeItem(STORAGE_WS_KEY);
  } catch {}
}

export function shouldShowLocalConnector(): boolean {
  if (typeof window === "undefined") return false;
  if (isHostedStaticEnvironment()) return true;
  try {
    return window.localStorage.getItem(STORAGE_CONNECTOR_KEY) === "1";
  } catch {
    return false;
  }
}

export function syncEndpointsFromUrlParams() {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const apiParam = params.get("api") || params.get("tunnel");
    const wsParam = params.get("ws");
    const connectParam = params.get("connect");

    if (apiParam) {
      setLocalEndpointConfig({
        apiBase: apiParam,
        wsBase: wsParam || (params.get("tunnel") ? normalizeWsOrigin(apiParam) : undefined),
      });
    } else if (wsParam) {
      setLocalEndpointConfig({ wsBase: wsParam });
    }

    if (connectParam === "1") {
      window.localStorage.setItem(STORAGE_CONNECTOR_KEY, "1");
    }
  } catch {}
}

export function resolveApiRequestUrl(inputUrl: string): string {
  if (!inputUrl.startsWith("/api/") && inputUrl !== "/api" && !inputUrl.startsWith("/health")) {
    return inputUrl;
  }

  let explicitOverride = "";
  if (typeof window !== "undefined") {
    try {
      explicitOverride = normalizeHttpOrigin(window.localStorage.getItem(STORAGE_API_KEY));
    } catch {}
  }

  if (explicitOverride) {
    return `${explicitOverride}${inputUrl}`;
  }

  // On GitHub Pages / static hosts there is no same-origin /api proxy, so route to localhost:5000
  if (isHostedStaticEnvironment()) {
    const targetBase = getConfiguredApiBase() || DEFAULT_LOCAL_API_BASE;
    return `${targetBase}${inputUrl}`;
  }

  // In local Vite dev / SSR server, keep relative URLs so the same-origin proxy handles LAN/localhost
  return inputUrl;
}

export function installEndpointFetchBridge() {
  if (typeof window === "undefined") return;
  const g = window as unknown as {
    __HASTIVO_RAW_FETCH__?: typeof window.fetch;
    __HASTIVO_FETCH_BRIDGED__?: boolean;
  };
  if (g.__HASTIVO_FETCH_BRIDGED__) return;

  syncEndpointsFromUrlParams();

  const rawFetch = window.fetch.bind(window);
  g.__HASTIVO_RAW_FETCH__ = rawFetch;
  g.__HASTIVO_FETCH_BRIDGED__ = true;

  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === "string") {
      const resolved = resolveApiRequestUrl(input);
      if (resolved !== input) {
        return rawFetch(resolved, {
          ...init,
          mode: init?.mode ?? "cors",
          credentials: init?.credentials ?? "include",
        });
      }
      if (input instanceof Request) {
        try {
          const reqUrl = new URL(input.url, window.location.origin);
          if (reqUrl.origin === window.location.origin) {
            const path = reqUrl.pathname + reqUrl.search;
            const resolved = resolveApiRequestUrl(path);
            if (resolved !== path) {
              const rewrittenRequest = new Request(resolved, input);
              return rawFetch(rewrittenRequest, {
                ...init,
                mode: init?.mode ?? "cors",
                credentials: init?.credentials ?? "include",
              });
            }
          }
        } catch {}
      }

      return rawFetch(input, init);
    }

    if (input instanceof URL) {
      const path = input.pathname + input.search;
      if (input.origin === window.location.origin) {
        const resolved = resolveApiRequestUrl(path);
        if (resolved !== path) {
          return rawFetch(resolved, {
            ...init,
            mode: init?.mode ?? "cors",
            credentials: init?.credentials ?? "include",
          });
        }
      }
    }

    if (input instanceof Request) {
      try {
        const reqUrl = new URL(input.url, window.location.origin);
        if (reqUrl.origin === window.location.origin) {
          const path = reqUrl.pathname + reqUrl.search;
          const resolved = resolveApiRequestUrl(path);
          if (resolved !== path) {
            const rewrittenRequest = new Request(resolved, input);
            return rawFetch(rewrittenRequest, {
              ...init,
              mode: init?.mode ?? "cors",
              credentials: init?.credentials ?? "include",
            });
          }
        }
      } catch {}
    }

    return rawFetch(input, init);
  };
}

async function pingEndpoint(
  url: string,
  timeoutMs = 3500,
): Promise<{ ok: boolean; latencyMs: number | null; error?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = performance.now();
  const rawFetch =
    (window as unknown as { __HASTIVO_RAW_FETCH__?: typeof window.fetch }).__HASTIVO_RAW_FETCH__ ||
    window.fetch.bind(window);

  try {
    const res = await rawFetch(url, {
      method: "GET",
      mode: "cors",
      credentials: "include",
      signal: controller.signal,
    });
    const latencyMs = Math.round(performance.now() - start);
    return { ok: res.ok, latencyMs };
  } catch (err) {
    return {
      ok: false,
      latencyMs: null,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function probeLocalTerminalServices(
  customApiBase?: string,
  customWsBase?: string,
): Promise<LocalConnectivityStatus> {
  const apiBase =
    normalizeHttpOrigin(customApiBase) || getConfiguredApiBase() || DEFAULT_LOCAL_API_BASE;
  const wsBase = normalizeWsOrigin(customWsBase) || getConfiguredWsBase() || DEFAULT_LOCAL_WS_BASE;
  const wsHttpBase = wsBase.replace(/^wss:/i, "https:").replace(/^ws:/i, "http:");

  const [gateway, microservice] = await Promise.all([
    pingEndpoint(`${apiBase}/api/v1/health`),
    pingEndpoint(`${wsHttpBase}/api/v1/health`),
  ]);

  const status: LocalConnectivityStatus = {
    apiBase,
    wsBase,
    hostedStatic: isHostedStaticEnvironment(),
    gatewayConnected: gateway.ok,
    microserviceConnected: microservice.ok,
    gatewayLatencyMs: gateway.latencyMs,
    checkedAt: new Date().toISOString(),
    error: gateway.ok ? null : gateway.error || "Local backend server unreachable",
  };

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(LOCAL_CONNECTIVITY_EVENT, { detail: status }));
  }

  return status;
}
