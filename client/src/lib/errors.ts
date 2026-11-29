import { ApiError } from './api';

/** The message to show for a failed request, or the fallback when the error has none. */
export function errorText(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

/** True only when the API answered 404, so a network or server failure is never shown as "not found". */
export function isNotFound(err: unknown): boolean {
  return err instanceof ApiError && err.status === 404;
}
