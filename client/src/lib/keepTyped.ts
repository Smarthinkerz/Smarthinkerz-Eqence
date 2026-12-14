// A save can take a moment while the editor stays open. When it returns, the saved record must
// not undo what was typed meanwhile: a field that changed since the request was sent keeps the
// new text (and is still unsaved); every other field takes the saved value from the server.

export function keepTypedDuringSave<T extends object>(current: T, sent: Partial<T>, saved: T): { value: T; pending: boolean } {
  const value = { ...saved };
  let pending = false;
  for (const k of Object.keys(sent) as (keyof T)[]) {
    if (current[k] !== sent[k]) { value[k] = current[k]; pending = true; }
  }
  return { value, pending };
}

// A long AI result (the Arabic translation can take minutes) fills only the fields that are
// still as they were when the request started; a field typed into meanwhile keeps its text.
export function fillUntouched<T extends object>(current: T, before: Partial<T>, result: Partial<T>): { value: T; kept: boolean } {
  const value = { ...current };
  let kept = false;
  for (const k of Object.keys(result) as (keyof T)[]) {
    if (current[k] === before[k]) value[k] = result[k] as T[keyof T];
    else kept = true;
  }
  return { value, kept };
}

// After a form is sent and accepted, its text fields are emptied for the next entry. A field typed
// into while the request ran already holds the next entry, so it keeps its text (not sent yet).
export function clearSent<T extends object>(current: T, sent: T, keys: (keyof T)[]): { value: T; kept: boolean } {
  const value = { ...current };
  let kept = false;
  for (const k of keys) {
    if (current[k] === sent[k]) value[k] = '' as T[keyof T];
    else kept = true;
  }
  return { value, kept };
}
