// List pages reload when a filter or search changes. Responses can arrive out of order (a
// slow request for the old filter after a fast one for the new filter), and the page must
// then keep the newest result instead of showing rows that do not match what is selected.
// Usage: const t = latest.start(); ...await...; if (!latest.isLatest(t)) return;

export interface LatestRequest { start(): number; isLatest(ticket: number): boolean }

export function latestRequest(): LatestRequest {
  let last = 0;
  return { start: () => ++last, isLatest: (ticket) => ticket === last };
}
