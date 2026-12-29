import { AlertTriangle, ChevronLeft, ChevronRight, Eye, Pause, Play, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CuratedTopicSpec, SequenceLadderConfig } from '../../../../types/learning';
import { PredictGate } from '../shared/PredictGate';
import { VisualizerShell } from '../shared/VisualizerShell';

interface Props {
  spec: CuratedTopicSpec;
  config: SequenceLadderConfig;
  onClose: () => void;
  onRecordPredict?: (res: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

export function SequenceLadderWidget({ spec, config, onClose, onRecordPredict }: Props) {
  const [stepIdx, setStepIdx] = useState(1); // 1..messages.length
  const [playing, setPlaying] = useState(false);
  const [droppedStep, setDroppedStep] = useState<number | null>(null);
  const [observerMode, setObserverMode] = useState(false);

  const total = config.messages.length;
  const activeMsg = config.messages[Math.min(Math.max(0, stepIdx - 1), total - 1)];

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= total) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => window.clearInterval(t);
  }, [playing, total]);

  const handleReset = () => {
    setPlaying(false);
    setStepIdx(1);
    setDroppedStep(null);
    setObserverMode(false);
  };

  const actorIndex = (name: string) => Math.max(0, config.actors.indexOf(name));

  const insight =
    droppedStep !== null
      ? config.messages.find((m) => m.stepNo === droppedStep)?.dropOutcome ||
        `Packet #${droppedStep} dropped! Sender RTO timer expires and retransmits with exponential backoff.`
      : observerMode && activeMsg?.observerView
      ? `On-Path Observer View: ${activeMsg.observerView}`
      : activeMsg?.insight || '';

  return (
    <VisualizerShell
      title={spec.title}
      objective={spec.objective}
      difficulty={spec.difficulty}
      primitive="sequence-ladder"
      anchorRule={spec.anchorRule}
      keyInsight={insight}
      onReset={handleReset}
      onClose={onClose}
      onKeyStepPrev={() => {
        setPlaying(false);
        setStepIdx((s) => Math.max(1, s - 1));
      }}
      onKeyStepNext={() => {
        setPlaying(false);
        setStepIdx((s) => Math.min(total, s + 1));
      }}
      onKeyTogglePlay={() => setPlaying((p) => !p)}
      predictGateNode={
        config.predictGate ? (
          <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
        ) : undefined
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={stepIdx <= 1}
              onClick={() => {
                setPlaying(false);
                setStepIdx((s) => Math.max(1, s - 1));
              }}
              className="visualizer-panel inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (stepIdx >= total) setStepIdx(1);
                setPlaying((p) => !p);
              }}
              className="visualizer-panel inline-flex items-center gap-1 rounded border px-3 py-1 text-[11px] font-semibold"
              style={{ borderColor: 'var(--viz-accent)', color: 'var(--viz-accent)' }}
            >
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {playing ? 'Pause' : stepIdx >= total ? 'Replay' : 'Play'}
            </button>
            <button
              type="button"
              disabled={stepIdx >= total}
              onClick={() => {
                setPlaying(false);
                setStepIdx((s) => Math.min(total, s + 1));
              }}
              className="visualizer-panel inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {config.supportsDrop && activeMsg?.droppable !== false && (
              <button
                type="button"
                onClick={() =>
                  setDroppedStep((prev) => (prev === activeMsg.stepNo ? null : activeMsg.stepNo))
                }
                className="visualizer-panel inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px]"
                style={{
                  borderColor: droppedStep === activeMsg?.stepNo ? 'var(--viz-bad)' : 'var(--viz-border)',
                  color: droppedStep === activeMsg?.stepNo ? 'var(--viz-bad)' : 'var(--viz-text)',
                }}
              >
                <WifiOff className="h-3 w-3" />
                {droppedStep === activeMsg?.stepNo ? 'Restore Packet' : `Drop Step ${activeMsg?.stepNo}`}
              </button>
            )}
            {config.supportsObserverToggle && (
              <button
                type="button"
                onClick={() => setObserverMode((o) => !o)}
                className="visualizer-panel inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px]"
                style={{
                  borderColor: observerMode ? 'var(--viz-warn)' : 'var(--viz-border)',
                  color: observerMode ? 'var(--viz-warn)' : 'var(--viz-text)',
                }}
              >
                <Eye className="h-3 w-3" />
                {observerMode ? 'Observer View' : 'Endpoint View'}
              </button>
            )}
            <span className="font-mono text-[11px] visualizer-muted">
              {stepIdx} / {total}
            </span>
          </div>
        </div>
      }
      inspector={
        activeMsg ? (
          <div className="space-y-2.5 text-xs">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider visualizer-muted">
              Step {activeMsg.stepNo} Details
            </div>
            <div className="font-semibold">{activeMsg.label}</div>
            {activeMsg.meta && (
              <div className="visualizer-panel-alt rounded border px-2 py-1 font-mono text-[11px]">
                {activeMsg.meta}
              </div>
            )}
            <p className="leading-relaxed">{activeMsg.detail}</p>
            {droppedStep === activeMsg.stepNo && (
              <div
                className="flex items-start gap-2 rounded border p-2 text-[11px]"
                style={{ borderColor: 'var(--viz-bad)', backgroundColor: 'rgba(218,119,119,0.12)' }}
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: 'var(--viz-bad)' }} />
                <span>{activeMsg.dropOutcome || 'Packet dropped -> sender retries after RTO timer.'}</span>
              </div>
            )}
          </div>
        ) : undefined
      }
    >
      {/* Clean Actor Swimlanes */}
      <div className="space-y-3 min-w-[420px]">
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${config.actors.length}, minmax(0, 1fr))` }}
        >
          {config.actors.map((actor) => {
            const st = activeMsg?.actorStates?.[actor];
            return (
              <div key={actor} className="visualizer-panel rounded-lg border px-2.5 py-2 text-center">
                <div className="text-xs font-bold">{actor}</div>
                {st && (
                  <div className="mt-1 inline-block rounded px-1.5 py-0.5 font-mono text-[9px] visualizer-panel-alt border">
                    {st}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Step Message Rows */}
        <div className="space-y-2">
          {config.messages.map((msg) => {
            const reached = msg.stepNo <= stepIdx;
            const current = msg.stepNo === stepIdx;
            const isDropped = droppedStep === msg.stepNo;
            const fromI = actorIndex(msg.from);
            const toI = actorIndex(msg.to);
            const leftToRight = toI >= fromI;

            const toneVar =
              isDropped || msg.tone === 'red'
                ? 'var(--viz-bad)'
                : msg.tone === 'green'
                ? 'var(--viz-good)'
                : msg.tone === 'amber'
                ? 'var(--viz-warn)'
                : 'var(--viz-accent)';

            return (
              <button
                key={msg.stepNo}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStepIdx(msg.stepNo);
                }}
                className="visualizer-panel flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition"
                style={{
                  opacity: reached ? 1 : 0.42,
                  borderColor: current ? toneVar : 'var(--viz-border)',
                  backgroundColor: current ? 'var(--viz-surface-alt)' : 'var(--viz-surface)',
                }}
              >
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold"
                  style={{ border: `1px solid ${toneVar}`, color: toneVar }}
                >
                  {msg.stepNo}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                    <span>
                      {msg.from} {leftToRight ? '───▶' : '◀───'} {msg.to}
                    </span>
                    <span className="font-mono text-[11px]" style={{ color: toneVar }}>
                      {isDropped
                        ? '✕ DROPPED ON WIRE'
                        : observerMode && msg.observerView
                        ? msg.observerView
                        : msg.label}
                    </span>
                  </div>
                  {msg.meta && (
                    <div className="mt-0.5 font-mono text-[10px] visualizer-muted truncate">
                      {msg.meta}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </VisualizerShell>
  );
}
