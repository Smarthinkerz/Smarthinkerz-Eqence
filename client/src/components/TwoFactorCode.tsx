// Second sign-in step for accounts with two-factor on: the authenticator code, or a backup code.
import { useState } from 'react';
import { api } from '../lib/api';
import { LiveText } from './LiveNote';
import { codeErrorText } from '../lib/authErrors';

const input = 'w-full px-4 py-2.5 rounded-lg border border-gray-200 text-gray-900 focus:border-[#C41E3A] focus:ring-2 focus:ring-[#C41E3A]/20 outline-none';

// onBack, when given, adds a Back to sign in button (the sign in page has its own below the form).
export default function TwoFactorCode({ onVerified, onBack }: { onVerified: () => void; onBack?: () => void }) {
  const [code, setCode] = useState('');
  const [backup, setBackup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return; // aria-disabled, not disabled: a disabled button drops keyboard focus
    setBusy(true); setError('');
    try {
      await api(backup ? '/api/auth/two-factor/verify-backup-code' : '/api/auth/two-factor/verify-totp', { method: 'POST', body: { code: code.trim().replace(/\s/g, '') } });
      onVerified();
    } catch (err) {
      setError(codeErrorText(err, backup));
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <LiveText text={error} className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" />
      <label htmlFor="tfa-step-code" className="block text-sm font-medium text-gray-700">
        {backup ? 'Backup code' : 'The six digit code from your authenticator app'}
      </label>
      <input id="tfa-step-code" autoFocus required inputMode={backup ? 'text' : 'numeric'} autoComplete="one-time-code"
        className={`${input} ${backup ? '' : 'tracking-widest text-center'}`} maxLength={backup ? 40 : 7} value={code} onChange={(e) => setCode(e.target.value)} />
      <button type="submit" aria-disabled={busy} className="w-full btn-primary aria-disabled:opacity-60">{busy ? 'Checking…' : 'Verify'}</button>
      <button type="button" className="text-sm text-[#C41E3A] hover:underline" onClick={() => { setBackup(!backup); setCode(''); setError(''); }}>
        {backup ? 'Use the authenticator code instead' : 'Lost your phone? Use a backup code'}
      </button>
      {onBack && <button type="button" className="block text-sm text-[#C41E3A] hover:underline" onClick={onBack}>Back to sign in</button>}
    </form>
  );
}
