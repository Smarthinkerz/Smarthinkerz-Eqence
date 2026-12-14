import { useEffect, useRef, useState } from 'react';
import { Link, useSearch } from 'wouter';
import { auth } from '../../lib/api';
import { resetErrorText } from '../../lib/authErrors';
import { LiveText } from '../../components/LiveNote';

export default function ResetPassword() {
  const token = new URLSearchParams(useSearch()).get('token') ?? '';
  const [password, setPassword] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [linkExpired, setLinkExpired] = useState(false);
  const signInLink = useRef<HTMLAnchorElement>(null);

  // The form (and the focused Save button) goes away on success; move focus to the next step
  // so keyboard users do not land back at the top of the page.
  useEffect(() => {
    if (state === 'done') signInLink.current?.focus();
  }, [state]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === 'busy') return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setState('busy');
    try {
      await auth.resetPassword(token, password);
      setState('done');
    } catch (err) {
      // A network failure is not an expired link: only the API's token answer says so.
      const r = resetErrorText(err);
      setError(r.text); setLinkExpired(r.linkExpired);
      setState('error');
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-md">
        <Link href="/" className="text-[#C41E3A] font-bold text-2xl">Eqence</Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-6 mb-6">Choose a new password</h1>
        <div role="status" className={state === 'done' ? 'text-gray-700' : 'sr-only'}>
          {state === 'done' && <>Your password is changed. <Link ref={signInLink} href="/app/sign-in" className="text-[#C41E3A] hover:underline">Sign in</Link></>}
        </div>
        {!token ? <p className="text-gray-600">This link is missing its token. Request a new reset email from the <Link href="/app/sign-in?mode=forgot" className="text-[#C41E3A] hover:underline">sign in page</Link>.</p>
          : state === 'done' ? null
          : (
            <form onSubmit={submit} className="space-y-4">
              <LiveText text={state === 'error' && error} className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" />
              {state === 'error' && linkExpired && (
                <p className="text-sm"><Link href="/app/sign-in?mode=forgot" className="text-[#C41E3A] hover:underline">Request a new reset link</Link></p>
              )}
              <div>
                <label htmlFor="new-password" className="block text-sm font-medium text-gray-700 mb-1">New password</label>
                <input id="new-password" type="password" minLength={10} required autoComplete="new-password" aria-describedby="new-password-hint"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none" />
                <p id="new-password-hint" className="text-xs text-gray-500 mt-1">At least 10 characters.</p>
              </div>
              <button className="w-full btn-primary aria-disabled:opacity-60" aria-disabled={state === 'busy'}>{state === 'busy' ? 'Saving…' : 'Save password'}</button>
            </form>
          )}
      </div>
    </main>
  );
}
