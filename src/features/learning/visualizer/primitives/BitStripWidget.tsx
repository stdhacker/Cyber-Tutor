import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import type { BitStripConfig, CuratedTopicSpec } from '../../../../types/learning';
import { computeCidrInfo, evaluateVlsmPlan, intToIp, ipToInt } from '../../simulators/subnetMath';
import { PredictGate } from '../shared/PredictGate';
import { VisualizerShell } from '../shared/VisualizerShell';

interface Props {
  spec: CuratedTopicSpec;
  config: BitStripConfig;
  onClose: () => void;
  onRecordPredict?: (res: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

const BIT_WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];

export function BitStripWidget({ spec, config, onClose, onRecordPredict }: Props) {
  const [ipText, setIpText] = useState(config.defaultIp || '192.168.10.67');
  const [cidr, setCidr] = useState(config.defaultCidr ?? 26);
  const [singleByte, setSingleByte] = useState(192);
  const [showAndRows, setShowAndRows] = useState(true);

  const [vlsmItems, setVlsmItems] = useState(() => {
    const reqs = config.vlsmRequirements || [
      { label: 'Sales', hosts: 60 },
      { label: 'Engineering', hosts: 28 },
      { label: 'Mgmt', hosts: 12 },
      { label: 'WAN P2P', hosts: 2 },
    ];
    let cursor = 0;
    return reqs.map((r) => {
      const needed = r.hosts + 2;
      const prefix = needed <= 4 ? 30 : needed <= 16 ? 28 : needed <= 32 ? 27 : needed <= 64 ? 26 : 25;
      const sz = Math.pow(2, 32 - prefix);
      const start = Math.ceil(cursor / sz) * sz;
      cursor = start + sz;
      return { label: r.label, hostsNeeded: r.hosts, cidr: prefix, startOffset: Math.min(252, start) };
    });
  });

  const [v6LeadZero, setV6LeadZero] = useState(false);
  const [v6Collapse, setV6Collapse] = useState(false);
  const [v6DoubleError, setV6DoubleError] = useState(false);

  const handleReset = () => {
    setIpText(config.defaultIp || '192.168.10.67');
    setCidr(config.defaultCidr ?? 26);
    setSingleByte(192);
    setShowAndRows(true);
    setV6LeadZero(false);
    setV6Collapse(false);
    setV6DoubleError(false);
    if (config.mode === 'vlsm-bin') {
      const reqs = config.vlsmRequirements || [
        { label: 'Sales', hosts: 60 },
        { label: 'Engineering', hosts: 28 },
        { label: 'Mgmt', hosts: 12 },
        { label: 'WAN P2P', hosts: 2 },
      ];
      let cursor = 0;
      setVlsmItems(
        reqs.map((r) => {
          const needed = r.hosts + 2;
          const prefix = needed <= 4 ? 30 : needed <= 16 ? 28 : needed <= 32 ? 27 : needed <= 64 ? 26 : 25;
          const sz = Math.pow(2, 32 - prefix);
          const start = Math.ceil(cursor / sz) * sz;
          cursor = start + sz;
          return { label: r.label, hostsNeeded: r.hosts, cidr: prefix, startOffset: Math.min(252, start) };
        })
      );
    }
  };

  if (config.mode === 'vlsm-bin') {
    const vlsm = evaluateVlsmPlan(config.vlsmParentCidr || '192.168.10.0', vlsmItems);
    const keyInsight = vlsm.hasConflict
      ? 'Conflict or undersized block detected! Always allocate the LARGEST host requirement first aligned to its power-of-2 boundary.'
      : `${vlsm.usedIps}/256 IPs allocated cleanly (${vlsm.wastePct}% unused slack) with zero overlapping subnets.`;

    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="bit-strip"
        anchorRule="VLSM Rule: Largest subnet first on aligned 2^n block boundaries"
        keyInsight={keyInsight}
        onReset={handleReset}
        onClose={onClose}
        predictGateNode={
          config.predictGate ? (
            <PredictGate
              gate={config.predictGate}
              onAttempt={(res) => onRecordPredict?.(res)}
            />
          ) : undefined
        }
        inspector={
          <div className="space-y-3">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider visualizer-muted">
              Allocation Summary
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="visualizer-muted">Parent Block:</span>
                <span className="font-mono font-semibold">192.168.10.0/24</span>
              </div>
              <div className="flex justify-between">
                <span className="visualizer-muted">Allocated:</span>
                <span className="font-mono font-semibold">{vlsm.usedIps} / 256 IPs</span>
              </div>
              <div className="flex justify-between">
                <span className="visualizer-muted">Block Slack:</span>
                <span className="font-mono font-semibold">{vlsm.wastePct}%</span>
              </div>
              <div className="pt-2 border-t flex items-center gap-1.5 font-semibold" style={{ borderColor: 'var(--viz-border)', color: vlsm.hasConflict ? 'var(--viz-bad)' : 'var(--viz-good)' }}>
                {vlsm.hasConflict ? <AlertTriangle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                <span>{vlsm.hasConflict ? 'Overlap or Undersized' : 'Valid Clean Allocation'}</span>
              </div>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          {/* Visual 256-Address Bar */}
          <div>
            <div className="mb-1 flex justify-between font-mono text-[10px] visualizer-muted">
              <span>.0 (Start)</span>
              <span>.64</span>
              <span>.128</span>
              <span>.192</span>
              <span>.255 (End)</span>
            </div>
            <div className="visualizer-panel relative h-10 w-full overflow-hidden rounded-lg border">
              {vlsm.assignments.map((a, idx) => {
                const leftPct = (a.startOffset / 256) * 100;
                const widthPct = (a.size / 256) * 100;
                const bg =
                  a.overlaps || a.tooSmall
                    ? 'rgba(218,119,119,0.35)'
                    : idx % 2 === 0
                    ? 'rgba(102,169,232,0.28)'
                    : 'rgba(105,185,154,0.28)';
                const borderCol =
                  a.overlaps || a.tooSmall ? 'var(--viz-bad)' : idx % 2 === 0 ? 'var(--viz-accent)' : 'var(--viz-good)';
                return (
                  <div
                    key={a.label}
                    title={`${a.label}: ${a.networkIp} (${a.usable} usable)`}
                    className="absolute top-0 bottom-0 flex items-center justify-center border-x text-center px-1 overflow-hidden"
                    style={{
                      left: `${leftPct}%`,
                      width: `${widthPct}%`,
                      backgroundColor: bg,
                      borderColor: borderCol,
                    }}
                  >
                    {widthPct >= 11 ? (
                      <span className="w-full min-w-0 truncate font-mono text-[10px] font-bold">
                        {a.label} /{a.assignedCidr}
                      </span>
                    ) : widthPct >= 5 ? (
                      <span className="w-full min-w-0 truncate font-mono text-[9px] font-bold">
                        /{a.assignedCidr}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Subnet Controls */}
          <div className="space-y-2">
            {vlsmItems.map((item, idx) => {
              const res = vlsm.assignments[idx];
              return (
                <div
                  key={item.label}
                  className="visualizer-panel flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                  style={{
                    borderColor: res.overlaps || res.tooSmall ? 'var(--viz-bad)' : 'var(--viz-border)',
                  }}
                >
                  <div className="min-w-[140px]">
                    <div className="font-semibold">
                      {item.label}{' '}
                      <span className="font-mono text-[10px] visualizer-muted">
                        (Needs {item.hostsNeeded} hosts)
                      </span>
                    </div>
                    <div className="font-mono text-[11px]" style={{ color: res.overlaps || res.tooSmall ? 'var(--viz-bad)' : 'var(--viz-accent)' }}>
                      {res.networkIp} • Usable: {res.usable}
                      {res.overlaps ? ' • OVERLAP!' : res.tooSmall ? ' • TOO SMALL!' : ''}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1 text-[11px] visualizer-muted">
                      Prefix:
                      <select
                        value={item.cidr}
                        onChange={(e) => {
                          const c = Number(e.target.value);
                          setVlsmItems((prev) =>
                            prev.map((x, j) => (j === idx ? { ...x, cidr: c } : x))
                          );
                        }}
                        className="visualizer-panel-alt rounded border px-1.5 py-0.5 font-mono text-[11px]"
                      >
                        {[25, 26, 27, 28, 29, 30].map((c) => (
                          <option key={c} value={c}>
                            /{c} ({Math.pow(2, 32 - c) - 2} hosts)
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="inline-flex items-center gap-1 text-[11px] visualizer-muted">
                      Start .
                      <input
                        type="number"
                        min={0}
                        max={252}
                        step={4}
                        value={item.startOffset}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(252, Number(e.target.value) || 0));
                          setVlsmItems((prev) =>
                            prev.map((x, j) => (j === idx ? { ...x, startOffset: val } : x))
                          );
                        }}
                        className="visualizer-panel-alt w-16 rounded border px-1.5 py-0.5 font-mono text-[11px]"
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </VisualizerShell>
    );
  }

  if (config.mode === 'ipv6-compress') {
    const groups = ['2001', '0db8', '0000', '0000', '0000', 'ff00', '0042', '8329'];
    const stripped = groups.map((g) => (v6LeadZero || v6Collapse ? g.replace(/^0+(?=.)/, '') : g));
    const display = v6DoubleError
      ? '2001::0:ff00::8329'
      : v6Collapse
      ? '2001:db8::ff00:42:8329'
      : stripped.join(':');

    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="bit-strip"
        anchorRule="IPv6 Rule: Omit leading 0s per hextet, compress consecutive 0s with :: ONCE max"
        keyInsight={
          v6DoubleError
            ? 'INVALID! Two :: markers make the total number of omitted 16-bit blocks ambiguous for routers.'
            : v6Collapse
            ? 'Valid RFC 5952 notation: 3 consecutive 0000 hextets collapsed cleanly into :: once.'
            : 'Full 128-bit IPv6 uses 8 groups of 4 hex digits (16 bits each).'
        }
        onReset={handleReset}
        onClose={onClose}
        controls={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setV6DoubleError(false);
                setV6LeadZero((v) => !v);
              }}
              className="visualizer-panel rounded-lg border px-2.5 py-1 text-[11px] font-medium"
              style={{ borderColor: v6LeadZero ? 'var(--viz-accent)' : 'var(--viz-border)' }}
            >
              {v6LeadZero ? '✓ Step 1: Strip Leading 0s' : '1. Strip Leading Zeros'}
            </button>
            <button
              type="button"
              onClick={() => {
                setV6DoubleError(false);
                setV6LeadZero(true);
                setV6Collapse((c) => !c);
              }}
              className="visualizer-panel rounded-lg border px-2.5 py-1 text-[11px] font-medium"
              style={{ borderColor: v6Collapse && !v6DoubleError ? 'var(--viz-good)' : 'var(--viz-border)' }}
            >
              {v6Collapse ? '✓ Step 2: Collapse :: Once' : '2. Collapse Longest 0 Run'}
            </button>
            <button
              type="button"
              onClick={() => setV6DoubleError((e) => !e)}
              className="visualizer-panel rounded-lg border px-2.5 py-1 text-[11px] font-medium"
              style={{ borderColor: v6DoubleError ? 'var(--viz-bad)' : 'var(--viz-border)', color: v6DoubleError ? 'var(--viz-bad)' : 'inherit' }}
            >
              Test Invalid Double ::
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            {stripped.map((hex, i) => {
              const isZeroBlock = i >= 2 && i <= 4;
              return (
                <div
                  key={i}
                  className="visualizer-panel rounded-lg border p-2 text-center"
                  style={{
                    borderColor: isZeroBlock && v6Collapse ? 'var(--viz-good)' : 'var(--viz-border)',
                    opacity: isZeroBlock && v6Collapse && !v6DoubleError ? 0.5 : 1,
                  }}
                >
                  <div className="font-mono text-[9px] visualizer-muted">H{i + 1}</div>
                  <div className="font-mono text-sm font-bold">{hex}</div>
                </div>
              );
            })}
          </div>
          <div
            className="visualizer-panel rounded-lg border px-4 py-3 font-mono text-sm font-semibold"
            style={{
              borderColor: v6DoubleError ? 'var(--viz-bad)' : v6Collapse ? 'var(--viz-good)' : 'var(--viz-border)',
              color: v6DoubleError ? 'var(--viz-bad)' : 'var(--viz-text)',
            }}
          >
            Result: {display}
          </div>
        </div>
      </VisualizerShell>
    );
  }

  // Default: CIDR & Bitwise AND Stack + 8-bit Binary Playground
  const info = computeCidrInfo(ipText, cidr);
  const toggleBitInIp = (bitIdx: number) => {
    const bitVal = 1 << (31 - bitIdx);
    const updated = ((info.ipInt ^ bitVal) >>> 0);
    setIpText(intToIp(updated));
  };

  return (
    <VisualizerShell
      title={spec.title}
      objective={spec.objective}
      difficulty={spec.difficulty}
      primitive="bit-strip"
      anchorRule={`Network Bits = ${cidr} | Host Bits = ${32 - cidr} -> Usable = 2^${32 - cidr} - 2`}
      keyInsight={
        config.mode === 'bit-grid'
          ? `Byte ${singleByte} = binary ${singleByte.toString(2).padStart(8, '0')}. Every IPv4 octet is simply the sum of active bit weights (128..1).`
          : `At /${cidr} (${info.maskStr}), host bits are the last ${32 - cidr} bits. Block size in the interesting octet is ${info.blockSizeOctet}.`
      }
      onReset={handleReset}
      onClose={onClose}
      predictGateNode={
        config.predictGate ? (
          <PredictGate
            gate={config.predictGate}
            onAttempt={(res) => onRecordPredict?.(res)}
          />
        ) : undefined
      }
      controls={
        <div className="flex flex-wrap items-center gap-3 w-full">
          <label className="inline-flex items-center gap-1.5 text-xs">
            <span className="visualizer-muted">IP:</span>
            <input
              type="text"
              value={ipText}
              onChange={(e) => setIpText(e.target.value)}
              onBlur={() => {
                if (ipToInt(ipText) === null) setIpText(info.ipStr);
              }}
              className="visualizer-panel w-32 rounded-md border px-2 py-1 font-mono text-xs"
            />
          </label>
          <label className="flex flex-1 min-w-[180px] items-center gap-2 text-xs">
            <span className="font-mono font-semibold" style={{ color: 'var(--viz-accent)' }}>
              /{cidr}
            </span>
            <input
              type="range"
              min={8}
              max={30}
              value={cidr}
              onChange={(e) => setCidr(Number(e.target.value))}
              className="flex-1 accent-blue-500"
            />
          </label>
          <button
            type="button"
            onClick={() => setShowAndRows((s) => !s)}
            className="visualizer-panel rounded-md border px-2.5 py-1 text-[11px] font-medium"
          >
            {showAndRows ? 'Hide AND Stack' : 'Show Bitwise AND'}
          </button>
        </div>
      }
      inspector={
        <div className="space-y-2.5">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider visualizer-muted">
            Calculated Boundaries
          </div>
          {[
            ['Subnet Mask', info.maskStr],
            ['Wildcard Mask', info.wildcardStr],
            ['Network ID', `${info.networkStr}/${info.cidr}`],
            ['First Usable', info.firstHostStr],
            ['Last Usable', info.lastHostStr],
            ['Broadcast', info.broadcastStr],
            ['Usable Hosts', info.usableHosts.toLocaleString()],
            ['Block Step', `${info.blockSizeOctet} (Octet ${info.activeOctetIndex + 1})`],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-2 text-xs border-b pb-1" style={{ borderColor: 'var(--viz-border)' }}>
              <span className="visualizer-muted">{k}</span>
              <span className="font-mono font-semibold">{v}</span>
            </div>
          ))}
        </div>
      }
    >
      <div className="space-y-4">
        {config.mode === 'bit-grid' && (
          <div className="visualizer-panel rounded-lg border p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">Single-Octet Place Value Interactive Grid</span>
              <span className="font-mono font-bold" style={{ color: 'var(--viz-accent)' }}>
                Decimal: {singleByte}
              </span>
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {BIT_WEIGHTS.map((w, idx) => {
                const bitOn = (singleByte & w) !== 0;
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setSingleByte((b) => b ^ w)}
                    className="rounded-lg border py-2 text-center transition"
                    style={{
                      borderColor: bitOn ? 'var(--viz-accent)' : 'var(--viz-border)',
                      backgroundColor: bitOn ? 'rgba(102,169,232,0.18)' : 'var(--viz-surface-alt)',
                    }}
                  >
                    <div className="font-mono text-sm font-bold">{bitOn ? '1' : '0'}</div>
                    <div className="font-mono text-[10px] visualizer-muted">{w}</div>
                    {idx === 7 && <span className="sr-only">LSB</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 32-Bit Interactive CIDR Strip */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span style={{ color: 'var(--viz-accent)' }}>
              ■ Network Prefix ({cidr} bits)
            </span>
            <span style={{ color: 'var(--viz-good)' }}>
              ■ Host Range ({32 - cidr} bits)
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 min-w-[540px]">
            {[0, 1, 2, 3].map((octIdx) => {
              const startBit = octIdx * 8;
              const decVal = Number(info.ipStr.split('.')[octIdx]);
              return (
                <div key={octIdx} className="visualizer-panel rounded-lg border p-2 space-y-1.5">
                  <div className="flex justify-between font-mono text-[10px] visualizer-muted">
                    <span>Octet {octIdx + 1}</span>
                    <span className="font-bold" style={{ color: 'var(--viz-text)' }}>
                      {decVal}
                    </span>
                  </div>
                  <div className="grid grid-cols-8 gap-0.5">
                    {Array.from({ length: 8 }).map((_, b) => {
                      const absIdx = startBit + b;
                      const isNet = absIdx < cidr;
                      const bitChar = info.ipBits[absIdx];
                      return (
                        <button
                          key={absIdx}
                          type="button"
                          title={`Toggle bit ${absIdx + 1} (${isNet ? 'Network' : 'Host'})`}
                          onClick={() => toggleBitInIp(absIdx)}
                          className="rounded py-1 font-mono text-[11px] font-bold transition hover:opacity-80"
                          style={{
                            backgroundColor: isNet
                              ? 'rgba(102,169,232,0.22)'
                              : 'rgba(105,185,154,0.2)',
                            color: isNet ? 'var(--viz-accent)' : 'var(--viz-good)',
                            border: `1px solid ${isNet ? 'var(--viz-accent)' : 'var(--viz-good)'}`,
                          }}
                        >
                          {bitChar}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bitwise AND Stack */}
        {showAndRows && (
          <div className="visualizer-panel rounded-lg border p-3 font-mono text-[11px] space-y-1.5 min-w-[540px]">
            <div className="text-[10px] font-semibold uppercase tracking-wider visualizer-muted mb-1">
              Bitwise AND Calculation (IP &amp; Mask = Network ID)
            </div>
            {[
              { lbl: 'IP   ', bits: info.ipBits, val: info.ipStr, col: 'var(--viz-text)' },
              { lbl: 'Mask ', bits: info.maskBits, val: info.maskStr, col: 'var(--viz-accent)' },
              { lbl: 'NetID', bits: info.netBits, val: info.networkStr, col: 'var(--viz-good)' },
            ].map((row) => (
              <div key={row.lbl} className="flex items-center justify-between gap-2">
                <span className="visualizer-muted w-12 shrink-0">{row.lbl}</span>
                <span className="tracking-wider" style={{ color: row.col }}>
                  {[0, 8, 16, 24].map((s) => row.bits.slice(s, s + 8)).join('.')}
                </span>
                <span className="font-semibold w-32 text-right shrink-0">{row.val}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </VisualizerShell>
  );
}
