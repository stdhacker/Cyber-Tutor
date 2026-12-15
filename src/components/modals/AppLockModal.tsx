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
    <div className="auth-constant-surface fixed inset-0 z-[90] flex items-center justify-center bg-[#06080d]/95 p-4 backdrop-blur-md">
      <div className="w-full max-w-sm rounded-xl border border-white/10 bg-[#0d111a] p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <StdHackerLogo className="h-12 w-12" />
          <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
            <Lock className="h-3 w-3 text-cyan-400" />
            Protected Workspace
          </div>
          <h1 className="mt-2.5 text-lg font-semibold tracking-tight text-white">
            StdHacker Studio
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Enter access passcode to open your study workspace.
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
              placeholder="Enter passcode"
              className="w-full rounded-lg border border-white/15 bg-[#070a10] px-3.5 py-2.5 pr-10 text-center font-mono text-base tracking-[0.28em] text-white placeholder:tracking-normal placeholder:text-xs placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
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
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-45"
          >
            {checking ? 'Verifying...' : 'Unlock Studio'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        <div className="mt-5 border-t border-white/10 pt-3 text-center text-[11px] text-slate-500">
          Designed &amp; Developed by <span className="text-slate-300 font-medium">Nitesh</span>
        </div>
      </div>
    </div>
  );
}
