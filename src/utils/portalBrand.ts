/** Schema / API default when tenant has no custom color. */
export const DEFAULT_PORTAL_PRIMARY = '#F97316';

/**
 * Accept only safe CSS color tokens for --portal-primary.
 * Allows #RGB / #RRGGBB / #RRGGBBAA; rejects anything else (injection / invalid).
 */
export function sanitizePortalPrimaryColor(raw: string | null | undefined): string {
  const value = String(raw || '').trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value)) {
    return value.toUpperCase();
  }
  return DEFAULT_PORTAL_PRIMARY;
}
