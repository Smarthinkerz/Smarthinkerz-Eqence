// Shown in place of a list or page whose first load failed, with a way to try again
// (left out when trying again cannot help, such as a page that does not exist).
export default function LoadError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
      {message}{onRetry && <> <button type="button" onClick={onRetry} className="underline font-medium">Try again</button></>}
    </div>
  );
}
