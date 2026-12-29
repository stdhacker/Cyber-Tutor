import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Flame,
  FlaskConical,
  Lock,
  Play,
  ShieldCheck,
  Target,
  UserCheck,
} from 'lucide-react';
import { useMemo } from 'react';
import { getVolumesForTrack } from '../../data/bookRegistry';
import { TRACKS, WORKBENCHES } from '../../data/catalog';
import type { AccessPolicy, BookChapter, TrackId, WorkbenchId } from '../../types/studio';
import {
  isChapterUnlocked,
  isTrackAllowed,
  isVolumeAllowed,
  isWorkbenchAllowed,
} from '../../utils/accessPolicy';

interface OverviewDashboardProps {
  chapters: BookChapter[];
  completedChapters: string[];
  quizScores: Record<string, { correct: number; total: number }>;
  studyDates: string[];
  activeUserName?: string;
  accessPolicy: AccessPolicy;
  onContinueLearning: () => void;
  onSelectTrackVolume: (trackId: TrackId, volumeId?: string) => void;
  onOpenChapter: (chapterId: string) => void;
  onOpenWorkbench: (workbenchId: WorkbenchId) => void;
  onOpenRoadmap: () => void;
  onOpenAboutDeveloper: () => void;
  onRequestUnlock?: (title: string, reason?: string) => void;
}

function computeStudyStreak(dates: string[]): number {
  if (!dates || dates.length === 0) return 1;
  const set = new Set(dates);
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 90; i++) {
    const key = cursor.toISOString().slice(0, 10);
    if (set.has(key)) {
      streak++;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return Math.max(1, streak);
}

export function OverviewDashboard({
  chapters,
  completedChapters,
  quizScores,
  studyDates,
  activeUserName,
  accessPolicy,
  onContinueLearning,
  onSelectTrackVolume,
  onOpenChapter,
  onOpenWorkbench,
  onOpenRoadmap,
  onOpenAboutDeveloper,
  onRequestUnlock,
}: OverviewDashboardProps) {
  const streakDays = useMemo(() => computeStudyStreak(studyDates), [studyDates]);

  const allowedTracks = useMemo(
    () => TRACKS.filter((t) => isTrackAllowed(t.id, accessPolicy)),
    [accessPolicy]
  );

  const unlockedWorkbenches = useMemo(
    () => WORKBENCHES.filter((w) => isWorkbenchAllowed(w, accessPolicy)),
    [accessPolicy]
  );

  const unlockedChapters = useMemo(
    () => chapters.filter((c) => isChapterUnlocked(c, accessPolicy, chapters)),
    [chapters, accessPolicy]
  );

  const visibleDoneCount = useMemo(
    () => unlockedChapters.filter((c) => completedChapters.includes(c.id)).length,
    [unlockedChapters, completedChapters]
  );

  const weakChapters = useMemo(() => {
    const weak: { chapter: BookChapter; pct: number; correct: number; total: number }[] = [];
    for (const [id, sc] of Object.entries(quizScores)) {
      if (!sc || sc.total <= 0) continue;
      const pct = Math.round((sc.correct / sc.total) * 100);
      if (pct < 60) {
        const ch = unlockedChapters.find((c) => c.id === id);
        if (ch) weak.push({ chapter: ch, pct, correct: sc.correct, total: sc.total });
      }
    }
    return weak.sort((a, b) => a.pct - b.pct).slice(0, 6);
  }, [quizScores, unlockedChapters]);

  const totalTested = useMemo(
    () => unlockedChapters.filter((c) => Boolean(quizScores[c.id])).length,
    [unlockedChapters, quizScores]
  );
  const overallPct = Math.round((visibleDoneCount / Math.max(1, unlockedChapters.length)) * 100);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      {/* Clean Editorial Concept A Hero */}
      <div className="rounded-xl border border-[#272d36] bg-[#161b22] p-6">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-md border border-[#272d36] bg-[#0d1117] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
              <ShieldCheck className="h-3.5 w-3.5 text-[#3b82f6]" />
              StdHacker Studio v3.0 • {activeUserName ? `Welcome back, ${activeUserName}` : 'Study Studio'}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Focused Study &amp; Practical Labs
            </h1>
            <p className="text-sm leading-relaxed text-zinc-300">
              {unlockedChapters.length} unlocked chapters ({chapters.length} total syllabus) — {accessPolicy.summary}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onContinueLearning}
              className="btn-primary-mono inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold transition"
            >
              <Play className="h-3.5 w-3.5" />
              Continue Next Chapter
            </button>
            {unlockedWorkbenches[0] && (
              <button
                type="button"
                onClick={() => onOpenWorkbench(unlockedWorkbenches[0].id)}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 hover:text-white"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                Open {unlockedWorkbenches[0].shortTitle}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Study Streak, Overall Mastery & Weak Topics Revision Row */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Daily Study Streak</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {streakDays} {streakDays === 1 ? 'Day' : 'Days'}
          </div>
          <p className="text-[11px] text-zinc-400">
            Consistent daily reading &amp; quiz sessions tracked locally.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Library Progress</span>
            <Target className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-white">{overallPct}%</span>
            <span className="font-mono text-xs text-zinc-400">
              {visibleDoneCount}/{unlockedChapters.length} open • {totalTested} tested
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${Math.max(2, overallPct)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Weak Chapters (&lt; 60%)</span>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          {weakChapters.length === 0 ? (
            <p className="text-xs text-zinc-400 pt-1">
              No weak quiz scores flagged yet. Practice chapter quizzes to identify topics for revision!
            </p>
          ) : (
            <div className="space-y-1">
              {weakChapters.slice(0, 3).map((item) => (
                <button
                  key={item.chapter.id}
                  type="button"
                  onClick={() => onOpenChapter(item.chapter.id)}
                  className="flex w-full items-center justify-between rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-left text-[11px] transition hover:border-amber-500/40"
                >
                  <span className="truncate font-medium text-zinc-200">
                    {item.chapter.code} — {item.chapter.title}
                  </span>
                  <span className="ml-2 shrink-0 font-mono text-[10px] text-amber-400">
                    {item.pct}%
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Clean Library Shelf */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <BookOpen className="h-4 w-4 text-zinc-300" />
            Book Library &amp; Volumes
          </div>
          <span className="font-mono text-xs text-zinc-400">
            {visibleDoneCount} / {unlockedChapters.length} unlocked completed
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {allowedTracks.map((track) => {
            const trackCh = unlockedChapters.filter((c) => c.trackId === track.id);
            const trackDone = trackCh.filter((c) => completedChapters.includes(c.id)).length;
            const trackPct =
              trackCh.length > 0 ? Math.round((trackDone / trackCh.length) * 100) : 0;
            const volumes = getVolumesForTrack(track.id);

            return (
              <div
                key={track.id}
                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded border border-zinc-700 bg-zinc-950 px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                      {track.badge}
                    </span>
                    {track.status === 'ready' && (
                      <span className="font-mono text-[11px] text-emerald-400">
                        {trackDone}/{trackCh.length} ({trackPct}%)
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-base font-bold text-white">{track.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {track.description}
                  </p>

                  {track.status === 'ready' && (
                    <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${trackPct}%` }}
                      />
                    </div>
                  )}
                </div>

                {track.status === 'ready' ? (
                  <div className="mt-4 space-y-2 border-t border-zinc-800 pt-3">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                      Volumes / Parts
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {volumes.map((v) => {
                        const volOpen = isVolumeAllowed(track.id, v.volumeId, accessPolicy);
                        return (
                          <button
                            key={v.volumeId}
                            type="button"
                            onClick={() => {
                              if (!volOpen) {
                                onRequestUnlock?.(
                                  `${track.shortName} — ${v.volumeLabel}`,
                                  'Preview Mode (6147) includes Volume 1 (first 3 chapters + 1 Lab) per subject. Unlock full volumes on GitHub!'
                                );
                                return;
                              }
                              onSelectTrackVolume(track.id, v.volumeId);
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                              volOpen
                                ? 'border-zinc-800 bg-zinc-950 text-zinc-200 hover:border-zinc-500 hover:text-white'
                                : 'border-zinc-800/70 bg-zinc-950/60 text-zinc-500 hover:border-amber-500/40 hover:text-zinc-300'
                            }`}
                          >
                            {!volOpen && <Lock className="h-3 w-3 text-amber-400" />}
                            <span>{v.volumeLabel}</span>
                            <span className="font-mono text-[10px] text-zinc-400">
                              ({volOpen ? `${Math.min(v.count, accessPolicy.maxChaptersPerVolume ?? v.count)}/${v.count}` : v.count})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenRoadmap}
                    className="mt-4 inline-flex items-center gap-1.5 self-start rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
                  >
                    Open DFIR &amp; Cloud Roadmap <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Workbenches Strip */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-200">
          <span className="inline-flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-emerald-400" />
            Interactive Workbenches ({unlockedWorkbenches.length} / {WORKBENCHES.length} Unlocked)
          </span>
        </div>
        {[
          { label: 'Networking Vol 1 (L1–L4 Foundations)', ids: ['net-topology', 'net-routing-vlan', 'net-subnet', 'net-tcp'] },
          { label: 'Networking Vol 2 (Services, Wi-Fi & Defence)', ids: ['net-dns-dhcp', 'net-tls-vpn-email', 'net-http-wlan', 'net-defence'] },
          { label: 'Networking Vol 3 (Cloud, K8s, Host IR & PCAP)', ids: ['net-cloud-k8s-proxy', 'net-tunnel-triage', 'net-pcap-host-ir'] },
          { label: 'Networking Vol 4 (SOC Zeek, Suricata, Splunk, Forensics & Web/JA4)', ids: ['net-l2-ddos-lateral', 'net-soc-siem', 'net-splunk-hunting', 'net-web-forensics'] },
          { label: 'Linux, Windows, Python, C, Excel & English', ids: ['linux-terminal', 'linux-perms', 'linux-systemd-logs', 'linux-bash', 'win-cli-reg', 'win-events', 'win-ad-kerberos', 'python-sec', 'c-memory', 'excel-lab', 'eng-coach-lab'] },
        ].map((grp) => {
          const groupWorkbenches = grp.ids
            .map((id) => WORKBENCHES.find((w) => w.id === id))
            .filter((w): w is NonNullable<typeof w> => w !== undefined)
            .filter((w) => isTrackAllowed(w.trackId, accessPolicy));
          if (groupWorkbenches.length === 0) return null;
          return (
            <div key={grp.label} className="space-y-1.5">
              <div className="text-[11px] font-medium text-zinc-400">{grp.label}</div>
              <div className="flex flex-wrap gap-2">
                {groupWorkbenches.map((wb) => {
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
                        onOpenWorkbench(wb.id);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-left text-xs transition ${
                        wbOpen
                          ? 'border-zinc-800 bg-zinc-950 hover:border-zinc-500 hover:text-white'
                          : 'border-zinc-800/70 bg-zinc-950/60 text-zinc-500 opacity-75 hover:border-amber-500/40'
                      }`}
                    >
                      {!wbOpen && <Lock className="h-3 w-3 shrink-0 text-amber-400" />}
                      <span className="font-mono text-[10px] text-zinc-400">{wb.badge}</span>
                      <span className={`font-medium ${wbOpen ? 'text-white' : 'text-zinc-400'}`}>
                        {wb.shortTitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Subtle Developer Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-xs text-zinc-400">
        <span>
          Designed &amp; Developed by <strong className="text-white">Nitesh</strong> (@n1tesh_0x)
        </span>
        <button
          type="button"
          onClick={onOpenAboutDeveloper}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1 text-[11px] font-medium text-zinc-200 hover:border-zinc-500 hover:text-white"
        >
          <UserCheck className="h-3.5 w-3.5" />
          About Developer
        </button>
      </div>
    </div>
  );
}
