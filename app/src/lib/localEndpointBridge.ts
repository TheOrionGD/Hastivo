export const DEFAULT_LOCAL_API_BASE = 'http://localhost:5000';
export const DEFAULT_SHOWCASE_API_BASE = 'http://localhost:3000';

const STORAGE_API_KEY = 'hastivo_local_api_base';
const STORAGE_SHOWCASE_KEY = 'hastivo_showcase_api_base';

export function isHostedStaticEnvironment(): boolean {
  if (typeof window === 'undefined') return false;
  const { hostname, protocol } = window.location;
  return hostname.endsWith('.github.io') || protocol === 'file:';
}

function normalizeHttpOrigin(raw: string | null | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
}

export function resolveRouterBasename(): string {
  const base = import.meta.env.BASE_URL || '/';
  if (base === './' || base === '.') {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/Hastivo/app')) {
      return '/Hastivo/app';
    }
    return '/';
  }
  return base.replace(/\/+$/, '') || '/';
}

export function syncEndpointsFromUrlParams(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const apiParam = params.get('api') || params.get('tunnel');
    const showcaseParam = params.get('appApi');

    if (apiParam) {
      const normalized = normalizeHttpOrigin(apiParam);
      if (normalized) window.localStorage.setItem(STORAGE_API_KEY, normalized);
    }
    if (showcaseParam) {
      const normalized = normalizeHttpOrigin(showcaseParam);
      if (normalized) window.localStorage.setItem(STORAGE_SHOWCASE_KEY, normalized);
    }
  } catch {}
}

export function resolveAppApiUrl(inputUrl: string): string {
  if (!inputUrl.startsWith('/api/')) return inputUrl;

  let override = '';
  try {
    override = normalizeHttpOrigin(window.localStorage.getItem(STORAGE_API_KEY));
  } catch {}

  if (override) return `${override}${inputUrl}`;
  if (!isHostedStaticEnvironment()) return inputUrl;

  // Showcase endpoints (/api/health, /api/inquiries, /api/discovery-calls, /api/gemini/*)
  if (
    inputUrl.startsWith('/api/health') ||
    inputUrl.startsWith('/api/inquiries') ||
    inputUrl.startsWith('/api/discovery-calls') ||
    inputUrl.startsWith('/api/gemini/')
  ) {
    let showcaseBase = '';
    try {
      showcaseBase = normalizeHttpOrigin(window.localStorage.getItem(STORAGE_SHOWCASE_KEY));
    } catch {}
    return `${showcaseBase || DEFAULT_SHOWCASE_API_BASE}${inputUrl}`;
  }

  return `${DEFAULT_LOCAL_API_BASE}${inputUrl}`;
}

export function initAppLocalBridge(): void {
  if (typeof window === 'undefined') return;
  const g = window as unknown as {
    __HASTIVO_APP_FETCH_BRIDGED__?: boolean;
  };
  if (g.__HASTIVO_APP_FETCH_BRIDGED__) return;
  g.__HASTIVO_APP_FETCH_BRIDGED__ = true;

  syncEndpointsFromUrlParams();
  const rawFetch = window.fetch.bind(window);

  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === 'string') {
      const resolved = resolveAppApiUrl(input);
      if (resolved !== input) {
        return rawFetch(resolved, {
          ...init,
          mode: init?.mode ?? 'cors',
          credentials: init?.credentials ?? 'include',
        });
      }
    }
    return rawFetch(input, init);
  };

  // Proactively request localhost connectivity when initialized on GitHub Pages
  if (isHostedStaticEnvironment()) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const target = resolveAppApiUrl('/api/v1/health');
    rawFetch(target, {
      method: 'GET',
      mode: 'cors',
      credentials: 'include',
      signal: controller.signal,
    })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
  }
}
