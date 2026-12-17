import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  clearLocalEndpointConfig,
  getConfiguredApiBase,
  getConfiguredWsBase,
  installEndpointFetchBridge,
  probeLocalTerminalServices,
  resolveApiRequestUrl,
  setLocalEndpointConfig,
  syncEndpointsFromUrlParams,
} from "@/lib/localEndpointBridge";

function ensureStorage() {
  const store = new Map<string, string>();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => store.clear(),
    },
  });
}

describe("localEndpointBridge", () => {
  beforeEach(() => {
    ensureStorage();
    clearLocalEndpointConfig();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, "", "/");
  });

  it("reads and persists ?api= and ?ws= handoff parameters from URL", () => {
    window.history.replaceState(
      null,
      "",
      "/?api=https://demo.trycloudflare.com&ws=wss://demo-ws.trycloudflare.com",
    );
    syncEndpointsFromUrlParams();

    expect(getConfiguredApiBase()).toBe("https://demo.trycloudflare.com");
    expect(getConfiguredWsBase()).toBe("wss://demo-ws.trycloudflare.com");
    expect(resolveApiRequestUrl("/api/v1/auth/login")).toBe(
      "https://demo.trycloudflare.com/api/v1/auth/login",
    );
  });

  it("rewrites relative /api/ requests via installed fetch bridge when local endpoint is set", async () => {
    setLocalEndpointConfig({ apiBase: "http://localhost:5000" });

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: "healthy" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    window.fetch = mockFetch;
    (window as unknown as { __HASTIVO_FETCH_BRIDGED__?: boolean }).__HASTIVO_FETCH_BRIDGED__ =
      false;

    installEndpointFetchBridge();
    await window.fetch("/api/v1/settings");

    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:5000/api/v1/settings",
      expect.objectContaining({ mode: "cors" }),
    );
  });

  it("probes both gateway (:5000) and microservice (:5002) health endpoints", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: "healthy" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    (window as unknown as { __HASTIVO_RAW_FETCH__?: typeof window.fetch }).__HASTIVO_RAW_FETCH__ =
      mockFetch;

    const result = await probeLocalTerminalServices("http://localhost:5000", "ws://localhost:5002");

    expect(result.gatewayConnected).toBe(true);
    expect(result.microserviceConnected).toBe(true);
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:5000/api/v1/health",
      expect.objectContaining({ mode: "cors" }),
    );
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:5002/api/v1/health",
      expect.objectContaining({ mode: "cors" }),
    );
  });
});
