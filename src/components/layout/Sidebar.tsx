import {
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  FlaskConical,
  Layers,
  Lock,
  LogOut,
  User,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { TRACKS, WORKBENCHES } from '../../data/catalog';
import { getVolumesForTrack } from '../../data/bookRegistry';
import type { AccessPolicy, BookChapter, TrackId, WorkbenchId } from '../../types/studio';
import {
  isChapterUnlocked,
  isTrackAllowed,
  isVolumeAllowed,
  isWorkbenchAllowed,
} from '../../utils/accessPolicy';
import { StdHackerLogo } from './StdHackerLogo';

export type ActiveView =
  | { kind: 'overview' }
  | { kind: 'roadmap' }
  | { kind: 'chapter'; chapterId: string }
  | { kind: 'workbench'; workbenchId: WorkbenchId };

interface SidebarProps {
  selectedTrack: TrackId;
  selectedVolumeId: string;
  onSelectTrack: (track: TrackId) => void;
  onSelectVolume: (volumeId: string) => void;
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  chapters: BookChapter[];
  completedChapters: string[];
  bookmarkedChapters: string[];
  searchInputRef?: RefObject<HTMLInputElement | null>;
  activeUserName?: string;
  accessPolicy: AccessPolicy;
  onRequestUnlock?: (title: string, reason?: string) => void;
  onOpenAccountSwitcher?: () => void;
  onOpenAboutDeveloper?: () => void;
}

export function Sidebar({
  selectedTrack,
  selectedVolumeId,
  onSelectTrack,
  onSelectVolume,
  activeView,
  onNavigate,
  chapters,
  completedChapters,
  bookmarkedChapters,
  activeUserName,
  accessPolicy,
  onRequestUnlock,
  onOpenAccountSwitcher,
}: SidebarProps) {
  const [volumeMenuOpen, setVolumeMenuOpen] = useState(false);
  const volPickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setVolumeMenuOpen(false);
  }, [selectedTrack]);

  useEffect(() => {
    if (!volumeMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (volPickerRef.current && !volPickerRef.current.contains(e.target as Node)) {
        setVolumeMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVolumeMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [volumeMenuOpen]);

  // Show only actual curriculum books inside the compact 2x4 shelf (paired with Studio Home button)
  const bookTracks = useMemo(
    () => TRACKS.filter((t) => t.id !== 'roadmap' && isTrackAllowed(t.id, accessPolicy)),
    [accessPolicy]
  );

  const volumes = useMemo(
    () => getVolumesForTrack(selectedTrack),
    [selectedTrack]
  );

  const activeVolId = useMemo(() => {
    const match = volumes.find(
      (v) => v.volumeId === selectedVolumeId && isVolumeAllowed(selectedTrack, v.volumeId, accessPolicy)
    );
    if (match) return match.volumeId;
    return (
      volumes.find((v) => isVolumeAllowed(selectedTrack, v.volumeId, accessPolicy))?.volumeId ??
      volumes[0]?.volumeId ??
      ''
    );
  }, [volumes, selectedVolumeId, selectedTrack, accessPolicy]);

  const visibleChapters = useMemo(() => {
    return chapters.filter((c) => c.trackId === selectedTrack && c.volumeId === activeVolId);
  }, [chapters, selectedTrack, activeVolId]);

  const trackWorkbenches = useMemo(() => {
    return WORKBENCHES.filter(
      (w) =>
        isTrackAllowed(w.trackId, accessPolicy) &&
        w.trackId === selectedTrack &&
        (!activeVolId || !w.volumeIds?.length || w.volumeIds.includes(activeVolId))
    );
  }, [accessPolicy, selectedTrack, activeVolId]);

  const unlockedChaptersCount = useMemo(
    () => chapters.filter((c) => isChapterUnlocked(c, accessPolicy, chapters)).length,
    [chapters, accessPolicy]
  );
  const totalDone = useMemo(
    () => chapters.filter((c) => completedChapters.includes(c.id)).length,
    [chapters, completedChapters]
  );

  return (
    <aside className="flex h-full w-72 sm:w-80 shrink-0 flex-col border-r border-[#272d36] bg-[#090d13]">
      {/* Compact Concept A Brand & Account Header */}
      <div className="border-b border-[#272d36] px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <StdHackerLogo className="h-8 w-8 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-bold tracking-tight text-white">StdHacker</span>
                <span className="rounded border border-[#272d36] bg-[#161b22] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-300">
                  v3.0
                </span>
              </div>
              <div className="truncate text-[10px] text-zinc-400">
                By <span className="font-mono text-zinc-300">@n1tesh_0x</span>
              </div>
            </div>
          </div>

          {activeUserName && onOpenAccountSwitcher && (
            <button
              type="button"
              onClick={onOpenAccountSwitcher}
              title={`Profile: ${activeUserName} (Click to switch profile)`}
              className="inline-flex max-w-[116px] shrink-0 items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900/90 px-2 py-1 text-[10px] font-semibold text-zinc-200 transition hover:border-zinc-600 hover:text-white"
            >
              <User className="h-3 w-3 shrink-0 text-zinc-400" />
              <span className="truncate">{activeUserName}</span>
              <LogOut className="h-2.5 w-2.5 shrink-0 text-zinc-500" />
            </button>
          )}
        </div>
      </div>

      {/* Studio Home pinned at the very top */}
      <div className="border-b border-[#272d36] px-3 py-2">
        <button
          type="button"
          data-testid="sidebar-studio-home-btn"
          onClick={() => onNavigate({ kind: 'overview' })}
          className={`flex w-full items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left text-xs font-medium transition ${
            activeView.kind === 'overview'
              ? 'sidebar-active-pill font-semibold'
              : 'border-zinc-800/90 bg-zinc-900/45 text-zinc-200 hover:border-zinc-700 hover:text-white'
          }`}
        >
          <span className="inline-flex items-center gap-2 truncate">
            <Compass className="h-3.5 w-3.5 shrink-0" />
            <span>Studio Home</span>
          </span>
          <span className="font-mono text-[10px] opacity-70">Overview</span>
        </button>
      </div>

      {/* Step 1: 7 Curriculum Books */}
      <div className="border-b border-[#272d36] px-3 py-2">
        <div className="mb-1 px-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          1. Select Book / Subject
        </div>
        <div className="grid grid-cols-2 gap-1">
          {bookTracks.map((track, idx) => {
            const active = selectedTrack === track.id && activeView.kind !== 'overview';
            const isOddLast = bookTracks.length % 2 === 1 && idx === bookTracks.length - 1;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(track.id)}
                className={`flex items-center rounded-md border px-2 py-1 text-left text-[11px] font-medium transition ${
                  isOddLast ? 'col-span-2 justify-center' : ''
                } ${
                  active
                    ? 'sidebar-active-pill font-semibold'
                    : 'border-zinc-800/90 bg-zinc-900/45 text-zinc-300 hover:border-zinc-700 hover:text-white'
                }`}
              >
                <span className="truncate">{track.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Custom Bounded Volume / Part Dropdown (Never Overflows Sidebar) */}
      {volumes.length > 0 && (() => {
        const activeVolObj = volumes.find((v) => v.volumeId === activeVolId) ?? volumes[0];
        return (
          <div ref={volPickerRef} className="relative border-b border-zinc-800 px-3 py-2">
            <div className="mb-1 flex items-center gap-1.5 px-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              <Layers className="h-3 w-3" />
              2. Volume / Part
            </div>
            <button
              type="button"
              data-testid="volume-select-trigger"
              aria-expanded={volumeMenuOpen}
              onClick={() => setVolumeMenuOpen((o) => !o)}
              title={activeVolObj?.volumeLabel}
              className="flex w-full items-center justify-between gap-2 rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-left text-xs font-medium text-white transition hover:border-zinc-500"
            >
              <span className="min-w-0 flex-1 truncate">{activeVolObj?.volumeLabel}</span>
              <span className="flex shrink-0 items-center gap-1 font-mono text-[10px] text-zinc-400">
                <span>{activeVolObj?.count} ch</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    volumeMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>

            {volumeMenuOpen && (
              <div
                data-testid="volume-select-menu"
                className="absolute left-3 right-3 top-full z-40 mt-1 max-h-64 space-y-0.5 overflow-y-auto rounded-lg border border-zinc-700 bg-[#0b0b0e] p-1 shadow-2xl"
              >
                {volumes.map((v) => {
                  const volUnlocked = isVolumeAllowed(selectedTrack, v.volumeId, accessPolicy);
                  const isSelected = v.volumeId === activeVolId;
                  return (
                    <button
                      key={v.volumeId}
                      type="button"
                      onClick={() => {
                        setVolumeMenuOpen(false);
                        if (!volUnlocked) {
                          onRequestUnlock?.(
                            v.volumeLabel,
                            'Full Volumes (Vol 2–4 / Part II+) are locked in Preview Mode (6147). Visit GitHub to unlock!'
                          );
                          return;
                        }
                        onSelectVolume(v.volumeId);
                      }}
                      className={`flex w-full items-start justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[11px] transition ${
                        !volUnlocked
                          ? 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
                          : isSelected
                          ? 'sidebar-active-pill font-semibold'
                          : 'text-zinc-200 hover:bg-zinc-900 hover:text-white'
                      }`}
                    >
                      <span className="min-w-0 flex-1 leading-snug break-words">
                        {v.volumeLabel}
                      </span>
                      <span className="flex shrink-0 items-center gap-1 pt-0.5 font-mono text-[10px]">
                        <span className={isSelected ? '' : 'text-zinc-400'}>{v.count}ch</span>
                        {!volUnlocked ? (
                          <Lock className="h-3 w-3 text-amber-400" />
                        ) : isSelected ? (
                          <Check className="h-3 w-3" />
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* Step 3: Generous Scrollable Chapter Names List */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2 space-y-2.5">
        {visibleChapters.length > 0 && (
          <div>
            <div className="mb-1 flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3 w-3" />
                3. Chapters
              </span>
              <span className="font-mono text-zinc-500">{visibleChapters.length}</span>
            </div>

            <div className="space-y-1">
              {visibleChapters.map((ch) => {
                const isDone = completedChapters.includes(ch.id);
                const isSaved = bookmarkedChapters.includes(ch.id);
                const isUnlocked = isChapterUnlocked(ch, accessPolicy, chapters);
                const isActive =
                  activeView.kind === 'chapter' && activeView.chapterId === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      if (!isUnlocked) {
                        onRequestUnlock?.(
                          `${ch.code} — ${ch.title}`,
                          `Preview Mode (6147) unlocks the first ${accessPolicy.maxChaptersPerVolume ?? 3} chapters of Volume 1 per book.`
                        );
                        return;
                      }
                      onNavigate({ kind: 'chapter', chapterId: ch.id });
                    }}
                    className={`flex w-full items-start gap-2 rounded-lg border px-2 py-1.5 text-left transition ${
                      !isUnlocked
                        ? 'border-transparent bg-zinc-900/20 text-zinc-500 opacity-75 hover:border-amber-500/35 hover:text-zinc-300'
                        : isActive
                        ? 'sidebar-active-row'
                        : 'border-transparent bg-zinc-900/30 text-zinc-300 hover:border-zinc-800 hover:bg-zinc-900/70'
                    }`}
                  >
                    {!isUnlocked ? (
                      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    ) : (
                      <CheckCircle2
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                          isDone ? 'text-emerald-400' : 'text-zinc-600'
                        }`}
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-zinc-400">
                          {ch.code}
                          {isSaved && <Bookmark className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />}
                        </span>
                        {!isUnlocked && (
                          <span className="font-mono text-[9px] text-amber-400">LOCKED</span>
                        )}
                      </div>
                      <div className="line-clamp-2 text-xs font-medium leading-snug">
                        {ch.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Volume-Scoped Lab Shortcuts */}
        {trackWorkbenches.length > 0 && (
          <div className="border-t border-zinc-800 pt-2">
            <div className="mb-1 flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <FlaskConical className="h-3 w-3 text-emerald-400" />
                Volume Labs
              </span>
              <span className="font-mono text-zinc-500">{trackWorkbenches.length}</span>
            </div>
            <div className="space-y-1">
              {trackWorkbenches.map((wb) => {
                const isActive =
                  activeView.kind === 'workbench' && activeView.workbenchId === wb.id;
                const wbOpen = isWorkbenchAllowed(wb, accessPolicy);
                return (
                  <button
                    key={wb.id}
                    type="button"
                    onClick={() => {
                      if (!wbOpen) {
                        onRequestUnlock?.(
                          wb.title,
                          'Preview Mode (6147) includes 1 Lab per book in Volume 1. Unlock all 26 Labs on GitHub!'
                        );
                        return;
                      }
                      onNavigate({ kind: 'workbench', workbenchId: wb.id });
                    }}
                    className={`flex w-full items-center justify-between rounded-md border px-2 py-1.5 text-left text-xs transition ${
                      !wbOpen
                        ? 'border-zinc-800/60 bg-zinc-950/50 text-zinc-500 opacity-75 hover:border-amber-500/40'
                        : isActive
                        ? 'sidebar-active-pill'
                        : 'border-zinc-800 bg-zinc-900/40 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 truncate font-medium">
                      {!wbOpen && <Lock className="h-3 w-3 shrink-0 text-amber-400" />}
                      <span className="truncate">{wb.shortTitle}</span>
                    </span>
                    <span
                      className={`font-mono text-[9px] ${
                        wbOpen ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {wbOpen ? 'LAB' : 'LOCK'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Ultra-slim Single-Line Stats Footer */}
      <div className="flex justify-between border-t border-[#272d36] bg-[#090d13] px-3 py-1.5 font-mono text-[10px] text-zinc-400">
        <span>{unlockedChaptersCount}/{chapters.length} ch</span>
        <span>
          {WORKBENCHES.filter((w) => isWorkbenchAllowed(w, accessPolicy)).length}/{WORKBENCHES.length} labs
        </span>
        <span className="text-emerald-400">{totalDone} done</span>
      </div>
    </aside>
  );
}
