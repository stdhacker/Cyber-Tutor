import {
  Bot,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { InterviewQA, PinnedQuestion, QuizQuestion } from '../../types/studio';

type QuestionCategory = 'all' | 'concept' | 'cli' | 'triage';

function classifyQuestion(q: QuizQuestion): Exclude<QuestionCategory, 'all'> {
  const ref = `${q.bookRef ?? ''} ${q.question}`.toLowerCase();
  if (/cli|syntax|command|output|shortcut|trace|specifier/.test(ref)) return 'cli';
  if (/security|troubleshoot|scenario|real-world|interview|attack|cve|breach|vuln|audit/.test(ref)) return 'triage';
  return 'concept';
}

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
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={i}
          className="mx-0.5 rounded border border-white/10 bg-zinc-800 px-1.5 py-0.5 font-mono text-[11px] text-zinc-100"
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
  const [category, setCategory] = useState<QuestionCategory>('all');
  const [retryMissedIds, setRetryMissedIds] = useState<string[] | null>(null);

  useEffect(() => {
    setSelected({});
    setSubmitted(false);
    setRevealedIds({});
    setCategory('all');
    setRetryMissedIds(null);
  }, [chapterId]);

  const categoryCounts = useMemo(() => {
    const counts = { all: questions.length, concept: 0, cli: 0, triage: 0 };
    for (const q of questions) counts[classifyQuestion(q)] += 1;
    return counts;
  }, [questions]);

  const displayedQuestions = useMemo(() => {
    const base = retryMissedIds
      ? questions.filter((q) => retryMissedIds.includes(q.id))
      : questions;
    if (category === 'all') return base;
    return base.filter((q) => classifyQuestion(q) === category);
  }, [questions, retryMissedIds, category]);

  const answeredCount = displayedQuestions.filter((q) => selected[q.id] !== undefined).length;
  const correctCount = displayedQuestions.reduce(
    (acc, q) => acc + (selected[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const missedQuestions = displayedQuestions.filter(
    (q) => selected[q.id] !== q.correctIndex
  );

  const handleSubmit = () => {
    setSubmitted(true);
    const totalCorrectAll = questions.reduce(
      (acc, q) => acc + (selected[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    if (!retryMissedIds && category === 'all') {
      onComplete(chapterId, totalCorrectAll, questions.length);
    } else if (retryMissedIds) {
      onComplete(chapterId, totalCorrectAll, questions.length);
    }
  };

  const handleReset = () => {
    setSelected({});
    setSubmitted(false);
    setRetryMissedIds(null);
  };

  const handleRetryMissed = () => {
    const wrongIds = missedQuestions.map((q) => q.id);
    if (wrongIds.length === 0) return;
    setSelected((prev) => {
      const next = { ...prev };
      for (const id of wrongIds) delete next[id];
      return next;
    });
    setCategory('all');
    setRetryMissedIds(wrongIds);
    setSubmitted(false);
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* PART A: Topic & Real-World MCQ Quiz */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-zinc-300" />
            <div>
              <h3 className="text-sm font-bold text-white">
                Practice Quiz — Real-World &amp; Exam Check ({questions.length} Questions)
              </h3>
              <p className="text-[11px] text-zinc-400">
                Conceptual, CLI syntax, troubleshooting, and interview-style MCQs
              </p>
            </div>
          </div>

          {savedScore && (
            <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-mono text-xs text-emerald-300">
              Best Score: {savedScore.correct}/{savedScore.total}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', `All (${categoryCounts.all})`],
                ['concept', `Conceptual (${categoryCounts.concept})`],
                ['cli', `CLI & Syntax (${categoryCounts.cli})`],
                ['triage', `Security & Triage (${categoryCounts.triage})`],
              ] as const
            )
              .filter(([k]) => k === 'all' || categoryCounts[k] > 0)
              .map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                    category === key
                      ? 'border-white bg-zinc-800 text-white'
                      : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {label}
                </button>
              ))}
          </div>

          {retryMissedIds && (
            <div className="flex items-center gap-2 text-[11px] font-mono text-amber-300">
              <span>Retrying {retryMissedIds.length} missed</span>
              <button
                type="button"
                onClick={handleReset}
                className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-zinc-300 hover:text-white"
              >
                Show All
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {displayedQuestions.map((q, idx) => {
            const picked = selected[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4"
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-zinc-100">
                    <span className="mr-2 font-mono text-zinc-400">Q{idx + 1}.</span>
                    {renderInlineCode(q.question)}
                  </p>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {q.bookRef && (
                      <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-zinc-300">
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
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-200 transition hover:border-zinc-500 hover:text-white"
                      >
                        <Bot className="h-3 w-3 text-zinc-300" />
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
                            ? 'border-white bg-zinc-800 text-white'
                            : 'border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-zinc-700 hover:text-white'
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
              ? `Result: ${correctCount} / ${displayedQuestions.length} correct`
              : `Answered: ${answeredCount} / ${displayedQuestions.length}`}
          </div>

          <div className="flex items-center gap-2">
            {submitted ? (
              <>
                {missedQuestions.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRetryMissed}
                    className="btn-primary-mono inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Retry Missed Only ({missedQuestions.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-500 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry Full Quiz
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={answeredCount === 0}
                onClick={handleSubmit}
                className="btn-primary-mono rounded-lg px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
              >
                Check Answers ({answeredCount}/{displayedQuestions.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* PART B: Real-World & Job Interview Q&A (Click to Reveal) */}
      {interviewQAs.length > 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-zinc-300" />
              <div>
                <h3 className="text-sm font-bold text-white">
                  Real-World &amp; Interview Questions ({interviewQAs.length})
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Reason through each scenario first, then reveal the reference engineering answer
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
              const tagMeta = TAG_STYLE[qa.tag] ?? TAG_STYLE.Interview;
              const Icon = tagMeta.icon;
              return (
                <div
                  key={qa.id}
                  className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/75"
                >
                  <div className="flex w-full items-start justify-between gap-3 p-4 transition hover:bg-zinc-900/60">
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
                        <span className="mr-1.5 font-mono text-zinc-400">#{idx + 1}</span>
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
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-zinc-500 hover:text-white"
                        >
                          <Bot className="h-3 w-3 text-zinc-300" />
                          Ask AI
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleReveal(qa.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-zinc-500"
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
