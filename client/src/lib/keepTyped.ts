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
