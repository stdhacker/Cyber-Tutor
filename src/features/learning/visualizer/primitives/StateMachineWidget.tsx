import { AlertTriangle, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CuratedTopicSpec, StateMachineConfig } from '../../../../types/learning';
import { PredictGate } from '../shared/PredictGate';
import { VisualizerShell } from '../shared/VisualizerShell';

interface Props {
  spec: CuratedTopicSpec;
  config: StateMachineConfig;
  onClose: () => void;
  onRecordPredict?: (res: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

export function StateMachineWidget({ spec, config, onClose, onRecordPredict }: Props) {
  // Congestion Window State
  const [initCwnd, setInitCwnd] = useState(config.initialCwnd ?? 2);
  const [ssthresh, setSsthresh] = useState(config.ssthresh ?? 16);
  const [lossRound, setLossRound] = useState<number | null>(8);

  // FSM State
  const defaultStates = config.states || [
    { id: 'CLOSED', label: 'CLOSED', summary: 'No socket connected.' },
    { id: 'LISTEN', label: 'LISTEN', summary: 'Server bound and waiting for SYN.' },
    { id: 'SYN_RCVD', label: 'SYN_RCVD', summary: 'SYN received, SYN-ACK sent.' },
    { id: 'ESTABLISHED', label: 'ESTABLISHED', summary: 'Handshake complete; bidirectional stream open.' },
    { id: 'TIME_WAIT', label: 'TIME_WAIT', summary: 'Wait 2xMSL after final ACK before reuse.' },
  ];
  const defaultTransitions = config.transitions || [
    { from: 'CLOSED', event: 'Server listen()', to: 'LISTEN', reason: 'Server binds port and waits.' },
    { from: 'LISTEN', event: 'Recv SYN -> Send SYN-ACK', to: 'SYN_RCVD', reason: 'Half-open entry placed in SYN backlog.' },
    { from: 'SYN_RCVD', event: 'Recv final ACK', to: 'ESTABLISHED', reason: 'Connection active.' },
    { from: 'ESTABLISHED', event: 'Close FIN / ACK', to: 'TIME_WAIT', reason: 'Ensures delayed duplicate segments expire cleanly.' },
    { from: 'TIME_WAIT', event: '2*MSL Timer Expires', to: 'CLOSED', reason: 'Port safely released back to kernel.' },
  ];
  const [curStateId, setCurStateId] = useState(config.initialState || defaultStates[0].id);
  const [fsmMessage, setFsmMessage] = useState('Click an event button below to trigger a valid or invalid transition.');
  const [fsmBadTry, setFsmBadTry] = useState(false);

  const handleReset = () => {
    setInitCwnd(config.initialCwnd ?? 2);
    setSsthresh(config.ssthresh ?? 16);
    setLossRound(8);
    setCurStateId(config.initialState || defaultStates[0].id);
    setFsmMessage('State reset to initial node.');
    setFsmBadTry(false);
  };

  const cwndSeries = useMemo(() => {
    const pts: { rtt: number; cwnd: number; phase: 'Slow Start' | 'Avoidance' | 'Loss Drop'; threshold: number }[] = [];
    let w = initCwnd;
    let th = ssthresh;
    for (let r = 1; r <= 16; r++) {
      if (lossRound !== null && r === lossRound) {
        th = Math.max(2, Math.floor(w / 2));
        w = Math.max(1, th); // Fast Recovery Reno style
        pts.push({ rtt: r, cwnd: w, phase: 'Loss Drop', threshold: th });
      } else if (w < th) {
        pts.push({ rtt: r, cwnd: w, phase: 'Slow Start', threshold: th });
        w = Math.min(36, w * 2);
      } else {
        pts.push({ rtt: r, cwnd: w, phase: 'Avoidance', threshold: th });
        w = Math.min(36, w + 1);
      }
    }
    return pts;
  }, [initCwnd, ssthresh, lossRound]);

  if (config.mode === 'cwnd-sawtooth') {
    const maxVal = 36;
    const svgPts = cwndSeries
      .map((p, idx) => {
        const x = 35 + (idx / 15) * 530;
        const y = 180 - (p.cwnd / maxVal) * 145;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="state-machine"
        anchorRule="Slow Start doubles cwnd per RTT until ssthresh -> Congestion Avoidance (+1/RTT) -> Packet Loss cuts cwnd in half"
        keyInsight={
          lossRound
            ? `Packet loss at RTT ${lossRound} halves ssthresh & cwnd, switching from exponential growth to careful linear +1 RTT recovery.`
            : 'With zero packet loss, Slow Start doubles exponentially (2->4->8->16) until hitting ssthresh, then climbs linearly (+1/RTT).'
        }
        onReset={handleReset}
        onClose={onClose}
        predictGateNode={
          config.predictGate ? (
            <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
          ) : undefined
        }
        controls={
          <div className="flex flex-wrap items-center gap-3 w-full">
            <label className="flex items-center gap-2 text-xs">
              <span className="visualizer-muted">ssthresh:</span>
              <input
                type="range"
                min={6}
                max={28}
                step={2}
                value={ssthresh}
                onChange={(e) => setSsthresh(Number(e.target.value))}
                className="w-28 accent-blue-500"
              />
              <span className="font-mono font-bold">{ssthresh}</span>
            </label>
            <button
              type="button"
              onClick={() => setLossRound((r) => (r === null ? 8 : null))}
              className="visualizer-panel inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium"
              style={{
                borderColor: lossRound !== null ? 'var(--viz-bad)' : 'var(--viz-border)',
                color: lossRound !== null ? 'var(--viz-bad)' : 'var(--viz-text)',
              }}
            >
              <AlertTriangle className="h-3 w-3" />
              {lossRound !== null ? `Loss Injected @ RTT ${lossRound}` : 'Inject Packet Loss @ RTT 8'}
            </button>
          </div>
        }
        inspector={
          <div className="space-y-2 text-xs">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider visualizer-muted flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5" />
              Phases Observed
            </div>
            <div className="space-y-1.5">
              <div className="visualizer-panel-alt rounded border p-2">
                <div className="font-semibold">1. Slow Start (cwnd &lt; ssthresh)</div>
                <div className="visualizer-muted text-[11px]">Doubles window every clean RTT to probe pipe capacity quickly.</div>
              </div>
              <div className="visualizer-panel-alt rounded border p-2">
                <div className="font-semibold">2. Congestion Avoidance</div>
                <div className="visualizer-muted text-[11px]">Linear +1 MSS per RTT above ssthresh to avoid overflowing router queues.</div>
              </div>
              <div className="visualizer-panel-alt rounded border p-2">
                <div className="font-semibold">3. Loss Reaction (Sawtooth)</div>
                <div className="visualizer-muted text-[11px]">Packet loss = congestion signal -&gt; cuts throughput in half cleanly.</div>
              </div>
            </div>
          </div>
        }
      >
        <div className="visualizer-panel rounded-lg border p-2">
          <svg viewBox="0 0 590 210" className="w-full h-auto">
            {/* Axes */}
            <line x1="35" y1="20" x2="35" y2="180" stroke="rgba(148,163,184,0.35)" strokeWidth="1" />
            <line x1="35" y1="180" x2="575" y2="180" stroke="rgba(148,163,184,0.35)" strokeWidth="1" />
            {/* ssthresh dashed line */}
            <line
              x1="35"
              y1={180 - (ssthresh / maxVal) * 145}
              x2="575"
              y2={180 - (ssthresh / maxVal) * 145}
              stroke="var(--viz-warn)"
              strokeDasharray="5 4"
              strokeWidth="1.2"
            />
            <text
              x="44"
              y={175 - (ssthresh / maxVal) * 145}
              fill="var(--viz-warn)"
              fontSize="9.5"
              fontFamily="monospace"
            >
              ssthresh = {ssthresh} MSS
            </text>
            {/* Polyline */}
            <polyline fill="none" stroke="var(--viz-accent)" strokeWidth="2.4" points={svgPts} />
            {cwndSeries.map((p, idx) => {
              const x = 35 + (idx / 15) * 530;
              const y = 180 - (p.cwnd / maxVal) * 145;
              const col = p.phase === 'Loss Drop' ? 'var(--viz-bad)' : 'var(--viz-accent)';
              return (
                <g key={p.rtt}>
                  <circle cx={x} cy={y} r={p.phase === 'Loss Drop' ? 5 : 3.2} fill={col} />
                  <text x={x} y="196" textAnchor="middle" fill="var(--viz-muted)" fontSize="9" fontFamily="monospace">
                    {p.rtt}
                  </text>
                </g>
              );
            })}
            <text x="570" y="207" textAnchor="end" fill="var(--viz-muted)" fontSize="9" fontFamily="monospace">
              Round-Trip Time (RTT) -&gt;
            </text>
          </svg>
        </div>
      </VisualizerShell>
    );
  }

  // Interactive Protocol State Machine
  const curNode = defaultStates.find((s) => s.id === curStateId) ?? defaultStates[0];
  const triggerEvent = (eventName: string) => {
    const match = defaultTransitions.find((t) => t.from === curStateId && t.event === eventName);
    if (match) {
      setCurStateId(match.to);
      setFsmBadTry(false);
      setFsmMessage(`${match.from} -> ${match.to}: ${match.reason}`);
    } else {
      setFsmBadTry(true);
      setFsmMessage(`Illegal transition! Cannot trigger "${eventName}" while currently in ${curStateId}.`);
    }
  };

  const uniqueEvents = Array.from(new Set(defaultTransitions.map((t) => t.event)));

  return (
    <VisualizerShell
      title={spec.title}
      objective={spec.objective}
      difficulty={spec.difficulty}
      primitive="state-machine"
      anchorRule={spec.anchorRule || 'Protocols strictly remember state — invalid out-of-order events are ignored or reset'}
      keyInsight={fsmMessage}
      onReset={handleReset}
      onClose={onClose}
      controls={
        <div className="flex flex-wrap gap-1.5 w-full">
          {uniqueEvents.map((ev) => (
            <button
              key={ev}
              type="button"
              onClick={() => triggerEvent(ev)}
              className="visualizer-panel rounded border px-2.5 py-1 font-mono text-[10px] hover:opacity-85"
            >
              {ev}
            </button>
          ))}
        </div>
      }
      inspector={
        <div className="space-y-2 text-xs">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider visualizer-muted">
            Current State
          </div>
          <div
            className="rounded border px-3 py-2 font-mono text-sm font-bold"
            style={{
              borderColor: fsmBadTry ? 'var(--viz-bad)' : 'var(--viz-accent)',
              color: fsmBadTry ? 'var(--viz-bad)' : 'var(--viz-accent)',
            }}
          >
            {curNode.label}
          </div>
          <p className="leading-relaxed visualizer-muted">{curNode.summary}</p>
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        {defaultStates.map((st, idx) => {
          const active = st.id === curStateId;
          return (
            <div key={st.id} className="flex items-center gap-2">
              <div
                className="visualizer-panel rounded-lg border px-3 py-2 text-center transition"
                style={{
                  borderColor: active ? 'var(--viz-accent)' : 'var(--viz-border)',
                  backgroundColor: active ? 'rgba(102,169,232,0.18)' : 'var(--viz-surface-alt)',
                }}
              >
                <div className="font-mono text-xs font-bold">{st.label}</div>
              </div>
              {idx < defaultStates.length - 1 && (
                <span className="font-mono text-xs visualizer-muted">-&gt;</span>
              )}
            </div>
          );
        })}
      </div>
    </VisualizerShell>
  );
}
