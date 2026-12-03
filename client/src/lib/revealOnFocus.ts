import type { FocusEvent } from 'react';

// For tables that scroll sideways on phones. When a control inside gets keyboard focus
// and is only partly visible, the browser counts it as in view and does not scroll, so
// the user sees a sliver of what they are changing. This scrolls it fully into view.
export function revealOnFocus(e: FocusEvent<HTMLElement>): void {
  const el = e.target as HTMLElement;
  if (el === e.currentTarget || typeof el.scrollIntoView !== 'function') return;
  el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
