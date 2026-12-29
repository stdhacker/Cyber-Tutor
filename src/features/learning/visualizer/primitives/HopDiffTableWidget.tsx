import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { CuratedTopicSpec, HopDiffTableConfig } from '../../../../types/learning';
import { PredictGate } from '../shared/PredictGate';
import { VisualizerShell } from '../shared/VisualizerShell';

interface Props {
  spec: CuratedTopicSpec;
  config: HopDiffTableConfig;
  onClose: () => void;
  onRecordPredict?: (res: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

export function HopDiffTableWidget({ spec, config, onClose, onRecordPredict }: Props) {
  const [activeHopIdx, setActiveHopIdx] = useState(0);
  const rows = config.rows;
  const active = rows[Math.min(activeHopIdx, rows.length - 1)];

  return (
    <VisualizerShell
      title={spec.title}
      objective={spec.objective}
      difficulty={spec.difficulty}
      primitive="hop-diff-table"
      anchorRule={spec.anchorRule || 'Amber cells = Header fields rewritten at this hop (L2 MAC & TTL change; L3 IP stays end-to-end unless NAT)'}
      keyInsight={active ? `${active.hop} (${active.role}): ${active.note}` : ''}
      onReset={() => setActiveHopIdx(0)}
      onClose={onClose}
      onKeyStepPrev={() => setActiveHopIdx((i) => Math.max(0, i - 1))}
      onKeyStepNext={() => setActiveHopIdx((i) => Math.min(rows.length - 1, i + 1))}
      predictGateNode={
        config.predictGate ? (
          <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
        ) : undefined
      }
      controls={
        <div className="flex items-center justify-between gap-2 w-full">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={activeHopIdx === 0}
              onClick={() => setActiveHopIdx((i) => Math.max(0, i - 1))}
              className="visualizer-panel inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev Hop
            </button>
            <button
              type="button"
              disabled={activeHopIdx >= rows.length - 1}
              onClick={() => setActiveHopIdx((i) => Math.min(rows.length - 1, i + 1))}
              className="visualizer-panel inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] disabled:opacity-40"
            >
              Next Hop
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <span className="font-mono text-[11px] visualizer-muted">
            Hop {activeHopIdx + 1} / {rows.length}
          </span>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left font-mono text-[11px]">
          <thead>
            <tr className="border-b visualizer-muted text-[10px] uppercase" style={{ borderColor: 'var(--viz-border)' }}>
              <th className="py-2 pr-3">Hop / Role</th>
              <th className="py-2 pr-3">Src MAC</th>
              <th className="py-2 pr-3">Dst MAC</th>
              <th className="py-2 pr-3">Src IP</th>
              <th className="py-2 pr-3">Dst IP</th>
              <th className="py-2">TTL</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => {
              const cur = idx === activeHopIdx;
              const cellStyle = (field: HopDiffTableConfig['rows'][0]['changedFields'][number]) =>
                r.changedFields.includes(field)
                  ? { color: 'var(--viz-warn)', fontWeight: 700 as const }
                  : {};
              return (
                <tr
                  key={r.hop}
                  onClick={() => setActiveHopIdx(idx)}
                  className="cursor-pointer border-b transition"
                  style={{
                    borderColor: 'var(--viz-border)',
                    backgroundColor: cur ? 'var(--viz-surface-alt)' : 'transparent',
                    opacity: idx <= activeHopIdx ? 1 : 0.45,
                  }}
                >
                  <td className="py-2 pr-3 font-sans font-semibold">
                    {r.hop} <span className="block font-mono text-[10px] visualizer-muted">{r.role}</span>
                  </td>
                  <td className="py-2 pr-3" style={cellStyle('srcMac')}>{r.srcMac}</td>
                  <td className="py-2 pr-3" style={cellStyle('dstMac')}>{r.dstMac}</td>
                  <td className="py-2 pr-3" style={cellStyle('srcIp')}>{r.srcIp}</td>
                  <td className="py-2 pr-3" style={cellStyle('dstIp')}>{r.dstIp}</td>
                  <td className="py-2" style={cellStyle('ttl')}>{r.ttl}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </VisualizerShell>
  );
}
