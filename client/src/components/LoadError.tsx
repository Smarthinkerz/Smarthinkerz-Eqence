// Shown in place of a list or page whose first load failed, with a way to try again
// (left out when trying again cannot help, such as a page that does not exist).
// Try again removes this box (and the button with it), so focus first moves to the page's
// main region (retryLabel is for the translated public pages); otherwise keyboard focus falls to the page body.
import { focusFirst } from '../lib/focus';

export default function LoadError({ message, onRetry, retryLabel = 'Try again' }: { message: string; onRetry?: () => void; retryLabel?: string }) {
  return (
    <div role="alert" className="p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
      {message}{onRetry && <> <button type="button" onClick={() => { focusFirst(); onRetry(); }} className="underline font-medium">{retryLabel}</button></>}
    </div>
  );
}
