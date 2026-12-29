import { ArrowDown, ArrowUp, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { CuratedTopicSpec, FirewallRuleSpec, RuleFunnelConfig } from '../../../../types/learning';
import { evaluateAclTrace } from '../../simulators/packetMath';
import { PredictGate } from '../shared/PredictGate';
import { VisualizerShell } from '../shared/VisualizerShell';

interface Props {
  spec: CuratedTopicSpec;
  config: RuleFunnelConfig;
  onClose: () => void;
  onRecordPredict?: (res: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

export function RuleFunnelWidget({ spec, config, onClose, onRecordPredict }: Props) {
  const defaultRules: FirewallRuleSpec[] = config.rules || [
    { id: 'R1', action: 'DENY', proto: 'TCP', src: '10.0.50.0/24', dstPort: '22', note: 'Block Guest SSH' },
    { id: 'R2', action: 'ALLOW', proto: 'TCP', src: 'ANY', dstPort: '443', note: 'Allow HTTPS Web' },
    { id: 'R3', action: 'ALLOW', proto: 'TCP', src: '192.168.10.0/24', dstPort: '22', note: 'Admin SSH' },
    { id: 'R4', action: 'ALLOW', proto: 'ANY', src: 'ANY', dstPort: 'ANY', note: 'Broad Allow (Ordering Trap!)' },
  ];

  const [rules, setRules] = useState<FirewallRuleSpec[]>(defaultRules);
  const [testPkt, setTestPkt] = useState<{ proto: 'TCP' | 'UDP' | 'ICMP'; src: string; dstPort: string }>(
    config.testPacket || { proto: 'TCP', src: '10.0.50.14', dstPort: '22' }
  );

  // SG vs NACL Two-Door State
  const [naclAllowOutboundEph, setNaclAllowOutboundEph] = useState(
    config.naclReturnRulePresent ?? true
  );
  const [selectedHookId, setSelectedHookId] = useState(
    config.hookPathChoices?.[0]?.id || 'local-in'
  );

  const handleReset = () => {
    setRules(defaultRules);
    setTestPkt(config.testPacket || { proto: 'TCP', src: '10.0.50.14', dstPort: '22' });
    setNaclAllowOutboundEph(config.naclReturnRulePresent ?? true);
    setSelectedHookId(config.hookPathChoices?.[0]?.id || 'local-in');
  };

  if (config.mode === 'sg-vs-nacl') {
    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="rule-funnel"
        anchorRule="Security Group = Stateful (auto-allows return) | NACL = Stateless (needs explicit outbound 1024–65535)"
        keyInsight={
          naclAllowOutboundEph
            ? 'Inbound TCP:443 succeeds on BOTH. Notice NACL only passes the reply because Outbound Ephemeral (1024–65535) is explicitly allowed.'
            : 'NACL BROKEN! Outbound ephemeral rule removed -> client SYN arrives at EC2, EC2 sends SYN-ACK reply, and STATELESS NACL drops the return packet!'
        }
        onReset={handleReset}
        onClose={onClose}
        predictGateNode={
          config.predictGate ? (
            <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
          ) : undefined
        }
        controls={
          <div className="flex items-center justify-between gap-2 w-full">
            <button
              type="button"
              onClick={() => setNaclAllowOutboundEph((v) => !v)}
              className="visualizer-panel rounded-md border px-3 py-1 text-[11px] font-semibold"
              style={{
                borderColor: naclAllowOutboundEph ? 'var(--viz-good)' : 'var(--viz-bad)',
                color: naclAllowOutboundEph ? 'var(--viz-good)' : 'var(--viz-bad)',
              }}
            >
              {naclAllowOutboundEph
                ? '✓ NACL Outbound Ephemeral (1024–65535): ALLOW'
                : '✕ NACL Outbound Ephemeral: REMOVED'}
            </button>
            <span className="font-mono text-[10px] visualizer-muted">
              Flow: Client:54120 -&gt; Web:443 -&gt; Return to Client:54120
            </span>
          </div>
        }
      >
        <div className="grid gap-3 md:grid-cols-2">
          {/* Door 1: Security Group */}
          <div className="visualizer-panel rounded-lg border p-3.5 space-y-2.5" style={{ borderColor: 'var(--viz-good)' }}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Security Group (Instance Level)</span>
              <span className="rounded px-1.5 py-0.5 font-mono text-[10px]" style={{ backgroundColor: 'rgba(105,185,154,0.16)', color: 'var(--viz-good)' }}>
                STATEFUL
              </span>
            </div>
            <div className="visualizer-panel-alt rounded border p-2 font-mono text-[11px] space-y-1">
              <div>Inbound: Allow TCP 443 from 0.0.0.0/0 -&gt; HIT</div>
              <div style={{ color: 'var(--viz-good)' }}>
                Outbound Reply (Port 54120): AUTO-ALLOWED via Conntrack!
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--viz-good)' }}>
              <ShieldCheck className="h-4 w-4" />
              Session Succeeds
            </div>
          </div>

          {/* Door 2: Network ACL */}
          <div
            className="visualizer-panel rounded-lg border p-3.5 space-y-2.5"
            style={{ borderColor: naclAllowOutboundEph ? 'var(--viz-good)' : 'var(--viz-bad)' }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Network ACL (Subnet Level)</span>
              <span className="rounded px-1.5 py-0.5 font-mono text-[10px]" style={{ backgroundColor: 'rgba(216,167,92,0.16)', color: 'var(--viz-warn)' }}>
                STATELESS
              </span>
            </div>
            <div className="visualizer-panel-alt rounded border p-2 font-mono text-[11px] space-y-1">
              <div>Rule 100 Inbound: Allow TCP 443 -&gt; PASS</div>
              <div style={{ color: naclAllowOutboundEph ? 'var(--viz-good)' : 'var(--viz-bad)' }}>
                {naclAllowOutboundEph
                  ? 'Rule 100 Outbound: Allow TCP 1024–65535 -> PASS'
                  : 'Outbound Match: IMPLICIT DENY (*) -> DROPS SYN-ACK!'}
              </div>
            </div>
            <div
              className="flex items-center gap-1.5 text-xs font-semibold"
              style={{ color: naclAllowOutboundEph ? 'var(--viz-good)' : 'var(--viz-bad)' }}
            >
              {naclAllowOutboundEph ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
              {naclAllowOutboundEph ? 'Session Succeeds' : 'Timeout (Asymmetric Stateless Drop!)'}
            </div>
          </div>
        </div>
      </VisualizerShell>
    );
  }

  if (config.mode === 'netfilter-hooks') {
    const choices = config.hookPathChoices || [
      {
        id: 'local-in',
        label: 'Inbound to Host (SSH 22)',
        chain: ['PREROUTING', 'Routing Decision', 'INPUT', 'Local Socket'],
        explanation: 'Packets destined for a local IP traverse PREROUTING then INPUT — they NEVER touch FORWARD.',
      },
      {
        id: 'forward',
        label: 'Routed Through Host (Gateway)',
        chain: ['PREROUTING', 'Routing Decision', 'FORWARD', 'POSTROUTING'],
        explanation: 'Transit packets destined for another subnet bypass INPUT/OUTPUT and are filtered in FORWARD.',
      },
      {
        id: 'local-out',
        label: 'Outbound From Host (curl)',
        chain: ['Local Socket', 'OUTPUT', 'POSTROUTING'],
        explanation: 'Locally generated processes leave via OUTPUT -> SNAT/Masquerade happens in POSTROUTING.',
      },
    ];
    const activeChoice = choices.find((c) => c.id === selectedHookId) ?? choices[0];

    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="rule-funnel"
        anchorRule="Host Inbound = PREROUTING->INPUT | Transit = PREROUTING->FORWARD->POSTROUTING | Out = OUTPUT->POSTROUTING"
        keyInsight={activeChoice.explanation}
        onReset={handleReset}
        onClose={onClose}
        controls={
          <div className="flex flex-wrap gap-1.5">
            {choices.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedHookId(c.id)}
                className="visualizer-panel rounded border px-2.5 py-1 text-[11px] font-medium"
                style={{
                  borderColor: c.id === activeChoice.id ? 'var(--viz-accent)' : 'var(--viz-border)',
                  color: c.id === activeChoice.id ? 'var(--viz-accent)' : 'var(--viz-text)',
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-2 py-2">
          {activeChoice.chain.map((hook, idx) => (
            <div key={hook} className="flex items-center gap-2">
              <div
                className="visualizer-panel rounded-lg border px-3 py-2 font-mono text-xs font-bold"
                style={{ borderColor: 'var(--viz-accent)', backgroundColor: 'rgba(102,169,232,0.14)' }}
              >
                {hook}
              </div>
              {idx < activeChoice.chain.length - 1 && (
                <span className="font-mono text-xs visualizer-muted">-&gt;</span>
              )}
            </div>
          ))}
        </div>
      </VisualizerShell>
    );
  }

  // Ordered ACL Rule Trace + Drag/Move Ordering Trap
  const moveRule = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= rules.length) return;
    const next = [...rules];
    const tmp = next[idx];
    next[idx] = next[target];
    next[target] = tmp;
    setRules(next);
  };

  const trace = evaluateAclTrace(rules, testPkt);

  return (
    <VisualizerShell
      title={spec.title}
      objective={spec.objective}
      difficulty={spec.difficulty}
      primitive="rule-funnel"
      anchorRule="Top-Down, First-Match Wins + Implicit Deny Any at Bottom"
      keyInsight={`Packet (${testPkt.proto} ${testPkt.src} -> port ${testPkt.dstPort}) stops at ${trace.matchedRuleId}: Final Verdict = ${trace.finalVerdict}. Move R4 ("ALLOW ANY") up to see how broad rules accidentally shadow DENY rules!`}
      onReset={handleReset}
      onClose={onClose}
      predictGateNode={
        config.predictGate ? (
          <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
        ) : undefined
      }
      controls={
        <div className="flex flex-wrap items-center gap-2 w-full">
          <span className="visualizer-muted text-[11px]">Test Packet:</span>
          {(config.testPackets || [
            { label: 'Guest SSH (10.0.50.14:22)', pkt: { proto: 'TCP' as const, src: '10.0.50.14', dstPort: '22' } },
            { label: 'Admin SSH (192.168.10.5:22)', pkt: { proto: 'TCP' as const, src: '192.168.10.5', dstPort: '22' } },
            { label: 'Public Web (:443)', pkt: { proto: 'TCP' as const, src: '203.0.113.8', dstPort: '443' } },
            { label: 'Unknown (:3389)', pkt: { proto: 'TCP' as const, src: '10.0.50.14', dstPort: '3389' } },
          ]).map((item) => {
            const active =
              testPkt.src === item.pkt.src && testPkt.dstPort === item.pkt.dstPort;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setTestPkt(item.pkt)}
                className="visualizer-panel rounded border px-2 py-1 font-mono text-[10px]"
                style={{
                  borderColor: active ? 'var(--viz-accent)' : 'var(--viz-border)',
                  color: active ? 'var(--viz-accent)' : 'var(--viz-text)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      }
      inspector={
        <div className="space-y-2 text-xs">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider visualizer-muted">
            Evaluation Verdict
          </div>
          <div
            className="rounded-lg border px-3 py-2 font-mono text-sm font-bold"
            style={{
              borderColor: trace.finalVerdict === 'ALLOW' ? 'var(--viz-good)' : 'var(--viz-bad)',
              color: trace.finalVerdict === 'ALLOW' ? 'var(--viz-good)' : 'var(--viz-bad)',
              backgroundColor:
                trace.finalVerdict === 'ALLOW'
                  ? 'rgba(105,185,154,0.12)'
                  : 'rgba(218,119,119,0.12)',
            }}
          >
            {trace.finalVerdict} ({trace.matchedRuleId})
          </div>
          <p className="visualizer-muted text-[11px] leading-relaxed">
            Use the ↑ / ↓ buttons beside any rule to test rule-order shadowing traps.
          </p>
        </div>
      }
    >
      <div className="space-y-1.5">
        {rules.map((r, idx) => {
          const st = trace.steps[idx]?.status;
          const borderCol =
            st === 'HIT'
              ? r.action === 'ALLOW'
                ? 'var(--viz-good)'
                : 'var(--viz-bad)'
              : 'var(--viz-border)';
          return (
            <div
              key={r.id}
              className="visualizer-panel flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition"
              style={{
                borderColor: borderCol,
                opacity: st === 'SHADOWED' ? 0.45 : 1,
                backgroundColor: st === 'HIT' ? 'var(--viz-surface-alt)' : 'var(--viz-surface)',
              }}
            >
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="visualizer-muted w-6">#{idx + 1}</span>
                <span
                  className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                  style={{
                    color: r.action === 'ALLOW' ? 'var(--viz-good)' : 'var(--viz-bad)',
                    backgroundColor: 'var(--viz-surface-alt)',
                  }}
                >
                  {r.action}
                </span>
                <span>
                  {r.proto} {r.src} -&gt; {r.dstPort}
                </span>
                <span className="visualizer-muted hidden sm:inline">({r.note})</span>
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className="font-mono text-[10px] font-bold mr-1"
                  style={{
                    color:
                      st === 'HIT'
                        ? r.action === 'ALLOW'
                          ? 'var(--viz-good)'
                          : 'var(--viz-bad)'
                        : 'var(--viz-muted)',
                  }}
                >
                  {st === 'HIT' ? '● MATCH (STOP)' : st === 'SHADOWED' ? 'SKIPPED' : 'MISS'}
                </span>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveRule(idx, -1)}
                  title="Move Rule Up"
                  className="visualizer-panel-alt rounded border p-1 disabled:opacity-35"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  disabled={idx === rules.length - 1}
                  onClick={() => moveRule(idx, 1)}
                  title="Move Rule Down"
                  className="visualizer-panel-alt rounded border p-1 disabled:opacity-35"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}

        {/* Implicit Deny Footer */}
        <div
          className="visualizer-panel flex items-center justify-between rounded-lg border border-dashed px-3 py-1.5 font-mono text-[11px]"
          style={{
            borderColor: trace.matchedRuleId === 'IMPLICIT_DENY' ? 'var(--viz-bad)' : 'var(--viz-border)',
            color: trace.matchedRuleId === 'IMPLICIT_DENY' ? 'var(--viz-bad)' : 'var(--viz-muted)',
          }}
        >
          <span>IMPLICIT DENY ANY ANY (Hidden Bottom Default)</span>
          <span>{trace.matchedRuleId === 'IMPLICIT_DENY' ? '● MATCH (DROPPED)' : 'Fallback'}</span>
        </div>
      </div>
    </VisualizerShell>
  );
}
