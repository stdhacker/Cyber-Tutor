import { Lightbulb, RotateCcw, X } from 'lucide-react';
import { useEffect } from 'react';
import type { VisualizerPrimitive } from '../../../../types/learning';

interface VisualizerShellProps {
  title: string;
  objective: string;
  difficulty: 'Learn' | 'Explore' | 'Analyst';
  primitive: VisualizerPrimitive;
  keyInsight: string;
  anchorRule?: string;
  onReset: () => void;
  onClose: () => void;
  onKeyStepPrev?: () => void;
  onKeyStepNext?: () => void;
  onKeyTogglePlay?: () => void;
  controls?: React.ReactNode;
  inspector?: React.ReactNode;
  predictGateNode?: React.ReactNode;
  children: React.ReactNode;
}

const PRIMITIVE_LABEL: Record<VisualizerPrimitive, string> = {
  'bit-strip': 'Bit & Address Lab',
  'byte-map': 'Frame & Byte Map',
  'sequence-ladder': 'Protocol Timeline',
  'state-machine': 'State & Window Lab',
  'table-walker': 'Lookup Table Walker',
  'rule-funnel': 'Policy Rule Evaluator',
  'link-fail-graph': 'Topology & Path Graph',
  'split-compare': 'Normal vs Attack Split',
  'slider-gauge': 'Signal & Telemetry Meter',
  'hop-diff-table': 'Hop Diff Inspector',
  'event-lanes': 'SOC Log Pivot',
};

export function VisualizerShell({
  title,
  objective,
  difficulty,
  primitive,
  keyInsight,
  anchorRule,
  onReset,
  onClose,
  onKeyStepPrev,
  onKeyStepNext,
  onKeyTogglePlay,
  controls,
  inspector,
  predictGateNode,
  children,
}: VisualizerShellProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        onReset();
      } else if (e.key === 'ArrowRight' && onKeyStepNext) {
        e.preventDefault();
        onKeyStepNext();
      } else if (e.key === 'ArrowLeft' && onKeyStepPrev) {
        e.preventDefault();
        onKeyStepPrev();
      } else if (e.key === ' ' && onKeyTogglePlay) {
        e.preventDefault();
        onKeyTogglePlay();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onReset, onKeyStepNext, onKeyStepPrev, onKeyTogglePlay]);

  return (
    <section
      data-testid="visualizer-shell"
      aria-label={title}
      className="visualizer-shell overflow-hidden rounded-xl border shadow-lg"
    >
      {/* Clean Focused Header (Zero Topic-Switcher Chrome) */}
      <div className="visualizer-panel flex flex-wrap items-start justify-between gap-3 border-b px-4 py-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
              style={{
                borderColor: 'var(--viz-border)',
                backgroundColor: 'var(--viz-surface-alt)',
                color: 'var(--viz-accent)',
              }}
            >
              {PRIMITIVE_LABEL[primitive]}
            </span>
            <span
              className="rounded border px-1.5 py-0.5 font-mono text-[10px]"
              style={{
                borderColor: 'var(--viz-border)',
                color: 'var(--viz-muted)',
              }}
            >
              {difficulty}
            </span>
          </div>
          <h4 className="text-[15px] font-semibold leading-snug">{title}</h4>
          <p className="visualizer-muted text-xs leading-relaxed">{objective}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            data-testid="viz-reset-btn"
            onClick={onReset}
            title="Reset simulation (R)"
            className="visualizer-panel-alt inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition hover:opacity-85"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            data-testid="viz-close-btn"
            onClick={onClose}
            aria-label="Close topic visualization"
            title="Close visual (Esc)"
            className="visualizer-panel-alt inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition hover:opacity-85"
          >
            <X className="h-3.5 w-3.5" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Main Stage (~68% Canvas / ~32% Context Inspector on Desktop) */}
      <div
        className={`grid grid-cols-1 ${
          inspector ? 'lg:grid-cols-[1fr_300px]' : ''
        }`}
      >
        <div className="p-4 space-y-3 overflow-x-auto">{children}</div>
        {inspector && (
          <aside className="visualizer-panel border-t lg:border-t-0 lg:border-l p-4 space-y-3 text-xs">
            {inspector}
          </aside>
        )}
      </div>

      {/* Optional Compact Control Strip (Max ~3 Controls) */}
      {controls && (
        <div className="visualizer-panel-alt flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs">
          {controls}
        </div>
      )}

      {/* Optional Predict-Before-Reveal Gate */}
      {predictGateNode && (
        <div className="visualizer-panel border-t px-4 py-3">{predictGateNode}</div>
      )}

      {/* Dynamic Causal Key Insight Footer */}
      <div className="visualizer-panel flex flex-wrap items-start justify-between gap-3 border-t px-4 py-3 text-xs">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <Lightbulb
            className="mt-0.5 h-4 w-4 shrink-0"
            style={{ color: 'var(--viz-warn)' }}
          />
          <div className="space-y-0.5 leading-relaxed">
            <span className="font-semibold" style={{ color: 'var(--viz-warn)' }}>
              Dhyan Do:{' '}
            </span>
            <span>{keyInsight}</span>
          </div>
        </div>
        {anchorRule && (
          <div
            className="rounded-md border px-2.5 py-1 font-mono text-[10px]"
            style={{
              borderColor: 'var(--viz-border)',
              backgroundColor: 'var(--viz-surface-alt)',
              color: 'var(--viz-muted)',
            }}
          >
            Anchor: {anchorRule}
          </div>
        )}
      </div>
    </section>
  );
}
