import { AlertTriangle, CheckCircle2, Columns2, Layers, RefreshCw, X } from 'lucide-react';
import { useState } from 'react';
import type { RecallRating, RecallVaultState } from '../../../types/learning';
import { CONFUSE_PAIR_DRILLS, SPOT_BUG_DRILLS } from '../data/recallDrills';
import { getActiveMistakes, getDueRecallCards, gradeRecallCard } from './recallScheduler';

interface RecallQueueModalProps {
  isOpen: boolean;
  recallVault?: RecallVaultState;
  onUpdateVault: (next: RecallVaultState) => void;
  onOpenChapter?: (chapterId: string) => void;
  onClose: () => void;
}

export function RecallQueueModal({
  isOpen,
  recallVault,
  onUpdateVault,
  onOpenChapter,
  onClose,
}: RecallQueueModalProps) {
  const [tab, setTab] = useState<'recall' | 'pairs' | 'bugs' | 'mistakes'>('recall');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [pairIdx, setPairIdx] = useState(0);
  const [chipSort, setChipSort] = useState<Record<string, 'left' | 'right'>>({});
  const [bugIdx, setBugIdx] = useState(0);
  const [pickedBugLine, setPickedBugLine] = useState<number | null>(null);

  if (!isOpen) return null;

  const dueCards = getDueRecallCards(recallVault, 5);
  const activeMistakes = getActiveMistakes(recallVault);
  const pair = CONFUSE_PAIR_DRILLS[pairIdx % CONFUSE_PAIR_DRILLS.length];
  const bug = SPOT_BUG_DRILLS[bugIdx % SPOT_BUG_DRILLS.length];

  const handleGrade = (card: typeof dueCards[number], rating: RecallRating) => {
    const next = gradeRecallCard(recallVault, card, rating);
    onUpdateVault(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-testid="recall-queue-modal"
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#0b0b0e] text-zinc-100 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 bg-[#111114] px-5 py-3.5">
          <div>
            <h3 className="text-sm font-bold">Active Recall &amp; Diagnostic Drills</h3>
            <p className="text-[11px] text-zinc-400">
              Spaced review (1d / 3d / 7d / 14d), Confuse-Pairs &amp; 15-sec Spot-the-Bug
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Recall Drawer"
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Clean Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-zinc-800 px-5 py-2.5 text-xs">
          {[
            { id: 'recall' as const, label: `Today's Recall (${dueCards.length})`, icon: RefreshCw },
            { id: 'pairs' as const, label: `Confuse-Pairs (${CONFUSE_PAIR_DRILLS.length})`, icon: Columns2 },
            { id: 'bugs' as const, label: `Spot the Bug (${SPOT_BUG_DRILLS.length})`, icon: AlertTriangle },
            { id: 'mistakes' as const, label: `Mistake Bank (${activeMistakes.length})`, icon: Layers },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-medium transition ${
                  active
                    ? 'sidebar-active-pill font-semibold'
                    : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {tab === 'recall' && (
            <div className="space-y-3">
              {dueCards.length === 0 ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 text-center space-y-2">
                  <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-400" />
                  <div className="text-sm font-semibold">All caught up for today</div>
                  <p className="text-zinc-400 max-w-md mx-auto leading-relaxed">
                    Answer Predict checks inside topic Visualizations to queue items into your 1d / 3d / 7d spaced recall deck, or try Confuse-Pairs &amp; Spot-the-Bug tabs now.
                  </p>
                </div>
              ) : (
                dueCards.map((c) => {
                  const shown = Boolean(revealedIds[c.id]);
                  return (
                    <div
                      key={c.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
                        <span>{c.title} • Box {c.box}/4</span>
                        {onOpenChapter && c.chapterId && (
                          <button
                            type="button"
                            onClick={() => {
                              onOpenChapter(c.chapterId);
                              onClose();
                            }}
                            className="underline hover:text-white"
                          >
                            Open Chapter -&gt;
                          </button>
                        )}
                      </div>
                      <div className="text-[13px] font-medium text-white leading-snug">
                        {c.prompt}
                      </div>
                      {!shown ? (
                        <button
                          type="button"
                          onClick={() => setRevealedIds((p) => ({ ...p, [c.id]: true }))}
                          className="btn-primary-mono rounded-lg px-3 py-1.5 font-semibold"
                        >
                          Reveal Answer
                        </button>
                      ) : (
                        <div className="space-y-2.5 border-t border-zinc-800 pt-2.5">
                          <div className="rounded-lg border border-zinc-700 bg-zinc-950 p-3 leading-relaxed text-zinc-200">
                            {c.answer}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] text-zinc-400">How cleanly did you remember?</span>
                            <button
                              type="button"
                              onClick={() => handleGrade(c, 'got_it')}
                              className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-300"
                            >
                              Yaad Hai (Next Box)
                            </button>
                            <button
                              type="button"
                              onClick={() => handleGrade(c, 'shaky')}
                              className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-semibold text-amber-300"
                            >
                              Thoda
                            </button>
                            <button
                              type="button"
                              onClick={() => handleGrade(c, 'forgot')}
                              className="rounded-md border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 font-semibold text-rose-300"
                            >
                              Bhool Gaya (Reset)
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'pairs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="font-semibold text-sm">{pair.title}</div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPairIdx((i) => (i - 1 + CONFUSE_PAIR_DRILLS.length) % CONFUSE_PAIR_DRILLS.length);
                      setChipSort({});
                    }}
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 hover:border-zinc-600"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPairIdx((i) => (i + 1) % CONFUSE_PAIR_DRILLS.length);
                      setChipSort({});
                    }}
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 hover:border-zinc-600"
                  >
                    Next Pair -&gt;
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-3.5 py-2.5 text-amber-300 font-medium">
                Discriminator Rule: {pair.discriminatorQuestion}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3.5 space-y-2">
                  <div className="font-semibold text-white">{pair.leftName}</div>
                  {pair.rows.map((r) => (
                    <div key={r.label} className="text-[11px] border-t border-zinc-800 pt-1.5">
                      <span className="font-mono text-[10px] text-zinc-400">{r.label}: </span>
                      <span>{r.left}</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3.5 space-y-2">
                  <div className="font-semibold text-white">{pair.rightName}</div>
                  {pair.rows.map((r) => (
                    <div key={r.label} className="text-[11px] border-t border-zinc-800 pt-1.5">
                      <span className="font-mono text-[10px] text-zinc-400">{r.label}: </span>
                      <span>{r.right}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Classifier */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  Classify Each Clue Into Left vs Right:
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {pair.chips.map((ch) => {
                    const picked = chipSort[ch.label];
                    const ok = picked && picked === ch.belongsTo;
                    return (
                      <div
                        key={ch.label}
                        className={`rounded-lg border p-2.5 space-y-1.5 ${
                          picked
                            ? ok
                              ? 'border-emerald-500/40 bg-emerald-500/10'
                              : 'border-rose-500/40 bg-rose-500/10'
                            : 'border-zinc-800 bg-zinc-900/70'
                        }`}
                      >
                        <div className="font-medium text-xs">{ch.label}</div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setChipSort((s) => ({ ...s, [ch.label]: 'left' }))}
                            className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px]"
                          >
                            {pair.leftName}
                          </button>
                          <button
                            type="button"
                            onClick={() => setChipSort((s) => ({ ...s, [ch.label]: 'right' }))}
                            className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px]"
                          >
                            {pair.rightName}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'bugs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm">{bug.title}</div>
                  <div className="text-zinc-400 text-[11px]">{bug.prompt}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBugIdx((i) => (i + 1) % SPOT_BUG_DRILLS.length);
                    setPickedBugLine(null);
                  }}
                  className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 hover:border-zinc-600"
                >
                  Next Bug -&gt;
                </button>
              </div>

              <div className="space-y-1.5 font-mono text-xs">
                {bug.lines.map((ln) => {
                  const chosen = pickedBugLine === ln.num;
                  const answered = pickedBugLine !== null;
                  return (
                    <button
                      key={ln.num}
                      type="button"
                      onClick={() => setPickedBugLine(ln.num)}
                      className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition ${
                        answered && ln.isBug
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                          : chosen && !ln.isBug
                          ? 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                          : 'border-zinc-800 bg-zinc-900/70 hover:border-zinc-600'
                      }`}
                    >
                      <span className="text-zinc-500 w-5">{ln.num}</span>
                      <span className="flex-1">{ln.text}</span>
                    </button>
                  );
                })}
              </div>

              {pickedBugLine !== null && (
                <div className="rounded-xl border border-zinc-700 bg-zinc-900 p-3.5 space-y-1.5 leading-relaxed">
                  <div className="font-semibold text-emerald-300">Diagnosis: {bug.why}</div>
                  <div className="font-mono text-[11px] text-zinc-300">Fix: {bug.fixLine}</div>
                </div>
              )}
            </div>
          )}

          {tab === 'mistakes' && (
            <div className="space-y-2.5">
              {activeMistakes.length === 0 ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 text-center text-zinc-400">
                  No unresolved mistakes logged yet. Any missed PredictGate question automatically records here for focused correction.
                </div>
              ) : (
                activeMistakes.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3.5 space-y-1.5"
                  >
                    <div className="flex justify-between font-mono text-[10px] text-zinc-400">
                      <span>{m.topicTitle}</span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateVault({
                            cards: recallVault?.cards || {},
                            mistakes: (recallVault?.mistakes || []).map((x) =>
                              x.id === m.id ? { ...x, resolved: true } : x
                            ),
                          })
                        }
                        className="underline hover:text-white"
                      >
                        Mark Understood
                      </button>
                    </div>
                    <div className="font-medium text-white">{m.prompt}</div>
                    <div className="text-[11px] text-rose-300">Your answer: {m.yourWrongAnswer}</div>
                    <div className="text-[11px] text-emerald-300">Correct: {m.correctAnswer}</div>
                    <div className="text-[11px] text-zinc-300">{m.why}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
