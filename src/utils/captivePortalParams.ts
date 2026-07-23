/**
 * Captive-portal query params from MikroTik external login redirects.
 *
 * Typical URL:
 *   https://{slug}.cortexautobill.com/?mac=$(mac)&ip=$(ip)
 *     &link-login-only=$(link-login-only)&link-orig=$(link-orig)
 *
 * Keys are matched case-insensitively. `link-login-only` stays browser-local —
 * never send it to the API.
 */

const MAC_COLON_RE = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/;

export interface CaptivePortalParams {
  /** Normalized uppercase AA:BB:CC:DD:EE:FF, or null if missing/invalid. */
  mac: string | null;
  /** Client IP from captive portal, if present. */
  ip: string | null;
  /** MikroTik login endpoint — browser-only; used for auto-submit after pay. */
  linkLoginOnly: string | null;
  /** Original destination URL before captive intercept. */
  linkOrig: string | null;
  /** True only when both a valid MAC and a usable login URL are present. */
  canPurchase: boolean;
}

/**
 * Normalize to uppercase AA:BB:CC:DD:EE:FF, or null.
 * Accepts colon, hyphen, dotted, or bare 12-hex forms (mirrors backend).
 */
export function normalizeMacAddress(mac: string | null | undefined): string | null {
  if (!mac) return null;
  const cleaned = String(mac)
    .trim()
    .replace(/-/g, ':')
    .replace(/\./g, ':')
    .toUpperCase();

  if (/^[0-9A-F]{12}$/.test(cleaned)) {
    const pairs = cleaned.match(/.{2}/g);
    return pairs ? pairs.join(':') : null;
  }

  if (!MAC_COLON_RE.test(cleaned)) return null;
  return cleaned;
}

function getQueryParamInsensitive(
  params: URLSearchParams,
  name: string
): string | null {
  const target = name.toLowerCase();
  for (const [key, value] of params.entries()) {
    if (key.toLowerCase() === target) {
      const trimmed = value.trim();
      return trimmed || null;
    }
  }
  return null;
}

/** Reject javascript:/data: and other non-http(s) schemes. */
export function isPlausibleLoginUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  try {
    const url = new URL(raw);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Parse captive params from a location search string (e.g. `window.location.search`).
 */
export function parseCaptivePortalParams(
  search: string = typeof window !== 'undefined' ? window.location.search : ''
): CaptivePortalParams {
  const params = new URLSearchParams(
    search.startsWith('?') ? search.slice(1) : search
  );

  const mac = normalizeMacAddress(getQueryParamInsensitive(params, 'mac'));
  const ip = getQueryParamInsensitive(params, 'ip');
  const linkLoginRaw = getQueryParamInsensitive(params, 'link-login-only');
  const linkLoginOnly = isPlausibleLoginUrl(linkLoginRaw) ? linkLoginRaw : null;
  const linkOrig = getQueryParamInsensitive(params, 'link-orig');

  return {
    mac,
    ip,
    linkLoginOnly,
    linkOrig,
    canPurchase: Boolean(mac && linkLoginOnly),
  };
}
