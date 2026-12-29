import { AlertTriangle, CheckCircle2, WifiOff } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CuratedTopicSpec, LinkFailGraphConfig } from '../../../../types/learning';
import { PredictGate } from '../shared/PredictGate';
import { VisualizerShell } from '../shared/VisualizerShell';

interface Props {
  spec: CuratedTopicSpec;
  config: LinkFailGraphConfig;
  onClose: () => void;
  onRecordPredict?: (res: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

function findLowestCostPath(
  edges: LinkFailGraphConfig['edges'],
  brokenIds: Set<string>,
  srcId: string,
  dstId: string
): { reachable: boolean; edgeIds: Set<string>; nodeIds: Set<string>; totalCost: number } {
  const dist = new Map<string, number>([[srcId, 0]]);
  const prevNode = new Map<string, string>();
  const prevEdge = new Map<string, string>();
  const visited = new Set<string>();

  const allNodes = new Set<string>([srcId, dstId]);
  for (const e of edges) {
    allNodes.add(e.from);
    allNodes.add(e.to);
  }

  for (let i = 0; i < allNodes.size; i++) {
    let u: string | null = null;
    let best = Infinity;
    for (const id of allNodes) {
      if (!visited.has(id) && (dist.get(id) ?? Infinity) < best) {
        best = dist.get(id) ?? Infinity;
        u = id;
      }
    }
    if (!u) break;
    visited.add(u);
    if (u === dstId) break;

    for (const e of edges) {
      if (brokenIds.has(e.id) || e.stpState === 'BLK') continue;
      const nb = e.from === u ? e.to : e.to === u ? e.from : null;
      if (!nb) continue;
      const alt = best + e.cost;
      if (alt < (dist.get(nb) ?? Infinity)) {
        dist.set(nb, alt);
        prevNode.set(nb, u);
        prevEdge.set(nb, e.id);
      }
    }
  }

  if (!dist.has(dstId)) {
    return { reachable: false, edgeIds: new Set(), nodeIds: new Set([srcId]), totalCost: 0 };
  }

  const edgeIds = new Set<string>();
  const nodeIds = new Set<string>();
  let cur: string | undefined = dstId;
  while (cur) {
    nodeIds.add(cur);
    const eId = prevEdge.get(cur);
    if (eId) edgeIds.add(eId);
    cur = prevNode.get(cur);
  }
  return {
    reachable: true,
    edgeIds,
    nodeIds,
    totalCost: dist.get(dstId) ?? 0,
  };
}

export function LinkFailGraphWidget({ spec, config, onClose, onRecordPredict }: Props) {
  const [presetId, setPresetId] = useState<string>('normal');

  const activePreset = config.faultPresets.find((p) => p.id === presetId) ?? null;
  const brokenSet = useMemo(
    () => new Set(activePreset?.brokenEdgeIds ?? []),
    [activePreset]
  );

  const pathResult = useMemo(
    () => findLowestCostPath(config.edges, brokenSet, config.srcNodeId, config.dstNodeId),
    [config.edges, brokenSet, config.srcNodeId, config.dstNodeId]
  );

  const nodeMap = useMemo(
    () => new Map(config.nodes.map((n) => [n.id, n])),
    [config.nodes]
  );

  const handleReset = () => setPresetId('normal');

  const insight = activePreset
    ? activePreset.insight
    : pathResult.reachable
    ? `Healthy shortest path active (total path cost ${pathResult.totalCost}). Trigger a fault toggle to observe rerouting vs outage.`
    : 'No reachable path between source and destination!';

  return (
    <VisualizerShell
      title={spec.title}
      objective={spec.objective}
      difficulty={spec.difficulty}
      primitive="link-fail-graph"
      anchorRule={spec.anchorRule}
      keyInsight={insight}
      onReset={handleReset}
      onClose={onClose}
      predictGateNode={
        config.predictGate ? (
          <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
        ) : undefined
      }
      controls={
        <div className="flex flex-wrap gap-1.5 w-full">
          <button
            type="button"
            onClick={() => setPresetId('normal')}
            className="visualizer-panel rounded border px-2.5 py-1 text-[11px] font-medium"
            style={{
              borderColor: presetId === 'normal' ? 'var(--viz-good)' : 'var(--viz-border)',
              color: presetId === 'normal' ? 'var(--viz-good)' : 'var(--viz-text)',
            }}
          >
            Normal Healthy Path
          </button>
          {config.faultPresets.map((fp) => {
            const active = presetId === fp.id;
            return (
              <button
                key={fp.id}
                type="button"
                onClick={() => setPresetId(fp.id)}
                className="visualizer-panel inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-medium"
                style={{
                  borderColor: active
                    ? fp.blockedOrDropped
                      ? 'var(--viz-bad)'
                      : 'var(--viz-warn)'
                    : 'var(--viz-border)',
                  color: active
                    ? fp.blockedOrDropped
                      ? 'var(--viz-bad)'
                      : 'var(--viz-warn)'
                    : 'var(--viz-text)',
                }}
              >
                <WifiOff className="h-3 w-3" />
                {fp.label}
              </button>
            );
          })}
        </div>
      }
      inspector={
        <div className="space-y-2 text-xs">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider visualizer-muted">
            Path Status
          </div>
          <div
            className="flex items-center gap-2 rounded-lg border p-2.5 font-semibold"
            style={{
              borderColor:
                pathResult.reachable && !activePreset?.blockedOrDropped
                  ? 'var(--viz-good)'
                  : 'var(--viz-bad)',
              color:
                pathResult.reachable && !activePreset?.blockedOrDropped
                  ? 'var(--viz-good)'
                  : 'var(--viz-bad)',
            }}
          >
            {pathResult.reachable && !activePreset?.blockedOrDropped ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>
              {activePreset?.hijackBanner
                ? activePreset.hijackBanner
                : pathResult.reachable
                ? `Connected (Cost ${pathResult.totalCost})`
                : 'Disconnected / Outage'}
            </span>
          </div>
        </div>
      }
    >
      <div className="visualizer-panel rounded-lg border p-2">
        <svg viewBox="0 0 640 240" className="w-full h-auto">
          {config.edges.map((e) => {
            const a = nodeMap.get(e.from);
            const b = nodeMap.get(e.to);
            if (!a || !b) return null;
            const isBroken = brokenSet.has(e.id);
            const onPath = pathResult.edgeIds.has(e.id);
            const col = isBroken
              ? 'var(--viz-bad)'
              : e.stpState === 'BLK'
              ? 'var(--viz-warn)'
              : onPath
              ? 'var(--viz-good)'
              : 'rgba(148,163,184,0.35)';

            return (
              <g key={e.id}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={col}
                  strokeWidth={onPath || isBroken ? 2.6 : 1.5}
                  strokeDasharray={isBroken || e.stpState === 'BLK' ? '5 4' : undefined}
                />
                {e.label && (
                  <text
                    x={(a.x + b.x) / 2}
                    y={(a.y + b.y) / 2 - 6}
                    textAnchor="middle"
                    fill={col}
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {isBroken ? 'DOWN' : e.stpState === 'BLK' ? 'STP BLK' : e.label}
                  </text>
                )}
              </g>
            );
          })}

          {config.nodes.map((n) => {
            const onPath = pathResult.nodeIds.has(n.id);
            const stroke =
              n.role === 'attacker'
                ? 'var(--viz-bad)'
                : onPath
                ? 'var(--viz-accent)'
                : 'var(--viz-border)';
            return (
              <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                <rect
                  x="-48"
                  y="-22"
                  width="96"
                  height="44"
                  rx="8"
                  fill="var(--viz-surface-alt)"
                  stroke={stroke}
                  strokeWidth={onPath ? 2 : 1.2}
                />
                <text x="0" y="-2" textAnchor="middle" fill="var(--viz-text)" fontSize="10.5" fontWeight="700">
                  {n.label}
                </text>
                {n.sublabel && (
                  <text x="0" y="12" textAnchor="middle" fill="var(--viz-muted)" fontSize="8.5" fontFamily="monospace">
                    {n.sublabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </VisualizerShell>
  );
}
