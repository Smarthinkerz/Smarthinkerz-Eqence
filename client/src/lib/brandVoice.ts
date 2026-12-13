// Brand voice form <-> API shapes, kept apart from the page so they can be tested.
export interface Voice { tone: string; bannedPhrases: string[]; signature: string | null; dialectNotes: string | null; version: number }
export interface VoiceForm { tone: string; banned: string; signature: string; dialect: string }

export const DEFAULT_TONE = 'warm, concise, professional';

/** The form for a saved voice, or the defaults when the store has none yet. */
export function voiceForm(v: Voice | null): VoiceForm {
  if (!v) return { tone: DEFAULT_TONE, banned: '', signature: '', dialect: '' };
  return { tone: v.tone, banned: v.bannedPhrases.join('\n'), signature: v.signature ?? '', dialect: v.dialectNotes ?? '' };
}

/** The PUT body: one banned phrase per line, blank lines and surrounding spaces dropped. */
export function voicePayload(f: VoiceForm) {
  return {
    tone: f.tone,
    bannedPhrases: f.banned.split('\n').map((s) => s.trim()).filter(Boolean),
    signature: f.signature,
    dialectNotes: f.dialect,
  };
}

/**
 * The note after a save. The fields stay editable while the save runs, so text typed in
 * the meantime is not in what was saved: say so instead of a plain "Saved.".
 */
export function voiceSavedNote(sent: VoiceForm, now: VoiceForm): string {
  const same = JSON.stringify(voicePayload(sent)) === JSON.stringify(voicePayload(now));
  return same ? 'Saved.' : 'Saved. Changes made during the save are not saved yet.';
}
