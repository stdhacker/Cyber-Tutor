import {
  ArrowRight,
  Download,
  Trash2,
  Upload,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { StudioState, UserProfile } from '../../types/studio';
import { StdHackerLogo } from '../layout/StdHackerLogo';

interface ProfileGateModalProps {
  isOpen: boolean;
  canClose: boolean;
  profiles: UserProfile[];
  activeUserId: string | null;
  totalChapters: number;
  legacyState: StudioState | null;
  onLoginOrCreateByName: (name: string, importLegacy: boolean) => void;
  onSelectProfile: (userId: string) => void;
  onDeleteProfile: (userId: string) => void;
  onExportProfile: (user: UserProfile) => void;
  onImportProfileJson: (jsonText: string) => void;
  onClose?: () => void;
}

export function ProfileGateModal({
  isOpen,
  canClose,
  profiles,
  activeUserId,
  totalChapters,
  legacyState,
  onLoginOrCreateByName,
  onSelectProfile,
  onDeleteProfile,
  onExportProfile,
  onImportProfileJson,
  onClose,
}: ProfileGateModalProps) {
  const [nameInput, setNameInput] = useState('');
  const [importLegacy, setImportLegacy] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const trimmed = nameInput.trim().replace(/\s+/g, ' ');
  const matchingExisting = profiles.find(
    (p) => p.name.toLowerCase() === trimmed.toLowerCase()
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    onLoginOrCreateByName(trimmed, Boolean(legacyState && profiles.length === 0 && importLegacy));
    setNameInput('');
  };

  return (
    <div className="auth-constant-surface fixed inset-0 z-[70] flex items-center justify-center bg-[#04070e]/90 p-4 backdrop-blur-md">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-800 bg-[#080d17] shadow-2xl">
        {/* Top Banner */}
        <div className="relative border-b border-slate-800 bg-gradient-to-br from-[#0c162b] via-[#091120] to-[#081519] px-6 py-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <StdHackerLogo className="h-11 w-11 shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold tracking-tight text-white">
                    StdHacker
                  </span>
                  <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                    v2.1
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Offline Study Studio
                </p>
              </div>
            </div>

            {canClose && onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Profile Switcher"
                className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
          {/* Name-only Login / Create Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <UserPlus className="h-3.5 w-3.5 text-cyan-400" />
                Apna Naam Daalein
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  autoFocus
                  maxLength={48}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter your name (e.g. Nitesh)"
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  disabled={!trimmed}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-40"
                >
                  {matchingExisting ? 'Open Account' : 'Continue'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </label>

            {matchingExisting && (
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
                Existing profile <strong>{matchingExisting.name}</strong> mila — enter karte hi aapka purana saved data khul jayega!
              </div>
            )}

            {legacyState && profiles.length === 0 && (
              <label className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                <input
                  type="checkbox"
                  checked={importLegacy}
                  onChange={(e) => setImportLegacy(e.target.checked)}
                />
                Import existing progress on this PC (
                {legacyState.completedChapters.length} completed,{' '}
                {Object.values(legacyState.notes).filter((n) => n.trim()).length} notes)
              </label>
            )}
          </form>

          {/* Saved Local Profiles */}
          {profiles.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Saved Accounts on This PC ({profiles.length})
              </div>
              <div className="space-y-2">
                {profiles.map((p) => {
                  const done = p.state.completedChapters.length;
                  const notesCnt = Object.values(p.state.notes).filter((v) => v.trim()).length;
                  const quizCnt = Object.keys(p.state.quizScores).length;
                  const pct = totalChapters > 0 ? Math.round((done / totalChapters) * 100) : 0;
                  const isCurrent = p.id === activeUserId;

                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition ${
                        isCurrent
                          ? 'border-cyan-500/55 bg-cyan-500/10'
                          : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProfile(p.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/35 bg-slate-950 text-sm font-bold text-cyan-300">
                          {p.name.charAt(0).toUpperCase() || <User className="h-4 w-4" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-bold text-white">{p.name}</span>
                            {isCurrent && (
                              <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                                Active
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {done}/{totalChapters} ch ({pct}%) • {quizCnt} quizzes • {notesCnt} notes
                          </div>
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onExportProfile(p)}
                          title="Export Profile Backup (.json)"
                          className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-400 hover:border-cyan-500/40 hover:text-cyan-300"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Remove local profile "${p.name}" from this PC?`)) {
                              onDeleteProfile(p.id);
                            }
                          }}
                          title="Remove Profile"
                          className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer: Import Profile */}
          <div className="flex items-center justify-end border-t border-slate-800 pt-4 text-[11px] text-slate-400">
            <div>
              <input
                ref={fileRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === 'string') {
                      onImportProfileJson(reader.result);
                    }
                  };
                  reader.readAsText(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300"
              >
                <Upload className="h-3.5 w-3.5" />
                Import Profile (.json)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
