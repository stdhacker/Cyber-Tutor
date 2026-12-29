import { ArrowRight, Eye, EyeOff, Lock } from 'lucide-react';
import { useState } from 'react';
import type { AccessPolicy, AccessTierId } from '../../types/studio';
import { ACCESS_POLICIES, resolveAccessPolicyByDigest } from '../../utils/accessPolicy';
import { StdHackerLogo } from '../layout/StdHackerLogo';

async function verifyLockPasscode(pin: string): Promise<AccessPolicy | null> {
  const clean = pin.trim();
  if (!clean) return null;

  const api = (window as unknown as {
    stdhackerAPI?: {
      verifyAppPin?: (pin: string) => Promise<{ ok: boolean; tierId?: AccessTierId | null }>;
    };
  }).stdhackerAPI;

  if (api?.verifyAppPin) {
    const res = await api.verifyAppPin(clean);
    if (res?.ok && res.tierId && ACCESS_POLICIES[res.tierId]) {
      return ACCESS_POLICIES[res.tierId];
    }
    return null;
  }

  // Fallback for Vite browser preview (WebCrypto SHA-256)
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(`stdhacker-lock:${clean}`);
    const buf = await window.crypto.subtle.digest('SHA-256', encoded);
    const hex = Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return resolveAccessPolicyByDigest(hex);
  }

  return null;
}

interface AppLockModalProps {
  isOpen: boolean;
  onUnlock: (policy: AccessPolicy) => void;
}

export function AppLockModal({ isOpen, onUnlock }: AppLockModalProps) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim() || checking) return;
    setChecking(true);
    setError(null);
    const policy = await verifyLockPasscode(pin);
    setChecking(false);
    if (policy) {
      setPin('');
      onUnlock(policy);
    } else {
      setError('Incorrect access passcode. Please try again.');
    }
  };

  return (
    <div className="auth-constant-surface fixed inset-0 z-[90] flex items-center justify-center bg-[#09090b] p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="w-full max-w-sm rounded-xl border border-zinc-800 bg-[#111114] p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <StdHackerLogo className="h-11 w-11" />
          <div className="mt-3 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            <Lock className="h-3 w-3 text-zinc-400" />
            Workspace Gate
          </div>
          <h1 className="mt-1.5 text-lg font-bold tracking-tight text-white">
            StdHacker Studio
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Enter access passcode to unlock your study library.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-3">
          <div className="relative">
            <input
              type={showPin ? 'text' : 'password'}
              inputMode="numeric"
              autoFocus
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Passcode"
              className="w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3.5 py-2.5 pr-10 text-center font-mono text-base tracking-[0.28em] text-white placeholder:tracking-normal placeholder:text-xs placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPin((v) => !v)}
              aria-label={showPin ? 'Hide passcode' : 'Show passcode'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error && (
            <p className="text-center text-xs text-rose-400" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!pin.trim() || checking}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-black transition hover:bg-zinc-200 disabled:opacity-45"
          >
            {checking ? 'Verifying...' : 'Unlock Studio'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        <div className="mt-5 border-t border-zinc-800 pt-3 text-center text-[11px] text-zinc-500">
          Designed &amp; Developed by <span className="font-medium text-zinc-300">Nitesh</span>
        </div>
      </div>
    </div>
  );
}
