import {
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import type { InterviewQA, PinnedQuestion, QuizQuestion } from '../../types/studio';

interface QuestionsPracticePanelProps {
  chapterId: string;
  chapterCode?: string;
  chapterTitle?: string;
  questions: QuizQuestion[];
  interviewQAs: InterviewQA[];
  savedScore?: { correct: number; total: number };
  onComplete: (chapterId: string, correct: number, total: number) => void;
  onAskAi?: (item: PinnedQuestion) => void;
}

function renderInlineCode(text: string) {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith('`') && part.endsWith('`') && part.length >= 2 ? (
      <code
        key={i}
        className="mx-0.5 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-cyan-300"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

const TAG_STYLE: Record<InterviewQA['tag'], { badge: string; icon: typeof Briefcase }> = {
  Interview: { badge: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300', icon: Briefcase },
  'Real-World Scenario': {
    badge: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    icon: Wrench,
  },
  Troubleshooting: {
    badge: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    icon: Wrench,
  },
  'Security Trap': {
    badge: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    icon: ShieldAlert,
  },
};

export function QuestionsPracticePanel({
  chapterId,
  chapterCode,
  chapterTitle,
  questions,
  interviewQAs,
  savedScore,
  onComplete,
  onAskAi,
}: QuestionsPracticePanelProps) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const answeredCount = Object.keys(selected).length;
  const correctCount = questions.reduce(
    (acc, q) => acc + (selected[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const handleSubmit = () => {
    setSubmitted(true);
    onComplete(chapterId, correctCount, questions.length);
  };

  const handleReset = () => {
    setSelected({});
    setSubmitted(false);
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* PART A: Topic & Real-World MCQ Quiz */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-violet-400" />
            <div>
              <h3 className="text-sm font-bold text-white">
                Practice Quiz — Real-World &amp; Exam Check ({questions.length} Questions)
              </h3>
              <p className="text-[11px] text-slate-400">
                Troubleshooting aur job interviews mein poochhe jaane wale practical MCQs
              </p>
            </div>
          </div>

          {savedScore && (
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 font-mono text-xs text-emerald-300">
              Best Score: {savedScore.correct}/{savedScore.total}
            </span>
          )}
        </div>

        <div className="space-y-4">
          {questions.map((q, idx) => {
            const picked = selected[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4"
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-slate-100">
                    <span className="mr-2 font-mono text-cyan-400">Q{idx + 1}.</span>
                    {renderInlineCode(q.question)}
                  </p>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {q.bookRef && (
                      <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        {q.bookRef}
                      </span>
                    )}
                    {onAskAi && (
                      <button
                        type="button"
                        onClick={() =>
                          onAskAi({
                            id: q.id,
                            kind: 'mcq',
                            question: q.question,
                            options: q.options,
                            correctIndex: q.correctIndex,
                            explanation: q.explanation,
                            chapterId,
                            chapterCode,
                            chapterTitle,
                          })
                        }
                        title="Explain this MCQ with AI Tutor"
                        className="inline-flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 text-[11px] font-medium text-cyan-200 transition hover:bg-cyan-500/20"
                      >
                        <Sparkles className="h-3 w-3 text-cyan-300" />
                        Ask AI
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const showCorrect = submitted && optIdx === q.correctIndex;
                    const showWrong = submitted && isPicked && optIdx !== q.correctIndex;

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setSelected((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition ${
                          showCorrect
                            ? 'border-emerald-500/70 bg-emerald-500/15 text-emerald-200'
                            : showWrong
                            ? 'border-rose-500/70 bg-rose-500/15 text-rose-200'
                            : isPicked
                            ? 'border-cyan-400 bg-cyan-500/15 text-cyan-100'
                            : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:bg-slate-800/70'
                        }`}
                      >
                        <span>{renderInlineCode(opt)}</span>
                        {showCorrect && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        )}
                        {showWrong && (
                          <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div
                    className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
                      isCorrect
                        ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-200'
                        : 'border-amber-500/30 bg-amber-950/30 text-amber-200'
                    }`}
                  >
                    <strong>Explanation:</strong> {renderInlineCode(q.explanation)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="font-mono text-xs text-slate-400">
            {submitted
              ? `Result: ${correctCount} / ${questions.length} correct`
              : `Answered: ${answeredCount} / ${questions.length}`}
          </div>

          <div className="flex items-center gap-2">
            {submitted ? (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry Quiz
              </button>
            ) : (
              <button
                type="button"
                disabled={answeredCount === 0}
                onClick={handleSubmit}
                className="rounded-xl bg-violet-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Check Answers ({answeredCount}/{questions.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* PART B: Real-World & Job Interview Q&A (Click to Reveal) */}
      {interviewQAs.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-cyan-400" />
              <div>
                <h3 className="text-sm font-bold text-white">
                  Real-World &amp; Interview Questions ({interviewQAs.length})
                </h3>
                <p className="text-[11px] text-slate-400">
                  Pehle khud jawab socho, phir click karke senior-level answer aur logic check karo
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const allOpen = interviewQAs.every((item) => revealedIds[item.id]);
                if (allOpen) {
                  setRevealedIds({});
                } else {
                  const next: Record<string, boolean> = {};
                  interviewQAs.forEach((item) => {
                    next[item.id] = true;
                  });
                  setRevealedIds(next);
                }
              }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
            >
              {interviewQAs.every((item) => revealedIds[item.id])
                ? 'Hide All Answers'
                : 'Reveal All Answers'}
            </button>
          </div>

          <div className="space-y-3">
            {interviewQAs.map((qa, idx) => {
              const isOpen = Boolean(revealedIds[qa.id]);
              const tagMeta = TAG_STYLE[qa.tag];
              const Icon = tagMeta.icon;
              return (
                <div
                  key={qa.id}
                  className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/75"
                >
                  <div className="flex w-full items-start justify-between gap-3 p-4 transition hover:bg-slate-900/60">
                    <button
                      type="button"
                      onClick={() => toggleReveal(qa.id)}
                      className="min-w-0 flex-1 space-y-1.5 text-left"
                    >
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${tagMeta.badge}`}
                      >
                        <Icon className="h-3 w-3" />
                        {qa.tag}
                      </span>
                      <div className="text-sm font-semibold text-white">
                        <span className="mr-1.5 font-mono text-cyan-400">#{idx + 1}</span>
                        {renderInlineCode(qa.question)}
                      </div>
                    </button>
                    <div className="mt-1 flex shrink-0 items-center gap-1.5">
                      {onAskAi && (
                        <button
                          type="button"
                          onClick={() =>
                            onAskAi({
                              id: qa.id,
                              kind: 'interview',
                              question: qa.question,
                              answer: qa.answer,
                              tag: qa.tag,
                              chapterId,
                              chapterCode,
                              chapterTitle,
                            })
                          }
                          title="Understand & practice this Interview Q&A with AI Tutor"
                          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-200 transition hover:bg-cyan-500/20"
                        >
                          <Sparkles className="h-3 w-3 text-cyan-300" />
                          Ask AI
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleReveal(qa.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-slate-600"
                      >
                        {isOpen ? 'Hide' : 'Show Answer'}
                        {isOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-slate-800 bg-emerald-950/20 px-4 py-3 text-xs leading-relaxed text-emerald-100">
                      {renderInlineCode(qa.answer)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
