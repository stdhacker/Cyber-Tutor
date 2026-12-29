import { ExternalLink, Github, KeyRound, Lock, Send, X } from 'lucide-react';
import { GITHUB_UNLOCK_URL } from '../../utils/accessPolicy';
import { StdHackerLogo } from '../layout/StdHackerLogo';

interface UnlockPreviewModalProps {
  itemTitle: string | null;
  reason?: string;
  onClose: () => void;
  onSwitchToFullPasscode: () => void;
}

function openExternalSafe(url: string) {
  const api = (window as unknown as {
    stdhackerAPI?: { openExternal?: (u: string) => Promise<{ ok: boolean }> };
  }).stdhackerAPI;
  if (api?.openExternal) {
    void api.openExternal(url);
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

export function UnlockPreviewModal({
  itemTitle,
  reason,
  onClose,
  onSwitchToFullPasscode,
}: UnlockPreviewModalProps) {
  if (!itemTitle) return null;

  return (
    <div
      data-testid="unlock-preview-modal"
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-xl border border-zinc-800 bg-[#09090b] text-zinc-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-400">
            <Lock className="h-3.5 w-3.5" />
            Preview Limit • Unlock Full Version
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Unlock Dialog"
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <StdHackerLogo className="h-11 w-11 shrink-0" />
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold text-white">{itemTitle}</h3>
              <p className="text-xs text-zinc-400">
                {reason ||
                  'Demo code (6147) includes Volume 1 (first 3 chapters) + 1 Lab per book across all 7 subjects.'}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-xs text-zinc-300 leading-relaxed">
            Visit the GitHub repository to unlock all <strong className="text-white">321 Chapters</strong>, every volume (Vol 2–4, Part I–V), and all <strong className="text-white">26 Interactive Labs</strong>:
          </div>

          <div className="space-y-2">
            <button
              type="button"
              data-testid="unlock-github-btn"
              onClick={() => openExternalSafe(GITHUB_UNLOCK_URL)}
              className="btn-primary-mono flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition"
            >
              <Github className="h-4 w-4" />
              Open GitHub (stdhacker/Cyber-Tutor)
              <ExternalLink className="h-3.5 w-3.5" />
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => openExternalSafe('https://t.me/stdhackerbot')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-[11px] font-medium text-zinc-200 hover:border-zinc-600 hover:text-white"
              >
                <Send className="h-3.5 w-3.5" />
                Telegram (@stdhackerbot)
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToFullPasscode();
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-[11px] font-medium text-zinc-200 hover:border-zinc-600 hover:text-white"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Enter Full Passcode
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
