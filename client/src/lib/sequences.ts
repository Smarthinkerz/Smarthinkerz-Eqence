// Helpers for the auto-DM sequence builder (pages/app/Sequences.tsx).

/** 90 becomes "1 h 30 min later"; shown next to each step's delay. */
export function delayLabel(minutes: number): string {
  if (!minutes || minutes < 0) return 'immediately';
  const d = Math.floor(minutes / 1440), h = Math.floor((minutes % 1440) / 60), m = minutes % 60;
  return [d && `${d} d`, h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ') + ' later';
}
