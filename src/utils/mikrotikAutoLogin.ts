import { isPlausibleLoginUrl, normalizeMacAddress } from './captivePortalParams';

export interface MikrotikAutoLoginInput {
  /** Captive `link-login-only` only — never from the API. */
  linkLoginOnly: string;
  /** Device MAC (username for login-by=mac). */
  mac: string;
  /** Captive `link-orig`, or a sensible fallback. */
  dst?: string | null;
}

/**
 * Build and submit a hidden POST to the MikroTik hotspot login servlet.
 * Hotspot server profile must allow login-by=mac (password empty).
 *
 * Returns false if inputs are invalid (caller should show Tap-to-connect / error).
 * On success the browser navigates away — return true is best-effort only.
 */
export function autoLoginToMikrotik(input: MikrotikAutoLoginInput): boolean {
  const linkLoginOnly = String(input.linkLoginOnly || '').trim();
  const mac = normalizeMacAddress(input.mac);
  if (!mac || !isPlausibleLoginUrl(linkLoginOnly)) {
    return false;
  }

  const dst =
    (input.dst && String(input.dst).trim()) ||
    `${window.location.origin}/`;

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = linkLoginOnly;
  form.style.display = 'none';
  form.setAttribute('aria-hidden', 'true');

  const add = (name: string, value: string) => {
    const field = document.createElement('input');
    field.type = 'hidden';
    field.name = name;
    field.value = value;
    form.appendChild(field);
  };

  add('username', mac);
  add('password', '');
  add('dst', dst);

  document.body.appendChild(form);
  form.submit();
  return true;
}

/** True when HTTPS portal would POST to an http:// router login (often blocked on desktop). */
export function isHttpsToHttpLogin(linkLoginOnly: string | null | undefined): boolean {
  if (!linkLoginOnly || typeof window === 'undefined') return false;
  try {
    const login = new URL(linkLoginOnly);
    return window.location.protocol === 'https:' && login.protocol === 'http:';
  } catch {
    return false;
  }
}
