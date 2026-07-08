import * as Sentry from '@sentry/react';
import axios from 'axios';

const dsn = import.meta.env.VITE_SENTRY_DSN;

/** Expected client / auth statuses — do not treat as product bugs. */
const NOISY_HTTP_STATUSES = new Set([401, 403, 404, 422]);

export function shouldCaptureClientError(error: unknown): boolean {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    if (status != null && NOISY_HTTP_STATUSES.has(status)) {
      return false;
    }
  }
  return true;
}

export function captureClientException(
  error: unknown,
  context?: {
    tags?: Record<string, string>;
    extra?: Record<string, unknown>;
  },
): void {
  if (!shouldCaptureClientError(error)) return;
  Sentry.captureException(error, context);
}

export function initSentry(): void {
  if (!dsn) {
    if (import.meta.env.PROD) {
      console.warn('[Sentry] VITE_SENTRY_DSN is not set; error reporting disabled.');
    }
    return;
  }

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    enabled: import.meta.env.PROD,
    release: import.meta.env.VITE_SENTRY_RELEASE || undefined,
    integrations: [
      Sentry.browserTracingIntegration(),
      // Privacy-first replay: only on errors (see sample rates), mask UI text
      Sentry.replayIntegration({
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],
    tracesSampleRate: import.meta.env.PROD ? 0.1 : 0,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: import.meta.env.PROD ? 1.0 : 0,
    sendDefaultPii: false,
    beforeSend(event) {
      if (event.request?.headers) {
        delete event.request.headers['Authorization'];
        delete event.request.headers['authorization'];
        delete event.request.headers['Cookie'];
        delete event.request.headers['cookie'];
      }
      return event;
    },
  });
}

export { Sentry };
