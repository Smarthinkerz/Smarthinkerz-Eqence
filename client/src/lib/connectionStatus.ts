// Wording for a connected store's status (connection_status in packages/db/src/schema.ts).
// The worker stores the raw failure in connections.error (apps/worker/src/handlers.ts),
// for example "Judge.me GET /reviews returned 401: {...}". That text is for support, not
// for the merchant, so the page shows a plain sentence instead.

// A 401 or 403 from Judge.me means the saved private API token no longer works.
const TOKEN_REFUSED = /returned 40[13]\b|missing Judge\.me credentials/;

export function connectionStatusText(status: string, error?: string | null): string {
  switch (status) {
    case 'active': return 'Active';
    case 'revoked': return 'Disconnected';
    case 'expired': return 'The token expired. Connect the store again above with a new private API token.';
    case 'error':
      return error && TOKEN_REFUSED.test(error)
        ? 'Judge.me no longer accepts the saved token. Connect the store again above with a new private API token.'
        : 'The last sync did not finish. Press Sync now to try again.';
    default: return status;
  }
}
