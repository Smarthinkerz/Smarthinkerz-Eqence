import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearch } from 'wouter';
import TwoFactorCode from '../../components/TwoFactorCode';
import { ApiError, auth } from '../../lib/api';
import { errorText } from '../../lib/errors';
import LiveNote from '../../components/LiveNote';

const inputClass = 'w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none';

export default function SignIn() {
  const [, navigate] = useLocation();
  const params = new URLSearchParams(useSearch());
  const next = params.get('next')?.startsWith('/app') ? params.get('next')! : '/app';
  const [mode, setMode] = useState<'in' | 'up' | 'forgot'>(params.get('mode') === 'up' ? 'up' : params.get('mode') === 'forgot' ? 'forgot' : 'in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [needCode, setNeedCode] = useState(false);

  // A message from one form (a wrong password, a sent link) does not belong to the next one.
  // The pressed link goes away with the old form, so focus moves to the new form's heading.
  const heading = useRef<HTMLHeadingElement>(null);
  // The code step also ends here, so Back to sign in from it shows the password form again.
  // A request still running for the old form is ignored when it returns (attempt changes).
  const switched = useRef(false);
  const attempt = useRef(0);
  function switchMode(m: 'in' | 'up' | 'forgot') {
    attempt.current++;
    setMode(m); setError(''); setNotice(''); setNeedCode(false); setBusy(false);
    switched.current = true;
    heading.current?.focus();
  }
  useEffect(() => {
    if (switched.current) heading.current?.focus();
  }, [mode]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setBusy(true); setError(''); setNotice('');
    const mine = ++attempt.current;
    try {
      if (mode === 'in') {
        const r = await auth.signIn(email, password);
        if (attempt.current !== mine) return;
        if (r?.twoFactorRedirect) { setNeedCode(true); return; }
        navigate(next);
      } else if (mode === 'up') {
        await auth.signUp(name, email, password);
        if (attempt.current !== mine) return;
        setNotice('Check your email and click the confirmation link to finish creating your account.');
      } else {
        await auth.requestReset(email);
        if (attempt.current !== mine) return;
        setNotice('If an account exists for that address, a reset link is on its way.');
      }
    } catch (err) {
      if (attempt.current !== mine) return;
      const status = err instanceof ApiError ? err.status : 0;
      setError(status === 403 ? 'Please confirm your email first. We sent you a link when you signed up.'
        : status === 401 ? 'Email or password is incorrect.'
        : errorText(err, 'Something went wrong.'));
    } finally {
      if (attempt.current === mine) setBusy(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-md">
        <Link href="/" className="text-[#C41E3A] font-bold text-2xl">Eqence</Link>
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold text-gray-900 mt-6 mb-6 outline-none rounded focus-visible:ring-2 focus-visible:ring-[#C41E3A]/40">
          {mode === 'in' ? 'Sign in' : mode === 'up' ? 'Create your account' : 'Reset your password'}
        </h1>
        <LiveNote note={error ? { ok: false, text: error } : notice ? { ok: true, text: notice } : null} className="mb-4 p-3 rounded-lg border text-sm"
          okClass="bg-green-50 border-green-200 text-green-800" errClass="bg-red-50 border-red-200 text-red-700" />
        {needCode ? <TwoFactorCode onVerified={() => navigate(next)} /> : (
        <form onSubmit={submit} className="space-y-4">
          {mode === 'up' && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Your name</label>
              <input id="name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} autoComplete="name" />
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input id="email" type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          {mode !== 'forgot' && (
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input id="password" type="password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)}
                required minLength={mode === 'up' ? 10 : 1} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} />
              {mode === 'up' && <p className="text-xs text-gray-500 mt-1">At least 10 characters.</p>}
            </div>
          )}
          <button type="submit" aria-disabled={busy} className="w-full btn-primary aria-disabled:opacity-60">
            {busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : mode === 'up' ? 'Create account' : 'Send reset link'}
          </button>
        </form>)}
        <div className="mt-5 text-sm text-gray-600 space-y-2">
          {mode === 'in' && !needCode && <>
            <button className="text-[#C41E3A] hover:underline" onClick={() => switchMode('forgot')}>Forgot your password?</button>
            <p>New to Eqence? <button className="text-[#C41E3A] hover:underline" onClick={() => switchMode('up')}>Create an account</button></p>
          </>}
          {(mode !== 'in' || needCode) && <button className="text-[#C41E3A] hover:underline" onClick={() => switchMode('in')}>Back to sign in</button>}
        </div>
      </div>
    </main>
  );
}
