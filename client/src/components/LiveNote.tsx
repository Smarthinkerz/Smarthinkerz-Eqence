// A save or error message that screen readers announce. Screen readers only announce changes
// inside a live region that was already on the page, so both regions stay mounted (visually
// hidden while empty) and only their text changes. Success goes to the polite status region,
// errors to the alert region.
export type Note = { ok: boolean; text: string } | null;

type Props = {
  note: Note;
  /** Render as an inline span (next to a button) instead of a block. */
  inline?: boolean;
  /** Classes for the shown message, both kinds. */
  className?: string;
  okClass?: string;
  errClass?: string;
};

export default function LiveNote({ note, inline, className = '', okClass, errClass }: Props) {
  const Tag = inline ? 'span' : 'div';
  const ok = okClass ?? (inline ? 'text-green-700' : 'bg-green-50 text-green-800');
  const err = errClass ?? (inline ? 'text-red-700' : 'bg-red-50 text-red-700');
  const showOk = !!note && note.ok;
  const showErr = !!note && !note.ok;
  return (
    <>
      <Tag role="status" className={showOk ? `${className} ${ok}`.trim() : 'sr-only'}>{showOk ? note.text : ''}</Tag>
      <Tag role="alert" className={showErr ? `${className} ${err}`.trim() : 'sr-only'}>{showErr ? note.text : ''}</Tag>
    </>
  );
}

type TextProps = {
  /** The message, or empty/null/false while there is none. */
  text: string | null | undefined | false;
  /** "alert" for errors (default), "status" for progress and success. */
  kind?: 'alert' | 'status';
  className?: string;
  inline?: boolean;
};

/** One live region that stays mounted (visually hidden while empty) and only changes its text. */
export function LiveText({ text, kind = 'alert', className = '', inline }: TextProps) {
  const Tag = inline ? 'span' : 'div';
  return <Tag role={kind} className={text ? className : 'sr-only'}>{text || ''}</Tag>;
}
