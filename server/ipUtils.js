/**
 * Hastivo Centralized IP Extraction & Normalization Utility
 *
 * Requirements:
 * - RFC-compliant IPv4 and IPv6 extraction and normalization.
 * - Handles IPv4-mapped IPv6 addresses (e.g. ::ffff:192.168.1.1 -> 192.168.1.1).
 * - Safe handling of X-Forwarded-For, X-Real-IP, and socket remote addresses.
 * - Normalized canonical formatting for comparisons.
 * - User IP masking for privacy preservation in audit and telemetry.
 */

/**
 * Normalizes an IPv4 or IPv6 address string into a canonical, comparable format.
 * @param {string} rawIp
 * @returns {{ normalizedIp: string, ipVersion: 'IPv4' | 'IPv6' }}
 */
export function normalizeIp(rawIp) {
  if (!rawIp || typeof rawIp !== 'string') {
    return { normalizedIp: '127.0.0.1', ipVersion: 'IPv4' };
  }

  let ip = rawIp.trim();

  // Strip port if present in IPv4 (e.g., 192.168.1.10:54321)
  if (ip.includes('.') && ip.includes(':')) {
    // Check if it's IPv4-mapped IPv6 like ::ffff:192.168.1.1 or ::ffff:192.168.1.1:5000
    const ipv4MappedMatch = ip.match(/(?:(?:::ffff:)|(?:0:0:0:0:0:ffff:))?(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})(?::\d+)?$/i);
    if (ipv4MappedMatch) {
      ip = ipv4MappedMatch[1];
    } else {
      // Standard IPv4 with port e.g. 1.2.3.4:8080
      const parts = ip.split(':');
      if (parts.length === 2 && parts[0].includes('.')) {
        ip = parts[0];
      }
    }
  }

  // Handle localhost IPv6
  if (ip === '::1' || ip === '0:0:0:0:0:0:0:1') {
    return { normalizedIp: '127.0.0.1', ipVersion: 'IPv4' };
  }

  // Determine IP version
  if (ip.includes('.')) {
    // IPv4 validation and cleanup
    const octets = ip.split('.');
    if (octets.length === 4) {
      const cleanOctets = octets.map((o) => {
        const num = parseInt(o, 10);
        return isNaN(num) ? '0' : String(Math.max(0, Math.min(255, num)));
      });
      return { normalizedIp: cleanOctets.join('.'), ipVersion: 'IPv4' };
    }
    return { normalizedIp: ip, ipVersion: 'IPv4' };
  }

  // IPv6 cleanup: lowercase canonical
  const lowerIp = ip.toLowerCase();
  return { normalizedIp: lowerIp, ipVersion: 'IPv6' };
}

/**
 * Extracts and normalizes the client's actual public/incoming IP address from an Express request.
 * Takes into account proxy headers and socket details safely.
 * @param {import('express').Request} req
 * @returns {string} Normalized IP address
 */
export function extractClientIp(req) {
  if (!req) return '127.0.0.1';

  // Check headers in order of priority:
  // 1. x-forwarded-for (first hop)
  // 2. x-real-ip
  // 3. cf-connecting-ip (Cloudflare)
  // 4. req.ip (Express behind trust proxy)
  // 5. req.socket.remoteAddress
  let candidate = null;

  const xForwardedFor = req.headers?.['x-forwarded-for'];
  if (xForwardedFor && typeof xForwardedFor === 'string') {
    candidate = xForwardedFor.split(',')[0].trim();
  } else if (req.headers?.['x-real-ip']) {
    candidate = String(req.headers['x-real-ip']).trim();
  } else if (req.headers?.['cf-connecting-ip']) {
    candidate = String(req.headers['cf-connecting-ip']).trim();
  } else if (req.ip) {
    candidate = req.ip;
  } else if (req.socket?.remoteAddress) {
    candidate = req.socket.remoteAddress;
  }

  const { normalizedIp } = normalizeIp(candidate || '127.0.0.1');
  return normalizedIp;
}

/**
 * Masks an IP address for safe, privacy-preserving display in logs or UI.
 * e.g., 192.168.1.45 -> 192.168.***.***
 * @param {string} ip
 * @returns {string}
 */
export function maskIpForPrivacy(ip) {
  if (!ip) return '***.***.***.***';
  const { normalizedIp, ipVersion } = normalizeIp(ip);

  if (ipVersion === 'IPv4') {
    const parts = normalizedIp.split('.');
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.***.***`;
    }
  } else {
    const parts = normalizedIp.split(':');
    if (parts.length >= 2) {
      return `${parts[0]}:${parts[1]}:****:****`;
    }
  }
  return '***.***.***.***';
}
