import { BookOpen, Bot, CheckCircle2, Clock, Play, RotateCcw, Trophy, X, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { BookChapter, PinnedQuestion, QuizQuestion, TrackId } from '../../types/studio';

interface MockInterviewModalProps {
  isOpen: boolean;
  chapters: BookChapter[];
  defaultTrackId?: TrackId;
  defaultVolumeId?: string;
  onClose: () => void;
  onAskAi?: (item: PinnedQuestion) => void;
}

type BookTestId =
  | 'net-vol1'
  | 'net-vol2'
  | 'net-vol3'
  | 'net-vol4'
  | 'linux'
  | 'windows'
  | 'python'
  | 'c-lang'
  | 'excel'
  | 'english';

interface BookTestOption {
  id: BookTestId;
  title: string;
  subtitle: string;
  filter: (ch: BookChapter) => boolean;
}

const BOOK_TEST_OPTIONS: BookTestOption[] = [
  {
    id: 'net-vol1',
    title: 'Networking — Vol 1',
    subtitle: 'Foundations, OSI/TCP-IP, Routing & Subnetting',
    filter: (c) => c.trackId === 'networking' && c.volumeId === 'vol1',
  },
  {
    id: 'net-vol2',
    title: 'Networking — Vol 2',
    subtitle: 'DNS, DHCP, TLS, VPN, Firewalls & Wireless',
    filter: (c) => c.trackId === 'networking' && c.volumeId === 'vol2',
  },
  {
    id: 'net-vol3',
    title: 'Networking — Vol 3',
    subtitle: 'SOC Core, Packet Analysis, Zeek & Suricata',
    filter: (c) => c.trackId === 'networking' && c.volumeId === 'vol3',
  },
  {
    id: 'net-vol4',
    title: 'Networking — Vol 4',
    subtitle: 'IR, Splunk SPL, Threat Hunting & Cloud',
    filter: (c) => c.trackId === 'networking' && c.volumeId === 'vol4',
  },
  {
    id: 'linux',
    title: 'Linux, Kali & Bash',
    subtitle: 'Commands, Permissions, Forensics & Bash',
    filter: (c) => c.trackId === 'linux',
  },
  {
    id: 'windows',
    title: 'Windows & Active Directory',
    subtitle: 'CMD, PowerShell, Event IDs, Sysmon & AD',
    filter: (c) => c.trackId === 'windows',
  },
  {
    id: 'python',
    title: 'Python & Automation',
    subtitle: 'Core Python, OOP & Security Scripts',
    filter: (c) => c.trackId === 'python',
  },
  {
    id: 'c-lang',
    title: 'C & Memory Internals',
    subtitle: 'Pointers, Heap, Data Structures & Valgrind',
    filter: (c) => c.trackId === 'c-lang',
  },
  {
    id: 'excel',
    title: 'Excel Practical Guide',
    subtitle: 'Formulas, Lookups, Pivot & Shortcuts',
    filter: (c) => c.trackId === 'excel',
  },
  {
    id: 'english',
    title: 'English Translation & Spoken Fluency',
    subtitle: 'R.K. Sinha Translation, Grammar, Dialogues & Interviews',
    filter: (c) => c.trackId === 'english',
  },
];

interface MockItem {
  trackId: TrackId;
  chapterId: string;
  chapterCode: string;
  chapterTitle: string;
  q: QuizQuestion;
}

function renderCodeInline(text: string) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={i}
          className="mx-0.5 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-cyan-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function resolveInitialBook(track?: TrackId, volume?: string): BookTestId {
  if (track === 'networking') {
    if (volume === 'vol2') return 'net-vol2';
    if (volume === 'vol3') return 'net-vol3';
    if (volume === 'vol4') return 'net-vol4';
    return 'net-vol1';
  }
  if (track && track !== 'roadmap') return track;
  return 'net-vol1';
}

export function MockInterviewModal({
  isOpen,
  chapters,
  defaultTrackId,
  defaultVolumeId,
  onClose,
  onAskAi,
}: MockInterviewModalProps) {
  const [selectedBook, setSelectedBook] = useState<BookTestId>(() =>
    resolveInitialBook(defaultTrackId, defaultVolumeId)
  );
  const [count, setCount] = useState<15 | 25 | 40>(15);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [seedTick, setSeedTick] = useState(1);
  const [missedOverrideItems, setMissedOverrideItems] = useState<MockItem[] | null>(null);

  const availableBookOptions = useMemo(
    () =>
      BOOK_TEST_OPTIONS.filter((opt) =>
        chapters.some((c) => opt.filter(c) && c.quiz.length > 0)
      ),
    [chapters]
  );

  useEffect(() => {
    if (isOpen && !started) {
      const initial = resolveInitialBook(defaultTrackId, defaultVolumeId);
      const exists = availableBookOptions.some((o) => o.id === initial);
      setSelectedBook(exists ? initial : availableBookOptions[0]?.id ?? 'net-vol1');
    }
  }, [isOpen, defaultTrackId, defaultVolumeId, started, availableBookOptions]);

  const activeBookMeta = useMemo(
    () =>
      availableBookOptions.find((b) => b.id === selectedBook) ??
      availableBookOptions[0] ??
      BOOK_TEST_OPTIONS[0],
    [selectedBook, availableBookOptions]
  );

  const items: MockItem[] = useMemo(() => {
    const pool: MockItem[] = [];
    const seen = new Set<string>();
    const filtered = chapters.filter(activeBookMeta.filter);
    for (const ch of filtered) {
      for (const q of ch.quiz) {
        const key = q.question.slice(0, 70).toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          pool.push({
            trackId: ch.trackId,
            chapterId: ch.id,
            chapterCode: ch.code,
            chapterTitle: ch.title,
            q,
          });
        }
      }
    }
    const arr = [...pool];
    let s = seedTick * 9301 + 49297;
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = s % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.slice(0, count);
  }, [chapters, activeBookMeta, count, seedTick]);

  useEffect(() => {
    if (!isOpen || !started || finished) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isOpen, started, finished]);

  if (!isOpen) return null;

  const startMock = () => {
    setMissedOverrideItems(null);
    setSeedTick((t) => t + 1);
    setAnswers({});
    setSecondsLeft(Math.max(1, items.length) * 60);
    setFinished(false);
    setStarted(true);
  };

  const activeItems = missedOverrideItems ?? items;

  const wrongItems = activeItems.filter(
    (it) => answers[it.q.id] !== it.q.correctIndex
  );

  const retryMissedMock = () => {
    if (wrongItems.length === 0) return;
    const subset = [...wrongItems];
    setMissedOverrideItems(subset);
    setAnswers({});
    setSecondsLeft(Math.max(1, subset.length) * 60);
    setFinished(false);
    setStarted(true);
  };

  const correctCount = activeItems.reduce(
    (acc, it) => acc + (answers[it.q.id] === it.q.correctIndex ? 1 : 0),
    0
  );

  const mins = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0');
  const secs = (secondsLeft % 60).toString().padStart(2, '0');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#0b0b0e] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-4 w-4 text-amber-400" />
            <div>
              <h2 className="text-sm font-bold text-white">
                Book-by-Book Mock Test Mode
              </h2>
              <p className="text-[11px] text-zinc-400">
                {started ? activeBookMeta.title : 'Select a book or volume to start a timed assessment'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {started && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
                  secondsLeft < 60 && !finished
                    ? 'border-rose-500/60 bg-rose-500/20 text-rose-300'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-200'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                {mins}:{secs}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                if (finished) {
                  setStarted(false);
                  setFinished(false);
                }
                onClose();
              }}
              aria-label="Close Mock Interview"
              className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!started ? (
            <div className="space-y-5">
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-300">
                  1. Select One Book / Volume to Test
                </div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {availableBookOptions.map((opt) => {
                    const qCount = chapters
                      .filter(opt.filter)
                      .reduce((sum, ch) => sum + ch.quiz.length, 0);
                    const active = selectedBook === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={qCount === 0}
                        onClick={() => setSelectedBook(opt.id)}
                        className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                          active
                            ? 'border-white bg-zinc-800 text-white'
                            : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
                        } disabled:opacity-40`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                            <BookOpen className="h-3.5 w-3.5 text-zinc-300" />
                            {opt.title}
                          </span>
                          <span className="shrink-0 whitespace-nowrap rounded bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                            {qCount} Qs
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] text-slate-400 line-clamp-1">
                          {opt.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <label className="text-xs space-y-1.5">
                  <span className="block font-semibold text-slate-300">
                    2. Questions &amp; Time Limit ({activeBookMeta.title})
                  </span>
                  <select
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value) as 15 | 25 | 40)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  >
                    <option value={15}>15 Questions (15 Minutes)</option>
                    <option value={25}>25 Questions (25 Minutes)</option>
                    <option value={40}>40 Questions (40 Minutes)</option>
                  </select>
                </label>

                <button
                  type="button"
                  disabled={items.length === 0}
                  onClick={startMock}
                  className="btn-primary-mono inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-40"
                >
                  <Play className="h-4 w-4" />
                  Start {activeBookMeta.title} Test ({items.length} Qs)
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {finished && (
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-base font-bold text-white">
                      Final Score: {correctCount} / {activeItems.length} (
                      {Math.round((correctCount / Math.max(1, activeItems.length)) * 100)}%)
                    </div>
                    <div className="text-xs text-emerald-200">
                      Review highlighted answers and rationales below to strengthen weak topics.
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMissedOverrideItems(null);
                        setStarted(false);
                        setFinished(false);
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:text-white"
                    >
                      Change Book
                    </button>
                    {wrongItems.length > 0 && (
                      <button
                        type="button"
                        onClick={retryMissedMock}
                        className="rounded-lg border border-amber-500/50 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
                      >
                        Retry Missed ({wrongItems.length})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={startMock}
                      className="btn-primary-mono inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      New Random Set
                    </button>
                  </div>
                </div>
              )}

              {activeItems.map((it, idx) => {
                const picked = answers[it.q.id];
                return (
                  <div key={it.q.id} className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2 text-xs">
                      <span className="font-semibold text-white">
                        <span className="font-mono text-zinc-400 mr-1.5">Q{idx + 1}.</span>
                        {renderCodeInline(it.q.question)}
                      </span>
                      <span className="shrink-0 rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                        {it.trackId} • {it.chapterCode}
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {it.q.options.map((opt, optIdx) => {
                        const isPicked = picked === optIdx;
                        const ok = finished && optIdx === it.q.correctIndex;
                        const bad = finished && isPicked && optIdx !== it.q.correctIndex;
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={finished}
                            onClick={() => setAnswers((p) => ({ ...p, [it.q.id]: optIdx }))}
                            className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
                              ok
                                ? 'border-emerald-500/70 bg-emerald-500/15 text-emerald-200'
                                : bad
                                ? 'border-rose-500/70 bg-rose-500/15 text-rose-200'
                                : isPicked
                                ? 'border-white bg-zinc-800 text-white'
                                : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            <span>{renderCodeInline(opt)}</span>
                            {ok && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                            {bad && <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />}
                          </button>
                        );
                      })}
                    </div>
                    {finished && (
                      <div className="flex flex-wrap items-start justify-between gap-2 rounded bg-slate-900 px-3 py-2 text-[11px] text-slate-300">
                        <div className="min-w-0 flex-1">
                          <strong className="text-emerald-300">Why: </strong>
                          {renderCodeInline(it.q.explanation)}
                        </div>
                        {onAskAi && (
                          <button
                            type="button"
                            onClick={() =>
                              onAskAi({
                                id: it.q.id,
                                kind: 'mcq',
                                question: it.q.question,
                                options: it.q.options,
                                correctIndex: it.q.correctIndex,
                                explanation: it.q.explanation,
                                chapterId: it.chapterId,
                                chapterCode: it.chapterCode,
                                chapterTitle: it.chapterTitle,
                              })
                            }
                            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-200 hover:border-zinc-500 hover:text-white"
                          >
                            <Bot className="h-3 w-3 text-zinc-300" />
                            Explain with AI
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {!finished && (
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setFinished(true)}
                    className="btn-primary-mono rounded-lg px-5 py-2.5 text-xs font-bold"
                  >
                    Submit &amp; Grade Mock Interview ({Object.keys(answers).length}/{activeItems.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
