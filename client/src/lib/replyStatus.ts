// Wording for a reply the worker marked "failed" (see apps/worker/src/handlers.ts).

// The worker's PUBLISH_UNCONFIRMED error starts with this: the store may already have
// the reply, so editing and approving again could post it twice.
export const UNCONFIRMED_PREFIX = 'Eqence could not confirm whether the store received this reply';

export function failedReplyNotice(error: string | null | undefined): string {
  if (error?.startsWith(UNCONFIRMED_PREFIX)) {
    return 'We could not confirm that this reply was posted. Check the review in Judge.me first: if the reply is already there, discard this one. Approving again would post it a second time.';
  }
  const reason = error?.trim().replace(/[.\s]+$/, '');
  return reason ? `Posting failed: ${reason}. Edit and try again.` : 'Posting failed. Edit and try again.';
}
