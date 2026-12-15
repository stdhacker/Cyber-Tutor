import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  Layers,
  LogOut,
  Search,
  Sparkles,
  User,
  UserCheck,
  WifiOff,
} from 'lucide-react';
import { useMemo, useState, type RefObject } from 'react';
import { TRACKS, WORKBENCHES } from '../../data/catalog';
import { getVolumesForTrack } from '../../data/bookRegistry';
import type { AccessPolicy, BookChapter, TrackId, WorkbenchId } from '../../types/studio';
import { isTrackAllowed, isVolumeAllowed, isWorkbenchAllowed } from '../../utils/accessPolicy';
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
  searchInputRef: RefObject<HTMLInputElement | null>;
  activeUserName?: string;
  accessPolicy: AccessPolicy;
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
  searchInputRef,
  activeUserName,
  accessPolicy,
  onOpenAccountSwitcher,
  onOpenAboutDeveloper,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'saved' | 'done' | 'pending'>('all');

  const allowedTracks = useMemo(
    () => TRACKS.filter((t) => isTrackAllowed(t.id, accessPolicy)),
    [accessPolicy]
  );

  const allowedWorkbenches = useMemo(
    () => WORKBENCHES.filter((w) => isWorkbenchAllowed(w, accessPolicy)),
    [accessPolicy]
  );

  const volumes = useMemo(
    () =>
      getVolumesForTrack(selectedTrack).filter((v) =>
        isVolumeAllowed(selectedTrack, v.volumeId, accessPolicy)
      ),
    [selectedTrack, accessPolicy]
  );

  const activeVolId = useMemo(() => {
    if (volumes.some((v) => v.volumeId === selectedVolumeId)) return selectedVolumeId;
    return volumes[0]?.volumeId ?? '';
  }, [volumes, selectedVolumeId]);

  const visibleChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = q
      ? chapters.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.code.toLowerCase().includes(q) ||
            c.volumeLabel.toLowerCase().includes(q)
        )
      : chapters.filter((c) => c.trackId === selectedTrack && c.volumeId === activeVolId);

    if (filterMode === 'saved') {
      list = (q ? list : chapters.filter((c) => c.trackId === selectedTrack)).filter((c) =>
        bookmarkedChapters.includes(c.id)
      );
    } else if (filterMode === 'done') {
      list = list.filter((c) => completedChapters.includes(c.id));
    } else if (filterMode === 'pending') {
      list = list.filter((c) => !completedChapters.includes(c.id));
    }
    return q ? list.slice(0, 60) : list;
  }, [chapters, query, selectedTrack, activeVolId, filterMode, bookmarkedChapters, completedChapters]);

  const trackWorkbenches = useMemo(() => {
    return allowedWorkbenches.filter(
      (w) =>
        w.trackId === selectedTrack &&
        (!activeVolId || !w.volumeIds?.length || w.volumeIds.includes(activeVolId))
    );
  }, [allowedWorkbenches, selectedTrack, activeVolId]);

  const totalDone = useMemo(
    () => chapters.filter((c) => completedChapters.includes(c.id)).length,
    [chapters, completedChapters]
  );
  const totalChapters = chapters.length;
  const pct = totalChapters > 0 ? Math.round((totalDone / totalChapters) * 100) : 0;

  return (
    <aside className="flex h-full w-72 sm:w-80 shrink-0 flex-col border-r border-zinc-800 bg-[#0a0a0c]">
      {/* Brand Header */}
      <div className="border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <StdHackerLogo className="h-9 w-9 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold tracking-tight text-white">StdHacker</span>
              <span className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-300">
                v2.1
              </span>
            </div>
            <div className="truncate text-[11px] text-zinc-400">
              By <span className="font-mono text-zinc-300">@n1tesh_0x</span>
            </div>
          </div>
        </div>

        {activeUserName && onOpenAccountSwitcher && (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-[11px]">
            <span className="flex items-center gap-1.5 min-w-0 font-medium text-zinc-200">
              <User className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              <span className="truncate">{activeUserName}</span>
            </span>
            <button
              type="button"
              onClick={onOpenAccountSwitcher}
              title="Switch Profile or Logout"
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-[10px] font-semibold text-zinc-200 hover:border-zinc-500 hover:text-white"
            >
              <LogOut className="h-2.5 w-2.5" />
              Switch
            </button>
          </div>
        )}

        <div className="mt-2 flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-2.5 py-1 text-[10px] font-medium text-zinc-300">
          <span className="inline-flex items-center gap-1.5">
            <WifiOff className="h-3 w-3 text-emerald-400" />
            {accessPolicy.badge}
          </span>
          <span className="font-mono text-zinc-400">{totalChapters} ch • {pct}%</span>
        </div>
      </div>

      {/* Step 1: Pick Subject / Book */}
      <div className="border-b border-zinc-800 px-3 py-2.5">
        <div className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          1. Select Book / Subject
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {allowedTracks.map((track) => {
            const active = selectedTrack === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => {
                  setQuery('');
                  setFilterMode('all');
                  onSelectTrack(track.id);
                }}
                className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition ${
                  active
                    ? 'sidebar-active-pill font-semibold'
                    : 'border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <span className="truncate">{track.shortName}</span>
                {track.status === 'coming-soon' && (
                  <Sparkles className="h-3 w-3 shrink-0 text-amber-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Volume / Part Selector */}
      {volumes.length > 0 && !query.trim() && (
        <div className="border-b border-zinc-800 px-3 py-2.5">
          <div className="mb-1.5 flex items-center gap-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            <Layers className="h-3 w-3" />
            2. Select Volume / Part
          </div>
          <select
            value={activeVolId}
            onChange={(e) => {
              onSelectVolume(e.target.value);
            }}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-2 text-xs font-medium text-white outline-none focus:border-zinc-400"
          >
            {volumes.map((v) => (
              <option key={v.volumeId} value={v.volumeId}>
                {v.volumeLabel} ({v.count} ch)
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Quick Search */}
      <div className="border-b border-zinc-800 px-3 py-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-500" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any chapter across all books... (/)"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-1.5 pl-8 pr-2.5 text-xs text-zinc-200 placeholder-zinc-500 outline-none focus:border-zinc-500"
          />
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1 text-[10px] font-semibold">
          {(
            [
              ['all', 'All'],
              ['saved', `Saved (${bookmarkedChapters.length})`],
              ['done', 'Done'],
              ['pending', 'Todo'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilterMode(id)}
              className={`rounded-md border px-1.5 py-1 transition ${
                filterMode === id
                  ? 'sidebar-active-pill'
                  : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Step 3: Chapters List */}
      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
        <button
          type="button"
          onClick={() => onNavigate({ kind: 'overview' })}
          className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
            activeView.kind === 'overview'
              ? 'sidebar-active-pill'
              : 'border-zinc-800 bg-zinc-900/40 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900'
          }`}
        >
          <Compass className="h-4 w-4" />
          Studio Home (All Books)
        </button>

        {visibleChapters.length === 0 && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-center text-xs text-zinc-400 space-y-2">
            <div>No chapters match this filter.</div>
            {filterMode !== 'all' && (
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className="rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-[11px] font-semibold text-white"
              >
                Show All Chapters
              </button>
            )}
          </div>
        )}

        {visibleChapters.length > 0 && (
          <div>
            <div className="mb-1.5 flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3 w-3" />
                {query.trim() ? 'Search Results' : '3. Chapters (One-by-One)'}
              </span>
              <span className="font-mono text-zinc-500">{visibleChapters.length}</span>
            </div>

            <div className="space-y-1">
              {visibleChapters.map((ch) => {
                const isDone = completedChapters.includes(ch.id);
                const isSaved = bookmarkedChapters.includes(ch.id);
                const isActive =
                  activeView.kind === 'chapter' && activeView.chapterId === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onNavigate({ kind: 'chapter', chapterId: ch.id })}
                    className={`flex w-full items-start gap-2 rounded-lg border px-2.5 py-2 text-left transition ${
                      isActive
                        ? 'sidebar-active-row'
                        : 'border-transparent bg-zinc-900/30 text-zinc-300 hover:border-zinc-800 hover:bg-zinc-900/70'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isDone ? 'text-emerald-400' : 'text-zinc-600'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-zinc-400">
                          {ch.code}
                          {isSaved && <Bookmark className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />}
                        </span>
                        {ch.bookPages && (
                          <span className="text-[10px] text-zinc-500">{ch.bookPages}</span>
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

        {/* Volume-Scoped Lab Shortcuts for Currently Open Volume */}
        {trackWorkbenches.length > 0 && !query.trim() && (
          <div className="pt-2 border-t border-zinc-800">
            <div className="mb-1.5 flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <FlaskConical className="h-3 w-3 text-emerald-400" />
                Labs for This Volume
              </span>
              <span className="font-mono text-zinc-500">{trackWorkbenches.length}</span>
            </div>
            <div className="space-y-1">
              {trackWorkbenches.map((wb) => {
                const isActive =
                  activeView.kind === 'workbench' && activeView.workbenchId === wb.id;
                return (
                  <button
                    key={wb.id}
                    type="button"
                    onClick={() => onNavigate({ kind: 'workbench', workbenchId: wb.id })}
                    className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                      isActive
                        ? 'sidebar-active-pill'
                        : 'border-zinc-800 bg-zinc-900/40 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <span className="truncate font-medium">{wb.shortTitle}</span>
                    <span className="font-mono text-[9px] text-emerald-400">LAB</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-zinc-800 bg-zinc-950/80 px-3 py-2 space-y-1.5">
        {onOpenAboutDeveloper && (
          <button
            type="button"
            onClick={onOpenAboutDeveloper}
            className="flex w-full items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-600 hover:text-white"
          >
            <span className="inline-flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5" />
              About Developer (Nitesh)
            </span>
            <span className="font-mono text-[10px] text-zinc-500">@n1tesh_0x</span>
          </button>
        )}
        <div className="flex justify-between px-1 text-[10px] font-mono text-zinc-400">
          <span>{totalChapters} chapters</span>
          <span>{allowedWorkbenches.length} labs</span>
          <span className="text-emerald-400">{totalDone} done</span>
        </div>
      </div>
    </aside>
  );
}
