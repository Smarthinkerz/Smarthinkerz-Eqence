// Helpers for the auto-DM sequence builder (pages/app/Sequences.tsx).

/** 90 becomes "1 h 30 min later"; shown next to each step's delay. */
export function delayLabel(minutes: number): string {
  if (!minutes || minutes < 0) return 'immediately';
  const d = Math.floor(minutes / 1440), h = Math.floor((minutes % 1440) / 60), m = minutes % 60;
  return [d && `${d} d`, h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ') + ' later';
}

interface SequenceDraft { id?: string; name: string; triggerIntent: number; triggerKeywords: string; steps: { delayMinutes: number; body: string }[]; isActive: boolean }

/**
 * What the editor does when a save returns. `sent` is the draft that was saved, `current` the
 * draft on screen now (null when the form was closed meanwhile). If nothing changed during the
 * save the form closes. Otherwise it stays open with the newer text, now pointing at the saved
 * sequence, so the next Save updates it instead of creating a second copy.
 */
export function afterSequenceSave<T extends SequenceDraft>(current: T | null, sent: T, savedId: string | undefined): { close: boolean; draft: T | null } {
  if (!current) return { close: false, draft: null };
  const strip = (d: T) => JSON.stringify({ ...d, id: undefined });
  if (strip(current) === strip(sent)) return { close: true, draft: null };
  return { close: false, draft: { ...current, id: current.id ?? savedId } };
}
