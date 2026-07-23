/**
 * Kenyan MSISDN helpers — aligned with admin validators (2547 / 2541)
 * and cortex-backend mpesaIntegration.formatPhoneNumber.
 *
 * Accepts (spaces/dashes/parens stripped):
 *   07… / 7… / 2547… / +2547…  → 2547XXXXXXXX
 *   01… / 1… / 2541… / +2541…  → 2541XXXXXXXX
 */

const KE_MSISDN_RE = /^254[17]\d{8}$/;

/** Normalize to 2547XXXXXXXX or 2541XXXXXXXX, or null if invalid. */
export function formatKenyanMsisdn(phone: string | null | undefined): string | null {
  if (!phone) return null;
  let digits = String(phone).replace(/[\s\-()]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);

  if (digits.startsWith('0') && digits.length === 10) {
    // 07XXXXXXXX → 2547… ; 01XXXXXXXX → 2541…
    digits = `254${digits.slice(1)}`;
  } else if (digits.length === 9 && (digits.startsWith('7') || digits.startsWith('1'))) {
    // 7XXXXXXXX / 1XXXXXXXX
    digits = `254${digits}`;
  }

  if (!KE_MSISDN_RE.test(digits)) {
    return null;
  }
  return digits;
}

export function isValidKenyanMsisdn(phone: string | null | undefined): boolean {
  return formatKenyanMsisdn(phone) !== null;
}

/** Display as 0XXXXXXXXX (local) when we have a normalized 254… MSISDN. */
export function displayKenyanMsisdn(phone: string | null | undefined): string {
  const normalized = formatKenyanMsisdn(phone);
  if (!normalized) return String(phone || '').trim();
  return `0${normalized.slice(3)}`;
}
