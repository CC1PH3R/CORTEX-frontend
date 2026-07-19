/**
 * Portal host helpers — keep in sync with cortex-backend `src/utils/corsOrigins.ts`.
 * Tenant existence is NOT checked here; the API owns that on ping.
 */

export const PORTAL_DOMAIN = 'cortexautobill.com';

/** Subdomains that must never be treated as ISP tenant portals. */
export const RESERVED_SUBDOMAINS = new Set([
  'app',
  'admin',
  'api',
  'www',
  'mail',
  'ftp',
  'imap',
  'pop',
  'smtp',
  'superadmin',
  'staging',
  'test',
  'dev',
  'localhost',
  'docs',
  'status',
  'cdn',
  'static',
  'assets',
  'portal',
  'hotspot',
]);

/**
 * Extract single-label tenant slug from a portal hostname, or null if not a portal host.
 * Accepts: {slug}.cortexautobill.com | {slug}.localhost (dev)
 */
export function extractPortalSubdomain(hostname: string): string | null {
  const host = hostname.toLowerCase().split(':')[0];

  if (host === 'localhost' || host === '127.0.0.1') {
    return null;
  }

  if (host.endsWith('.localhost')) {
    const sub = host.slice(0, -'.localhost'.length);
    if (!sub || sub.includes('.') || RESERVED_SUBDOMAINS.has(sub)) return null;
    return sub;
  }

  if (host === PORTAL_DOMAIN || host === `www.${PORTAL_DOMAIN}`) {
    return null;
  }

  if (!host.endsWith(`.${PORTAL_DOMAIN}`)) {
    return null;
  }

  const sub = host.slice(0, -(`.${PORTAL_DOMAIN}`.length));
  if (!sub || sub.includes('.') || RESERVED_SUBDOMAINS.has(sub)) {
    return null;
  }
  return sub;
}
