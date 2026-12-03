// Keyboard focus helpers for controls that disappear when pressed (Approve, Discard,
// Cancel, Remove). Without them focus falls back to the page body and a keyboard or
// screen reader user starts over from the top of the page.

/** True when nothing useful has focus (the element that had it was removed). */
export function focusLost(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.activeElement;
  return !el || el === document.body || !el.isConnected;
}

/** Focus the first element that is still on the page, else the app's main region. */
export function focusFirst(...els: Array<HTMLElement | null | undefined>): void {
  if (typeof document === 'undefined') return;
  const target = els.find((el) => el && el.isConnected) ?? document.getElementById('main');
  target?.focus();
}
