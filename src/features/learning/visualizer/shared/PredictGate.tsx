import { CheckCircle2, HelpCircle, SkipForward, XCircle } from 'lucide-react';
import { useState } from 'react';
import type { PredictGateQuestion, RecallConfidence } from '../../../../types/learning';

interface PredictGateProps {
  gate: PredictGateQuestion;
  onAttempt?: (result: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

export function PredictGate({ gate, onAttempt }: PredictGateProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [confidence, setConfidence] = useState<RecallConfidence>('somewhat');
  const [skipped, setSkipped] = useState(false);

  if (skipped) {
    return (
      <div className="flex items-center justify-between text-[11px] visualizer-muted">
        <span>Predict check skipped.</span>
        <button
          type="button"
          onClick={() => setSkipped(false)}
          className="underline hover:opacity-80"
        >
          Show Predict Check
        </button>
      </div>
    );
  }

  const submitted = selectedIdx !== null;
  const isCorrect = submitted && selectedIdx === gate.correctIndex;

  const choose = (idx: number) => {
    if (submitted) return;
    setSelectedIdx(idx);
    onAttempt?.({
      gateId: gate.id,
      selectedAnswer: gate.options[idx],
      correctAnswer: gate.options[gate.correctIndex],
      isCorrect: idx === gate.correctIndex,
      why: gate.why,
    });
  };

  return (
    <div data-testid={`predict-gate-${gate.id}`} className="space-y-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold">
          <HelpCircle className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--viz-accent)' }} />
          <span>{gate.triggerLabel || 'Predict Before Revealing'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {!submitted && (
            <div className="hidden sm:inline-flex items-center gap-1 text-[10px] visualizer-muted">
              <span>Confidence:</span>
              {(['guess', 'somewhat', 'sure'] as RecallConfidence[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setConfidence(c)}
                  className="rounded border px-1.5 py-0.5 capitalize transition"
                  style={{
                    borderColor: confidence === c ? 'var(--viz-accent)' : 'var(--viz-border)',
                    color: confidence === c ? 'var(--viz-accent)' : 'var(--viz-muted)',
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          {!submitted && (
            <button
              type="button"
              onClick={() => setSkipped(true)}
              className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] visualizer-muted hover:opacity-80"
              style={{ borderColor: 'var(--viz-border)' }}
            >
              <SkipForward className="h-2.5 w-2.5" />
              Skip
            </button>
          )}
        </div>
      </div>

      <div className="font-medium leading-snug">{gate.prompt}</div>

      <div className="grid gap-1.5 sm:grid-cols-2">
        {gate.options.map((opt, idx) => {
          const isPicked = selectedIdx === idx;
          const isRightOpt = idx === gate.correctIndex;
          let border = 'var(--viz-border)';
          let bg = 'var(--viz-surface-alt)';

          if (submitted) {
            if (isRightOpt) {
              border = 'var(--viz-good)';
              bg = 'rgba(105, 185, 154, 0.14)';
            } else if (isPicked) {
              border = 'var(--viz-bad)';
              bg = 'rgba(218, 119, 119, 0.14)';
            }
          }

          return (
            <button
              key={opt}
              type="button"
              disabled={submitted}
              onClick={() => choose(idx)}
              className="flex items-start gap-2 rounded-lg border px-3 py-2 text-left text-[11px] transition disabled:cursor-default"
              style={{ borderColor: border, backgroundColor: bg }}
            >
              <span className="font-mono text-[10px] visualizer-muted">
                {String.fromCharCode(65 + idx)}.
              </span>
              <span className="flex-1 leading-snug">{opt}</span>
            </button>
          );
        })}
      </div>

      {submitted && (
        <div
          className="flex items-start justify-between gap-2 rounded-lg border px-3 py-2 text-[11px] leading-relaxed"
          style={{
            borderColor: isCorrect ? 'var(--viz-good)' : 'var(--viz-bad)',
            backgroundColor: isCorrect
              ? 'rgba(105, 185, 154, 0.12)'
              : 'rgba(218, 119, 119, 0.12)',
          }}
        >
          <div className="flex items-start gap-2">
            {isCorrect ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--viz-good)' }} />
            ) : (
              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--viz-bad)' }} />
            )}
            <div>
              <strong>{isCorrect ? 'Right prediction' : 'Not quite — check why'}</strong>
              {!isCorrect && confidence === 'sure' ? ' (Watch out for this trap)' : ''}:{' '}
              {gate.why}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedIdx(null)}
            className="shrink-0 underline text-[10px] visualizer-muted"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
