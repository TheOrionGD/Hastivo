import React, { useEffect, useState } from "react";
import { Terminal, Wifi, WifiOff, RefreshCw, Check, Copy, X } from "lucide-react";
import {
  DEFAULT_LOCAL_API_BASE,
  DEFAULT_LOCAL_WS_BASE,
  LOCAL_CONNECTIVITY_EVENT,
  LocalConnectivityStatus,
  clearLocalEndpointConfig,
  getConfiguredApiBase,
  getConfiguredWsBase,
  isHostedStaticEnvironment,
  probeLocalTerminalServices,
  setLocalEndpointConfig,
  shouldShowLocalConnector,
} from "@/lib/localEndpointBridge";

export function LocalBackendConnector() {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [probing, setProbing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [apiInput, setApiInput] = useState(DEFAULT_LOCAL_API_BASE);
  const [wsInput, setWsInput] = useState(DEFAULT_LOCAL_WS_BASE);
  const [status, setStatus] = useState<LocalConnectivityStatus | null>(null);

  useEffect(() => {
    const show = shouldShowLocalConnector();
    setVisible(show);
    setApiInput(getConfiguredApiBase() || DEFAULT_LOCAL_API_BASE);
    setWsInput(getConfiguredWsBase() || DEFAULT_LOCAL_WS_BASE);

    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent<LocalConnectivityStatus>).detail;
      if (detail) setStatus(detail);
    };
    window.addEventListener(LOCAL_CONNECTIVITY_EVENT, onUpdate);

    // When initialized on GitHub Pages (or when connector mode is active), request localhost connectivity
    if (isHostedStaticEnvironment() || show) {
      setProbing(true);
      probeLocalTerminalServices()
        .catch(() => {})
        .finally(() => setProbing(false));
    }

    return () => {
      window.removeEventListener(LOCAL_CONNECTIVITY_EVENT, onUpdate);
    };
  }, []);

  if (!visible) return null;

  const connected = Boolean(status?.gatewayConnected);

  const handleConnect = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setProbing(true);
    setLocalEndpointConfig({ apiBase: apiInput, wsBase: wsInput });
    try {
      await probeLocalTerminalServices(apiInput, wsInput);
    } finally {
      setProbing(false);
    }
  };

  const handleReset = async () => {
    clearLocalEndpointConfig();
    setApiInput(DEFAULT_LOCAL_API_BASE);
    setWsInput(DEFAULT_LOCAL_WS_BASE);
    setProbing(true);
    try {
      await probeLocalTerminalServices(DEFAULT_LOCAL_API_BASE, DEFAULT_LOCAL_WS_BASE);
    } finally {
      setProbing(false);
    }
  };

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText("npm run dev:backend && npm run dev:services");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className="fixed bottom-5 right-4 sm:right-6 z-50 flex flex-col items-end gap-2 select-none">
      {open && (
        <div className="w-[310px] sm:w-[350px] rounded-2xl border border-border bg-surface/95 dark:bg-background-2/95 backdrop-blur-2xl p-4 shadow-2xl text-foreground space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal size={15} className="text-coral" />
              <span className="text-xs font-mono font-semibold uppercase tracking-wider">
                Localhost Terminal Bridge
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-full text-text-3 hover:text-foreground hover:bg-elevated cursor-pointer"
              aria-label="Close localhost bridge settings"
            >
              <X size={14} />
            </button>
          </div>

          <p className="text-xs text-text-2 leading-relaxed">
            Connect this GitHub Pages client to your locally running backend terminal services or an
            HTTPS tunnel (e.g. Cloudflare / ngrok).
          </p>

          <form onSubmit={handleConnect} className="space-y-2.5">
            <div>
              <label className="block text-[11px] font-mono text-text-3 mb-1">
                API Gateway Endpoint (Port 5000)
              </label>
              <input
                type="url"
                value={apiInput}
                onChange={(e) => setApiInput(e.target.value)}
                placeholder="http://localhost:5000"
                className="w-full rounded-xl border border-border bg-background-2 px-3 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-coral"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-text-3 mb-1">
                Realtime WebSocket Endpoint (Port 5002)
              </label>
              <input
                type="text"
                value={wsInput}
                onChange={(e) => setWsInput(e.target.value)}
                placeholder="ws://localhost:5002"
                className="w-full rounded-xl border border-border bg-background-2 px-3 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-coral"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={probing}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-coral text-charcoal px-3 py-1.5 text-xs font-semibold cursor-pointer hover:opacity-90 disabled:opacity-60"
              >
                <RefreshCw size={12} className={probing ? "animate-spin" : ""} />
                <span>{probing ? "Connecting…" : "Connect Localhost"}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full border border-border px-3 py-1.5 text-xs font-mono text-text-2 hover:text-foreground hover:bg-elevated cursor-pointer"
              >
                Reset
              </button>
            </div>
          </form>

          <div className="rounded-xl border border-border bg-background-2/80 p-2.5 text-[11px] font-mono space-y-1.5">
            <div className="flex items-center justify-between text-text-2">
              <span>Gateway (:5000):</span>
              <span className={connected ? "text-coral font-semibold" : "text-text-3"}>
                {connected
                  ? `Connected${status?.gatewayLatencyMs != null ? ` (${status.gatewayLatencyMs}ms)` : ""}`
                  : "Offline"}
              </span>
            </div>
            <div className="flex items-center justify-between text-text-2">
              <span>Realtime (:5002):</span>
              <span
                className={
                  status?.microserviceConnected ? "text-coral font-semibold" : "text-text-3"
                }
              >
                {status?.microserviceConnected ? "Connected" : "Offline"}
              </span>
            </div>
            <button
              type="button"
              onClick={copyCommand}
              className="mt-1 w-full flex items-center justify-between rounded-lg border border-border bg-surface px-2.5 py-1 text-[10px] text-text-2 hover:text-foreground cursor-pointer"
              title="Copy local server startup command"
            >
              <span className="truncate">npm run dev:backend &amp;&amp; npm run dev:services</span>
              {copied ? (
                <Check size={12} className="text-coral shrink-0" />
              ) : (
                <Copy size={12} className="shrink-0" />
              )}
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-mono shadow-lg backdrop-blur-xl transition-colors cursor-pointer ${
          connected
            ? "border-coral/40 bg-surface/90 text-foreground"
            : "border-border bg-surface/85 text-text-2 hover:text-foreground hover:border-coral/40"
        }`}
        title="Configure Localhost Terminal Services Connectivity"
      >
        {connected ? (
          <Wifi size={13} className="text-coral" />
        ) : (
          <WifiOff size={13} className="text-text-3" />
        )}
        <span>
          {probing ? "Checking Localhost…" : connected ? "Localhost Ready" : "Connect Localhost"}
        </span>
      </button>
    </div>
  );
}

export default LocalBackendConnector;
