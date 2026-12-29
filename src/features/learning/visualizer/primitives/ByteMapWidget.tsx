import { AlertOctagon, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { useState } from 'react';
import type { ByteMapConfig, CuratedTopicSpec } from '../../../../types/learning';
import { computeIpv4Fragments } from '../../simulators/packetMath';
import { PredictGate } from '../shared/PredictGate';
import { VisualizerShell } from '../shared/VisualizerShell';

interface Props {
  spec: CuratedTopicSpec;
  config: ByteMapConfig;
  onClose: () => void;
  onRecordPredict?: (res: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

const TCP_FLAG_SPECS = [
  { bit: 'URG', desc: 'Urgent pointer significant (rare)' },
  { bit: 'ACK', desc: 'Acknowledgment number valid' },
  { bit: 'PSH', desc: 'Flush buffer immediately to app' },
  { bit: 'RST', desc: 'Hard reset / closed port abort' },
  { bit: 'SYN', desc: 'Synchronize initial sequence number' },
  { bit: 'FIN', desc: 'Clean graceful finish (no more data)' },
] as const;

export function ByteMapWidget({ spec, config, onClose, onRecordPredict }: Props) {
  const [selectedFieldId, setSelectedFieldId] = useState(config.fields[0]?.id ?? '');
  const [mtu, setMtu] = useState(config.mtuDefault ?? 1500);
  const [payloadSize, setPayloadSize] = useState(config.payloadDefault ?? 3000);
  const [dfBit, setDfBit] = useState(Boolean(config.dfDefault));
  const [onionHop, setOnionHop] = useState(3); // 0..6 for encapsulation -> decapsulation
  const [flags, setFlags] = useState<Record<string, boolean>>({
    URG: false,
    ACK: false,
    PSH: false,
    RST: false,
    SYN: true,
    FIN: false,
  });

  const handleReset = () => {
    setSelectedFieldId(config.fields[0]?.id ?? '');
    setMtu(config.mtuDefault ?? 1500);
    setPayloadSize(config.payloadDefault ?? 3000);
    setDfBit(Boolean(config.dfDefault));
    setOnionHop(3);
    setFlags({ URG: false, ACK: false, PSH: false, RST: false, SYN: true, FIN: false });
  };

  if (config.mode === 'mtu-fragment') {
    const plan = computeIpv4Fragments(payloadSize, mtu, dfBit);

    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="byte-map"
        anchorRule="Non-final IPv4 fragments carry 8-byte aligned payloads (Offset = ByteStart / 8, MF = 1)"
        keyInsight={plan.icmpHint}
        onReset={handleReset}
        onClose={onClose}
        predictGateNode={
          config.predictGate ? (
            <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
          ) : undefined
        }
        controls={
          <div className="flex flex-wrap items-center gap-4 w-full">
            <label className="flex items-center gap-2 text-xs min-w-[170px] flex-1">
              <span className="visualizer-muted shrink-0">MTU:</span>
              <input
                type="range"
                min={400}
                max={1500}
                step={20}
                value={mtu}
                onChange={(e) => setMtu(Number(e.target.value))}
                className="flex-1 accent-blue-500"
              />
              <span className="font-mono font-semibold w-14">{mtu}B</span>
            </label>
            <label className="flex items-center gap-2 text-xs min-w-[170px] flex-1">
              <span className="visualizer-muted shrink-0">Payload:</span>
              <input
                type="range"
                min={400}
                max={4000}
                step={100}
                value={payloadSize}
                onChange={(e) => setPayloadSize(Number(e.target.value))}
                className="flex-1 accent-blue-500"
              />
              <span className="font-mono font-semibold w-14">{payloadSize}B</span>
            </label>
            <button
              type="button"
              onClick={() => setDfBit((d) => !d)}
              className="visualizer-panel rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold transition"
              style={{
                borderColor: dfBit ? 'var(--viz-warn)' : 'var(--viz-border)',
                color: dfBit ? 'var(--viz-warn)' : 'var(--viz-text)',
              }}
            >
              DF = {dfBit ? '1 (Don\'t Fragment)' : '0 (May Fragment)'}
            </button>
          </div>
        }
        inspector={
          <div className="space-y-2 text-xs">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider visualizer-muted">
              Math Breakdown
            </div>
            <div className="flex justify-between border-b pb-1" style={{ borderColor: 'var(--viz-border)' }}>
              <span className="visualizer-muted">Original Packet</span>
              <span className="font-mono font-semibold">{payloadSize + 20}B</span>
            </div>
            <div className="flex justify-between border-b pb-1" style={{ borderColor: 'var(--viz-border)' }}>
              <span className="visualizer-muted">IP Header</span>
              <span className="font-mono font-semibold">20B per frag</span>
            </div>
            <div className="flex justify-between border-b pb-1" style={{ borderColor: 'var(--viz-border)' }}>
              <span className="visualizer-muted">Max 8B-Aligned Data</span>
              <span className="font-mono font-semibold">{plan.maxDataPerFrag}B</span>
            </div>
            <div className="flex justify-between">
              <span className="visualizer-muted">Total Fragments</span>
              <span className="font-mono font-semibold">
                {plan.droppedDfBlackHole ? '0 (DROPPED)' : plan.fragments.length}
              </span>
            </div>
          </div>
        }
      >
        {plan.droppedDfBlackHole ? (
          <div
            className="visualizer-panel flex items-start gap-3 rounded-lg border p-4 text-xs"
            style={{
              borderColor: 'var(--viz-bad)',
              backgroundColor: 'rgba(218,119,119,0.12)',
            }}
          >
            <AlertOctagon className="h-5 w-5 shrink-0 mt-0.5" style={{ color: 'var(--viz-bad)' }} />
            <div className="space-y-1">
              <div className="font-semibold" style={{ color: 'var(--viz-bad)' }}>
                Packet Dropped — ICMP Type 3 Code 4 (&quot;Fragmentation Needed &amp; DF Set&quot;)
              </div>
              <p className="leading-relaxed">
                If a misconfigured firewall blocks inbound ICMP Type 3 Code 4, the sender never learns
                to shrink packet size — creating a classic PMTUD black hole (especially over GRE/IPsec tunnels).
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {plan.fragments.map((frag) => (
              <div
                key={frag.index}
                className="visualizer-panel rounded-lg border p-3 space-y-1.5"
                style={{
                  borderColor: frag.mf ? 'var(--viz-warn)' : 'var(--viz-good)',
                }}
              >
                <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                  <span>Frag #{frag.index}</span>
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px]"
                    style={{
                      backgroundColor: frag.mf ? 'rgba(216,167,92,0.18)' : 'rgba(105,185,154,0.18)',
                      color: frag.mf ? 'var(--viz-warn)' : 'var(--viz-good)',
                    }}
                  >
                    MF = {frag.mf ? '1 (More)' : '0 (Last)'}
                  </span>
                </div>
                <div className="font-mono text-xs">
                  Payload: <strong>{frag.dataBytes}B</strong> (+20B = {frag.totalBytes}B)
                </div>
                <div className="font-mono text-[11px] visualizer-muted">
                  ID=0x4A12 | Offset={frag.offsetUnits8} ({frag.offsetBytes}B)
                </div>
              </div>
            ))}
          </div>
        )}
      </VisualizerShell>
    );
  }

  if (config.mode === 'encapsulation-onion') {
    const STAGES = [
      { label: '1. App Payload', pdu: 'Data', active: ['L7'], detail: 'Browser builds raw HTTP GET request payload.' },
      { label: '2. +TCP Header', pdu: 'Segment', active: ['L7', 'L4'], detail: 'Transport layer prepends Src/Dst Port + Seq/Ack (L4 Segment).' },
      { label: '3. +IP Header', pdu: 'Packet', active: ['L7', 'L4', 'L3'], detail: 'Network layer adds End-to-End Src/Dst IP + TTL=64 (L3 Packet).' },
      { label: '4. +Ethernet L2', pdu: 'Frame', active: ['L7', 'L4', 'L3', 'L2'], detail: 'Data Link wraps Frame with Next-Hop MAC + 4B FCS trailer before wire.' },
      { label: '5. Router Rewrite', pdu: 'New L2 Hop', active: ['L7', 'L4', 'L3', 'L2'], detail: 'Router strips old Ethernet header, decrements TTL-1, writes new next-hop MAC!' },
      { label: '6. Server Unwrap', pdu: 'Decapsulated', active: ['L7', 'L4'], detail: 'Server validates FCS, checks Dst IP & Dst Port 443, hands clean Data to web app.' },
    ];
    const cur = STAGES[Math.min(onionHop, STAGES.length - 1)];

    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="byte-map"
        anchorRule="Sender wraps L7->L4->L3->L2 | Router swaps ONLY L2 + TTL | Receiver peels L2->L3->L4->L7"
        keyInsight={cur.detail}
        onReset={handleReset}
        onClose={onClose}
        onKeyStepPrev={() => setOnionHop((h) => Math.max(0, h - 1))}
        onKeyStepNext={() => setOnionHop((h) => Math.min(STAGES.length - 1, h + 1))}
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
                disabled={onionHop === 0}
                onClick={() => setOnionHop((h) => Math.max(0, h - 1))}
                className="visualizer-panel inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={onionHop === STAGES.length - 1}
                onClick={() => setOnionHop((h) => Math.min(STAGES.length - 1, h + 1))}
                className="visualizer-panel inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <span className="font-mono text-[11px] font-semibold" style={{ color: 'var(--viz-accent)' }}>
              {cur.label} ({cur.pdu})
            </span>
          </div>
        }
      >
        {/* Nested Onion Header Visualization */}
        <div className="visualizer-panel rounded-lg border p-3 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {cur.active.includes('L2') && (
              <div
                className="rounded-lg border px-2.5 py-2 font-mono text-[11px]"
                style={{
                  borderColor: onionHop === 4 ? 'var(--viz-warn)' : 'var(--viz-good)',
                  backgroundColor: onionHop === 4 ? 'rgba(216,167,92,0.16)' : 'rgba(105,185,154,0.14)',
                }}
              >
                <div className="font-bold">L2 Eth Header</div>
                <div className="text-[10px] visualizer-muted">
                  {onionHop === 4 ? 'Rewritten Next-Hop MAC' : 'Src->Gw MAC'}
                </div>
              </div>
            )}
            {cur.active.includes('L3') && (
              <div
                className="rounded-lg border px-2.5 py-2 font-mono text-[11px]"
                style={{ borderColor: 'var(--viz-accent)', backgroundColor: 'rgba(102,169,232,0.14)' }}
              >
                <div className="font-bold">L3 IP Header</div>
                <div className="text-[10px] visualizer-muted">
                  {onionHop >= 4 ? 'TTL: 63' : 'TTL: 64'} | End-to-End IP
                </div>
              </div>
            )}
            {cur.active.includes('L4') && (
              <div
                className="rounded-lg border px-2.5 py-2 font-mono text-[11px]"
                style={{ borderColor: 'var(--viz-warn)', backgroundColor: 'rgba(216,167,92,0.12)' }}
              >
                <div className="font-bold">L4 TCP Header</div>
                <div className="text-[10px] visualizer-muted">Src 51422 -&gt; Dst 443</div>
              </div>
            )}
            <div
              className="flex-1 min-w-[140px] rounded-lg border px-3 py-2 font-mono text-[11px]"
              style={{ borderColor: 'var(--viz-border)', backgroundColor: 'var(--viz-surface-alt)' }}
            >
              <div className="font-bold flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5" style={{ color: 'var(--viz-accent)' }} />
                L7 Application Payload
              </div>
              <div className="text-[10px] visualizer-muted">GET /api/status HTTP/1.1</div>
            </div>
            {cur.active.includes('L2') && (
              <div
                className="rounded-lg border px-2 py-2 font-mono text-[11px]"
                style={{ borderColor: 'var(--viz-good)', backgroundColor: 'rgba(105,185,154,0.12)' }}
              >
                <div className="font-bold">FCS</div>
                <div className="text-[10px] visualizer-muted">4B CRC</div>
              </div>
            )}
          </div>
        </div>
      </VisualizerShell>
    );
  }

  if (config.mode === 'tcp-flags') {
    const activeSet = TCP_FLAG_SPECS.filter((f) => flags[f.bit]).map((f) => f.bit);
    const key = activeSet.join('+');
    let label = `Custom Combo (${key || 'NONE'})`;
    if (!key) label = 'NULL Scan (No flags set — RFC says closed port sends RST)';
    else if (key === 'SYN') label = 'Initial SYN (Handshake Step 1 / Nmap -sS Probe)';
    else if (key === 'ACK+SYN' || key === 'SYN+ACK') label = 'SYN-ACK (Handshake Step 2 / Open Port Reply)';
    else if (key === 'FIN+ACK' || key === 'ACK+FIN') label = 'FIN-ACK (Graceful Stream Close Initiation)';
    else if (key === 'RST' || key === 'ACK+RST' || key === 'RST+ACK') label = 'RST Abort (Immediate Drop / Closed Port)';
    else if (activeSet.includes('FIN') && activeSet.includes('PSH') && activeSet.includes('URG') && !flags.SYN && !flags.ACK) {
      label = 'XMAS Scan (FIN + PSH + URG lit up like a tree)';
    }

    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="byte-map"
        anchorRule="SYN+ACK = Open Reply | RST = Closed/Kill | Null/FIN/Xmas = Stealth Probes"
        keyInsight={label}
        onReset={handleReset}
        onClose={onClose}
      >
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {TCP_FLAG_SPECS.map((f) => {
            const on = Boolean(flags[f.bit]);
            return (
              <button
                key={f.bit}
                type="button"
                onClick={() => setFlags((prev) => ({ ...prev, [f.bit]: !prev[f.bit] }))}
                className="visualizer-panel rounded-lg border p-2.5 text-left transition"
                style={{
                  borderColor: on ? 'var(--viz-accent)' : 'var(--viz-border)',
                  backgroundColor: on ? 'rgba(102,169,232,0.16)' : 'var(--viz-surface-alt)',
                }}
              >
                <div className="font-mono text-xs font-bold">{f.bit} = {on ? '1' : '0'}</div>
                <div className="mt-1 text-[10px] visualizer-muted leading-tight">{f.desc}</div>
              </button>
            );
          })}
        </div>
      </VisualizerShell>
    );
  }

  // Default: Interactive Header Byte Dissector
  const selected = config.fields.find((f) => f.id === selectedFieldId) ?? config.fields[0];

  return (
    <VisualizerShell
      title={spec.title}
      objective={spec.objective}
      difficulty={spec.difficulty}
      primitive="byte-map"
      anchorRule={spec.anchorRule || 'Click any header field to trace its size, value & security role'}
      keyInsight={
        selected
          ? `${selected.name} (${selected.bitsOrBytes}): ${selected.role}${selected.mutatesPerHop ? ' [Changes at each hop!]' : ''}`
          : 'Select any header block above.'
      }
      onReset={handleReset}
      onClose={onClose}
      predictGateNode={
        config.predictGate ? (
          <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
        ) : undefined
      }
      inspector={
        selected ? (
          <div className="space-y-2.5 text-xs">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider visualizer-muted">
              Field Inspector
            </div>
            <div className="font-semibold text-sm">{selected.name}</div>
            <div className="flex justify-between font-mono text-[11px]">
              <span className="visualizer-muted">Width: {selected.bitsOrBytes}</span>
              <span style={{ color: 'var(--viz-accent)' }}>{selected.value}</span>
            </div>
            {selected.hexSample && (
              <div className="visualizer-panel-alt rounded border px-2 py-1 font-mono text-[11px]">
                Hex: {selected.hexSample}
              </div>
            )}
            <p className="leading-relaxed">{selected.role}</p>
            {selected.securityNote && (
              <div
                className="rounded border px-2.5 py-2 text-[11px]"
                style={{
                  borderColor: 'var(--viz-warn)',
                  backgroundColor: 'rgba(216,167,92,0.1)',
                }}
              >
                <strong>Security Lens:</strong> {selected.securityNote}
              </div>
            )}
          </div>
        ) : undefined
      }
    >
      <div className="flex flex-wrap gap-1.5">
        {config.fields.map((fld) => {
          const active = fld.id === selected?.id;
          return (
            <button
              key={fld.id}
              type="button"
              onClick={() => setSelectedFieldId(fld.id)}
              className="visualizer-panel flex min-w-[115px] flex-1 flex-col rounded-lg border p-2.5 text-left transition"
              style={{
                borderColor: active
                  ? 'var(--viz-accent)'
                  : fld.mutatesPerHop
                  ? 'var(--viz-warn)'
                  : 'var(--viz-border)',
                backgroundColor: active ? 'rgba(102,169,232,0.16)' : 'var(--viz-surface-alt)',
              }}
            >
              <div className="flex items-center justify-between gap-1 font-mono text-[10px] visualizer-muted">
                <span>{fld.bitsOrBytes}</span>
                {fld.mutatesPerHop && <span style={{ color: 'var(--viz-warn)' }}>Δ hop</span>}
              </div>
              <div className="mt-0.5 text-xs font-semibold truncate">{fld.name}</div>
              <div className="mt-0.5 font-mono text-[10px] truncate" style={{ color: 'var(--viz-accent)' }}>
                {fld.value}
              </div>
            </button>
          );
        })}
      </div>
    </VisualizerShell>
  );
}
