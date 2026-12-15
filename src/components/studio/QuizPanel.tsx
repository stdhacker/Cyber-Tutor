import { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../../types/studio';

function renderQuizInline(text: string) {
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

interface QuizPanelProps {
  chapterId: string;
  questions: QuizQuestion[];
  savedScore?: { correct: number; total: number };
  onComplete: (chapterId: string, correct: number, total: number) => void;
}

export function QuizPanel({
  chapterId,
  questions,
  savedScore,
  onComplete,
}: QuizPanelProps) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-sm text-slate-400">
        Practice drill questions for this chapter are available inside the linked interactive workbench above.
      </div>
    );
  }

  const answeredCount = Object.keys(selected).length;
  const correctCount = questions.reduce(
    (acc, q) => (selected[q.id] === q.correctIndex ? acc + 1 : acc),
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

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <HelpCircle className="h-4 w-4 text-cyan-400" />
            Practical Knowledge Check
          </div>
          <p className="text-xs text-slate-400">
            Verify understanding from the book &amp; workbench before marking this module mastered.
          </p>
        </div>
        {savedScore && (
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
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
                  {renderQuizInline(q.question)}
                </p>
                {q.bookRef && (
                  <span className="shrink-0 rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                    {q.bookRef}
                  </span>
                )}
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
                      <span>{opt}</span>
                      {showCorrect && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                      {showWrong && <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />}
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
                  <strong>Explanation:</strong> {renderQuizInline(q.explanation)}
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
          {submitted && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retry Drill
            </button>
          )}
          <button
            type="button"
            disabled={submitted || answeredCount < questions.length}
            onClick={handleSubmit}
            className="rounded-lg bg-cyan-500 px-4 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Check Answers
          </button>
        </div>
      </div>
    </div>
  );
}
