import { ApiError } from './api';

// Server texts that say nothing useful to a person; the screen's own fallback reads better.
const GENERIC = [/^internal error$/i, /^not found$/i, /^request failed \(\d+\)$/i];

/** Capital first letter and a closing full stop, so lowercase API texts read as sentences. */
function asSentence(text: string): string {
  const t = text.trim();
  const s = t.charAt(0).toUpperCase() + t.slice(1);
  return /[.!?]$/.test(s) ? s : `${s}.`;
}

/**
 * The message to show for a failed request. Only messages the API wrote for people are shown;
 * a browser or code error (a TypeError, "Failed to fetch") and generic server texts give the fallback,
 * so raw technical text never reaches the screen.
 */
export function errorText(err: unknown, fallback: string): string {
  if (!(err instanceof ApiError) || !err.message.trim()) return fallback;
  if (GENERIC.some((re) => re.test(err.message.trim()))) return fallback;
  return asSentence(err.message);
}

/** True only when the API answered 404, so a network or server failure is never shown as "not found". */
export function isNotFound(err: unknown): boolean {
  return err instanceof ApiError && err.status === 404;
}

/**
 * Error text for the public site's widgets, which speak the visitor's language. The API writes
 * its messages in English, so they are shown only on the English site. Elsewhere a rate limit
 * (429) gets the widget's own "slow down" text and everything else its own failure text.
 */
export function localizedErrorText(err: unknown, language: string, copy: { fail: string; limit: string }): string {
  if (language === 'en') return errorText(err, copy.fail);
  return err instanceof ApiError && err.status === 429 ? copy.limit : copy.fail;
}
