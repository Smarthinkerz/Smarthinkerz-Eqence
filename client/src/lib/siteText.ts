// Admin > Site content keeps one draft for every language (key|lang -> text), but Save only sends
// the language on screen. After a save, the draft must take the stored text for the fields that
// were sent and not touched since, and keep everything else the admin has typed and not saved yet:
// edits in the other languages, and anything typed while the save was running.

type Texts = Record<string, string>;

/**
 * @param current   the draft now (after the save request returned)
 * @param sent      the draft values of the fields that were saved, as they were when Save was pressed
 * @param prevSaved the stored text before the save
 * @param nextSaved the stored text after the save
 */
export function draftAfterSave(current: Texts, sent: Texts, prevSaved: Texts, nextSaved: Texts): Texts {
  const out: Texts = {};
  const ids = Object.keys(current).concat(Object.keys(nextSaved).filter((k) => !(k in current)));
  for (const id of ids) {
    const now = current[id] ?? '';
    const stored = nextSaved[id] ?? '';
    let keep: boolean;
    if (id in sent) keep = now !== sent[id];               // typed again while saving
    else keep = now !== (prevSaved[id] ?? '');             // an edit that was not part of this save
    const v = keep ? now : stored;
    if (v !== '' || id in nextSaved || id in current) out[id] = v;
  }
  return out;
}
