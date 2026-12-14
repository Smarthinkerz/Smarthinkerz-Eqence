// Error texts for the sign in code step and the reset password page. The API (Better Auth)
// answers with short English codes; these turn them into what the person should do next, and
// keep a network failure from being shown as a wrong code or an expired link.
import { ApiError, UNREACHABLE_MESSAGE } from './api';

function unreachable(err: unknown): boolean {
  return !(err instanceof ApiError) || err.status === 0 || (err.status >= 502 && err.status <= 504);
}

export const CODE_STEP_EXPIRED = 'This sign in step has expired. Choose Back to sign in and enter your email and password again.';

/** Text for a failed two factor code check. `backup` is true when a backup code was entered. */
export function codeErrorText(err: unknown, backup: boolean): string {
  if (unreachable(err)) return UNREACHABLE_MESSAGE;
  const e = err as ApiError;
  if (/two factor cookie/i.test(e.message)) return CODE_STEP_EXPIRED;
  if (/too many attempts/i.test(e.message)) return 'Too many tries for this sign in. Choose Back to sign in and start again.';
  if (e.status === 429) return 'Too many tries in a short time. Please wait a minute and try again.';
  if (e.status >= 500) return 'Something went wrong while checking the code. Please try again.';
  return backup ? 'That backup code is not valid or was already used.' : 'That code did not match. Try the newest code from your app.';
}

export const RESET_LINK_EXPIRED = 'This reset link is invalid or has expired. Request a new one below.';

/** Text for a failed password reset, and whether the link itself is the problem. */
export function resetErrorText(err: unknown): { text: string; linkExpired: boolean } {
  if (unreachable(err)) return { text: UNREACHABLE_MESSAGE, linkExpired: false };
  const e = err as ApiError;
  if (/invalid token|expired/i.test(e.message)) return { text: RESET_LINK_EXPIRED, linkExpired: true };
  if (/password too short/i.test(e.message)) return { text: 'The password needs at least 10 characters.', linkExpired: false };
  if (e.status === 429) return { text: 'Too many tries in a short time. Please wait a minute and try again.', linkExpired: false };
  return { text: 'Something went wrong while saving the password. Please try again.', linkExpired: false };
}
