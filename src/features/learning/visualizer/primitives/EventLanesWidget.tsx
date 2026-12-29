import { CheckCircle2, Link2, Terminal } from 'lucide-react';
import { useState } from 'react';
import type { CuratedTopicSpec, EventLanesConfig } from '../../../../types/learning';
import { PredictGate } from '../shared/PredictGate';
import { VisualizerShell } from '../shared/VisualizerShell';

interface Props {
  spec: CuratedTopicSpec;
  config: EventLanesConfig;
  onClose: () => void;
  onRecordPredict?: (res: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

export function EventLanesWidget({ spec, config, onClose, onRecordPredict }: Props) {
  const [selectedKey, setSelectedKey] = useState<string | null>(
    config.records[0]?.correlationKey ?? null
  );
  const [splStageIdx, setSplStageIdx] = useState(0);
  const [flowbitSet, setFlowbitSet] = useState(false);
  const [scanIdx, setScanIdx] = useState(0);

  const handleReset = () => {
    setSelectedKey(config.records[0]?.correlationKey ?? null);
    setSplStageIdx(0);
    setFlowbitSet(false);
    setScanIdx(0);
  };

  if (config.mode === 'scan-matrix' && config.scanMatrixModes?.length) {
    const mode = config.scanMatrixModes[Math.min(scanIdx, config.scanMatrixModes.length - 1)];
    const hitSet = new Set(mode.hits);
    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="event-lanes"
        anchorRule="Horizontal Sweep = 1 port across MANY hosts (column highlight) | Vertical Scan = MANY ports on 1 host (row highlight)"
        keyInsight={mode.summary}
        onReset={handleReset}
        onClose={onClose}
        predictGateNode={
          config.predictGate ? (
            <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
          ) : undefined
        }
        controls={
          <div className="flex flex-wrap gap-1.5">
            {config.scanMatrixModes.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setScanIdx(idx)}
                className="visualizer-panel rounded border px-2.5 py-1 text-[11px] font-medium"
                style={{
                  borderColor: idx === scanIdx ? 'var(--viz-accent)' : 'var(--viz-border)',
                  color: idx === scanIdx ? 'var(--viz-accent)' : 'var(--viz-text)',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse font-mono text-[11px]">
            <thead>
              <tr className="visualizer-muted text-[10px]">
                <th className="py-1.5 pr-3 text-left">Target Host \ Port</th>
                {mode.ports.map((pt) => (
                  <th key={pt} className="px-2 py-1.5 text-center">:{pt}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mode.hosts.map((host) => (
                <tr key={host} className="border-t" style={{ borderColor: 'var(--viz-border)' }}>
                  <td className="py-2 pr-3 font-semibold">{host}</td>
                  {mode.ports.map((pt) => {
                    const hit = hitSet.has(`${host}|${pt}`);
                    return (
                      <td key={pt} className="p-1 text-center">
                        <span
                          className="inline-block w-full rounded py-1 text-[10px] font-bold"
                          style={{
                            backgroundColor: hit ? 'rgba(218,119,119,0.28)' : 'var(--viz-surface-alt)',
                            color: hit ? 'var(--viz-bad)' : 'var(--viz-muted)',
                            border: `1px solid ${hit ? 'var(--viz-bad)' : 'var(--viz-border)'}`,
                          }}
                        >
                          {hit ? 'SYN' : '—'}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </VisualizerShell>
    );
  }

  if (config.mode === 'spl-pipeline' && config.splStages) {
    const stages = config.splStages;
    const cur = stages[Math.min(splStageIdx, stages.length - 1)];

    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="event-lanes"
        anchorRule="Splunk: stats aggregates across millions of index rows fast | join truncates at 50k subsearch rows and hides unmatched events!"
        keyInsight={cur.note}
        onReset={handleReset}
        onClose={onClose}
        predictGateNode={
          config.predictGate ? (
            <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
          ) : undefined
        }
        controls={
          <div className="flex flex-wrap gap-1.5 w-full">
            {stages.map((st, idx) => (
              <button
                key={st.pipe}
                type="button"
                onClick={() => setSplStageIdx(idx)}
                className="visualizer-panel inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[10px]"
                style={{
                  borderColor: idx === splStageIdx ? 'var(--viz-accent)' : 'var(--viz-border)',
                  color: idx === splStageIdx ? 'var(--viz-accent)' : 'var(--viz-text)',
                }}
              >
                <Terminal className="h-3 w-3" />
                Stage {idx + 1}: {st.pipe.slice(0, 26)}
              </button>
            ))}
          </div>
        }
      >
        <div className="space-y-3">
          <div className="visualizer-panel-alt flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-xs">
            <span>{cur.pipe}</span>
            <span style={{ color: cur.rowsOut === 0 ? 'var(--viz-bad)' : 'var(--viz-good)' }}>
              Rows Output: {cur.rowsOut}
            </span>
          </div>
          <div className="space-y-1.5 font-mono text-[11px]">
            {cur.preview.map((row) => (
              <div key={row} className="visualizer-panel rounded border px-3 py-2">
                {row}
              </div>
            ))}
          </div>
        </div>
      </VisualizerShell>
    );
  }

  if (config.mode === 'flowbits' && config.flowbitRules) {
    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="event-lanes"
        anchorRule="Suricata flowbits pass hidden state across packets inside the SAME flow without firing false alarms on Step 1 alone"
        keyInsight={
          flowbitSet
            ? 'Rule 1 silently tagged flowbit `pdf_downloaded` -> when Rule 2 sees matching follow-up behavior, HIGH-CONFIDENCE alert fires!'
            : 'Click "1. Match Rule 1 (noalert)" first — notice Rule 2 does NOT fire unless the prerequisite flowbit state exists!'
        }
        onReset={handleReset}
        onClose={onClose}
        controls={
          <button
            type="button"
            onClick={() => setFlowbitSet((f) => !f)}
            className="visualizer-panel rounded border px-3 py-1 font-mono text-[11px] font-semibold"
            style={{
              borderColor: flowbitSet ? 'var(--viz-good)' : 'var(--viz-accent)',
              color: flowbitSet ? 'var(--viz-good)' : 'var(--viz-accent)',
            }}
          >
            {flowbitSet ? '✓ Flowbit Tag Set (Disable)' : '1. Trigger Rule 1: flowbits:set,pdf_downloaded; noalert;'}
          </button>
        }
      >
        <div className="space-y-2">
          {config.flowbitRules.map((r, idx) => {
            const active = idx === 0 ? flowbitSet : flowbitSet;
            return (
              <div
                key={r.id}
                className="visualizer-panel flex items-center justify-between rounded-lg border px-3 py-2.5 text-xs"
                style={{
                  borderColor: active ? 'var(--viz-good)' : 'var(--viz-border)',
                }}
              >
                <div>
                  <div className="font-mono font-bold">{r.name}</div>
                  <div className="visualizer-muted text-[11px]">{r.description}</div>
                </div>
                <span
                  className="font-mono text-[10px] font-semibold rounded px-2 py-0.5"
                  style={{
                    color: active ? 'var(--viz-good)' : 'var(--viz-muted)',
                    backgroundColor: 'var(--viz-surface-alt)',
                  }}
                >
                  {idx === 0 ? (flowbitSet ? 'STATE SET (Silent)' : 'Waiting') : flowbitSet ? 'ALERT FIRED!' : 'Suppressed'}
                </span>
              </div>
            );
          })}
        </div>
      </VisualizerShell>
    );
  }

  // Default: Multi-Lane Log Correlation / Zeek UID Pivot / Attribution Chain
  const uniqueKeys = Array.from(new Set(config.records.map((r) => r.correlationKey)));

  return (
    <VisualizerShell
      title={spec.title}
      objective={spec.objective}
      difficulty={spec.difficulty}
      primitive="event-lanes"
      anchorRule={spec.anchorRule || 'Click any UID / Correlation Key to isolate connected events across separate sensor logs'}
      keyInsight={
        selectedKey
          ? `Correlating key "${selectedKey}": ${config.records.filter((r) => r.correlationKey === selectedKey).length} linked events across ${config.lanes.length} log sources — unrelated background noise dimmed.`
          : 'Click any row or correlation pill to pivot across logs.'
      }
      onReset={handleReset}
      onClose={onClose}
      predictGateNode={
        config.predictGate ? (
          <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
        ) : undefined
      }
      controls={
        <div className="flex flex-wrap items-center gap-1.5 w-full">
          <span className="inline-flex items-center gap-1 text-[11px] visualizer-muted mr-1">
            <Link2 className="h-3 w-3" /> Pivot Key:
          </span>
          {uniqueKeys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setSelectedKey((prev) => (prev === k ? null : k))}
              className="visualizer-panel rounded border px-2 py-0.5 font-mono text-[10px] font-semibold"
              style={{
                borderColor: selectedKey === k ? 'var(--viz-accent)' : 'var(--viz-border)',
                color: selectedKey === k ? 'var(--viz-accent)' : 'var(--viz-text)',
              }}
            >
              {k}
            </button>
          ))}
        </div>
      }
    >
      <div className="grid gap-2.5 md:grid-cols-2">
        {config.lanes.map((lane) => {
          const laneRows = config.records.filter((r) => r.lane === lane);
          return (
            <div key={lane} className="visualizer-panel rounded-lg border p-2.5 space-y-1.5">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider visualizer-muted">
                {lane}
              </div>
              {laneRows.map((rec) => {
                const isMatch = selectedKey === null || rec.correlationKey === selectedKey;
                const isFocused = selectedKey !== null && rec.correlationKey === selectedKey;
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => setSelectedKey(rec.correlationKey)}
                    className="visualizer-panel-alt w-full rounded border px-2.5 py-2 text-left text-[11px] transition"
                    style={{
                      opacity: isMatch ? 1 : 0.35,
                      borderColor:
                        isFocused && rec.suspicious
                          ? 'var(--viz-bad)'
                          : isFocused
                          ? 'var(--viz-accent)'
                          : 'var(--viz-border)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                      <span>{rec.time}</span>
                      <span className="inline-flex items-center gap-1" style={{ color: rec.suspicious ? 'var(--viz-bad)' : 'var(--viz-good)' }}>
                        {isFocused && <CheckCircle2 className="h-2.5 w-2.5" />}
                        {rec.correlationKey}
                      </span>
                    </div>
                    <div className="mt-1 font-medium leading-snug">{rec.summary}</div>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </VisualizerShell>
  );
}
