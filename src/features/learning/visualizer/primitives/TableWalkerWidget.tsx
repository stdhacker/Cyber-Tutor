import { CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { useState } from 'react';
import type { CuratedTopicSpec, TableWalkerConfig } from '../../../../types/learning';
import { resolveLongestPrefixMatch } from '../../simulators/subnetMath';
import { PredictGate } from '../shared/PredictGate';
import { VisualizerShell } from '../shared/VisualizerShell';

interface Props {
  spec: CuratedTopicSpec;
  config: TableWalkerConfig;
  onClose: () => void;
  onRecordPredict?: (res: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

export function TableWalkerWidget({ spec, config, onClose, onRecordPredict }: Props) {
  // Routing LPM State
  const [dstIp, setDstIp] = useState(config.testIps?.[0] || '10.1.1.5');
  const [disabledPrefixes, setDisabledPrefixes] = useState<string[]>([]);

  // Switch CAM State
  const [camTable, setCamTable] = useState<{ mac: string; port: string; vlan: number }[]>([]);
  const [lastSwitchEvent, setLastSwitchEvent] = useState(
    'CAM table starts EMPTY. Click a frame button below to watch the switch learn & forward.'
  );
  const [lastSwitchAction, setLastSwitchAction] = useState<'FLOOD' | 'UNICAST' | 'DROP' | null>(null);

  // NAT Conntrack State
  const [natFlows, setNatFlows] = useState<
    { id: number; inside: string; translated: string; outside: string; state: string }[]
  >([]);
  const [natLog, setNatLog] = useState('Click "Send Outbound Packet" to allocate a PAT translation entry.');

  const [lookupIdx, setLookupIdx] = useState(0);

  const handleReset = () => {
    setDstIp(config.testIps?.[0] || '10.1.1.5');
    setDisabledPrefixes([]);
    setCamTable([]);
    setLastSwitchEvent('CAM table cleared. Send a frame to observe learning from Source MAC.');
    setLastSwitchAction(null);
    setNatFlows([]);
    setNatLog('NAT/Conntrack table cleared.');
    setLookupIdx(0);
  };

  if (config.mode === 'lookup-table' && config.lookupScenarios?.length) {
    const cur = config.lookupScenarios[Math.min(lookupIdx, config.lookupScenarios.length - 1)];
    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="table-walker"
        anchorRule={spec.anchorRule}
        keyInsight={cur.insight}
        onReset={handleReset}
        onClose={onClose}
        predictGateNode={
          config.predictGate ? (
            <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
          ) : undefined
        }
        controls={
          <div className="flex flex-wrap items-center gap-1.5 w-full">
            <span className="visualizer-muted text-[11px] mr-1">Test Input:</span>
            {config.lookupScenarios.map((sc, i) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setLookupIdx(i)}
                className="visualizer-panel rounded border px-2.5 py-1 font-mono text-[10px]"
                style={{
                  borderColor: i === lookupIdx ? 'var(--viz-accent)' : 'var(--viz-border)',
                  color: i === lookupIdx ? 'var(--viz-accent)' : 'var(--viz-text)',
                }}
              >
                {sc.label}
              </button>
            ))}
          </div>
        }
      >
        <div className="space-y-2">
          <div className="visualizer-panel-alt rounded-lg border px-3 py-2 font-mono text-xs font-semibold">
            Lookup Query: {cur.query}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-[11px]">
              <thead>
                <tr className="border-b visualizer-muted text-[10px] uppercase" style={{ borderColor: 'var(--viz-border)' }}>
                  {cur.columns.map((c) => (
                    <th key={c} className="py-1.5 pr-3">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cur.rows.map((r, rIdx) => (
                  <tr
                    key={rIdx}
                    className="border-b"
                    style={{
                      borderColor: 'var(--viz-border)',
                      backgroundColor:
                        r.status === 'hit'
                          ? 'rgba(105,185,154,0.14)'
                          : r.status === 'warn'
                          ? 'rgba(218,119,119,0.12)'
                          : 'transparent',
                      opacity: r.status === 'miss' ? 0.55 : 1,
                    }}
                  >
                    {r.cells.map((cell, cIdx) => (
                      <td key={cIdx} className="py-2 pr-3">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </VisualizerShell>
    );
  }

  if (config.mode === 'switch-cam') {
    const hosts = config.switchHosts || [
      { id: 'A', label: 'PC-A', mac: 'AA:11', port: 'Fa0/1', vlan: 10 },
      { id: 'B', label: 'PC-B', mac: 'BB:22', port: 'Fa0/2', vlan: 10 },
      { id: 'C', label: 'PC-C', mac: 'CC:33', port: 'Fa0/3', vlan: 10 },
      { id: 'D', label: 'Guest', mac: 'DD:44', port: 'Fa0/4', vlan: 20 },
    ];
    const presets = config.framePresets || [
      { id: 'f1', label: 'A -> B', srcHost: 'PC-A', srcMac: 'AA:11', srcPort: 'Fa0/1', dstHost: 'PC-B', dstMac: 'BB:22', vlan: 10 },
      { id: 'f2', label: 'B -> A (Reply)', srcHost: 'PC-B', srcMac: 'BB:22', srcPort: 'Fa0/2', dstHost: 'PC-A', dstMac: 'AA:11', vlan: 10 },
      { id: 'f3', label: 'A -> C', srcHost: 'PC-A', srcMac: 'AA:11', srcPort: 'Fa0/1', dstHost: 'PC-C', dstMac: 'CC:33', vlan: 10 },
      { id: 'f4', label: 'A -> Guest (VLAN 20)', srcHost: 'PC-A', srcMac: 'AA:11', srcPort: 'Fa0/1', dstHost: 'Guest', dstMac: 'DD:44', vlan: 10 },
    ];

    const sendFrame = (p: (typeof presets)[number]) => {
      const vlan = p.vlan ?? 10;
      const srcAlready = camTable.some((e) => e.mac === p.srcMac && e.vlan === vlan);
      const nextTable = srcAlready
        ? camTable
        : [...camTable, { mac: p.srcMac, port: p.srcPort, vlan }];

      const dstHostObj = hosts.find((h) => h.mac === p.dstMac);
      const dstEntry = nextTable.find((e) => e.mac === p.dstMac && e.vlan === vlan);

      setCamTable(nextTable);

      if (dstHostObj && dstHostObj.vlan !== vlan) {
        setLastSwitchAction('DROP');
        setLastSwitchEvent(
          `Blocked by L2 isolation: ${p.srcHost} is VLAN ${vlan}, ${p.dstHost} is VLAN ${dstHostObj.vlan} — never crosses without a Router/SVI!`
        );
      } else if (dstEntry) {
        setLastSwitchAction('UNICAST');
        setLastSwitchEvent(
          `LEARNED ${p.srcMac}@${p.srcPort} -> FOUND ${p.dstMac} on ${dstEntry.port} -> Unicast direct switch (no flooding)!`
        );
      } else {
        setLastSwitchAction('FLOOD');
        setLastSwitchEvent(
          `LEARNED ${p.srcMac}@${p.srcPort} -> ${p.dstMac} UNKNOWN in VLAN ${vlan} -> FLOODED out all other VLAN ${vlan} ports!`
        );
      }
    };

    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="table-walker"
        anchorRule="Learn on Source MAC | Forward/Flood by Destination MAC inside same VLAN"
        keyInsight={lastSwitchEvent}
        onReset={handleReset}
        onClose={onClose}
        predictGateNode={
          config.predictGate ? (
            <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
          ) : undefined
        }
        controls={
          <div className="flex flex-wrap items-center gap-1.5 w-full">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => sendFrame(p)}
                className="visualizer-panel inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium hover:opacity-85"
              >
                <Send className="h-3 w-3" style={{ color: 'var(--viz-accent)' }} />
                Send {p.label}
              </button>
            ))}
          </div>
        }
        inspector={
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider visualizer-muted">
                Live CAM / MAC Table
              </span>
              {lastSwitchAction && (
                <span
                  className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold"
                  style={{
                    color:
                      lastSwitchAction === 'UNICAST'
                        ? 'var(--viz-good)'
                        : lastSwitchAction === 'DROP'
                        ? 'var(--viz-bad)'
                        : 'var(--viz-warn)',
                    backgroundColor: 'var(--viz-surface-alt)',
                  }}
                >
                  {lastSwitchAction}
                </span>
              )}
            </div>
            {camTable.length === 0 ? (
              <div className="visualizer-muted rounded border border-dashed p-3 text-center text-[11px]">
                Table empty (0 entries)
              </div>
            ) : (
              <div className="space-y-1">
                {camTable.map((row) => (
                  <div
                    key={`${row.vlan}-${row.mac}`}
                    className="visualizer-panel-alt flex justify-between rounded border px-2.5 py-1 font-mono text-[11px]"
                  >
                    <span>{row.mac}</span>
                    <span>{row.port} (V{row.vlan})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        }
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {hosts.map((h) => {
            const learned = camTable.some((c) => c.mac === h.mac);
            return (
              <div
                key={h.id}
                className="visualizer-panel rounded-lg border p-3 text-center space-y-1"
                style={{
                  borderColor: learned ? 'var(--viz-good)' : 'var(--viz-border)',
                }}
              >
                <div className="text-xs font-bold">{h.label}</div>
                <div className="font-mono text-[11px]" style={{ color: 'var(--viz-accent)' }}>
                  {h.mac}
                </div>
                <div className="font-mono text-[10px] visualizer-muted">
                  {h.port} • VLAN {h.vlan}
                </div>
              </div>
            );
          })}
        </div>
      </VisualizerShell>
    );
  }

  if (config.mode === 'nat-conntrack') {
    const addOutbound = (idx: number) => {
      const clients = ['192.168.1.10:51204', '192.168.1.25:49811'];
      const pubs = ['203.0.113.5:61001', '203.0.113.5:61002'];
      const inside = clients[idx % 2];
      const translated = pubs[idx % 2];
      setNatFlows((prev) => {
        if (prev.some((f) => f.inside === inside)) return prev;
        return [
          ...prev,
          { id: Date.now() + idx, inside, translated, outside: '93.184.216.34:443', state: 'ESTABLISHED' },
        ];
      });
      setNatLog(`Outbound SYN created PAT tuple: ${inside} -> translated to ${translated}`);
    };

    const testReturn = () => {
      if (natFlows.length === 0) {
        setNatLog('Unsolicited Inbound Packet to 203.0.113.5:61001 DROPPED — no matching entry in NAT/Conntrack table!');
      } else {
        setNatLog(
          `Return packet matches ${natFlows[0].translated} -> automatically translated back to ${natFlows[0].inside}!`
        );
      }
    };

    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="table-walker"
        anchorRule="Outbound creates PAT 4-tuple | Unsolicited inbound without a matching row drops"
        keyInsight={natLog}
        onReset={handleReset}
        onClose={onClose}
        controls={
          <div className="flex flex-wrap gap-2 w-full">
            <button
              type="button"
              onClick={() => addOutbound(0)}
              className="visualizer-panel rounded border px-2.5 py-1 text-[11px] font-medium"
            >
              1. PC-1 Outbound SYN
            </button>
            <button
              type="button"
              onClick={() => addOutbound(1)}
              className="visualizer-panel rounded border px-2.5 py-1 text-[11px] font-medium"
            >
              2. PC-2 Outbound SYN
            </button>
            <button
              type="button"
              onClick={testReturn}
              className="visualizer-panel rounded border px-2.5 py-1 text-[11px] font-medium"
              style={{ borderColor: 'var(--viz-accent)', color: 'var(--viz-accent)' }}
            >
              3. Test Inbound Reply
            </button>
          </div>
        }
      >
        <div className="space-y-1.5 font-mono text-xs">
          <div className="grid grid-cols-4 gap-2 text-[10px] uppercase visualizer-muted px-2">
            <span>Inside Local</span>
            <span>Translated Global</span>
            <span>Remote Server</span>
            <span>State</span>
          </div>
          {natFlows.length === 0 ? (
            <div className="visualizer-panel rounded-lg border border-dashed p-4 text-center visualizer-muted text-[11px]">
              PAT / Conntrack Table Empty (Inbound connections drop by default)
            </div>
          ) : (
            natFlows.map((f) => (
              <div key={f.id} className="visualizer-panel grid grid-cols-4 gap-2 rounded-lg border px-2.5 py-2 text-[11px]">
                <span>{f.inside}</span>
                <span style={{ color: 'var(--viz-warn)' }}>{f.translated}</span>
                <span>{f.outside}</span>
                <span style={{ color: 'var(--viz-good)' }}>{f.state}</span>
              </div>
            ))
          )}
        </div>
      </VisualizerShell>
    );
  }

  // Routing Longest Prefix Match (LPM) Arena
  const baseRoutes = config.routes || [
    { prefix: '0.0.0.0/0', maskBits: 0, networkInt: 0, nextHop: 'ISP-GW (203.0.113.1)', iface: 'eth0', protocol: 'Static' },
    { prefix: '10.1.0.0/16', maskBits: 16, networkInt: 0, nextHop: 'Core-R2', iface: 'eth1', protocol: 'OSPF' },
    { prefix: '10.1.1.0/24', maskBits: 24, networkInt: 0, nextHop: 'Branch-R3', iface: 'eth2', protocol: 'OSPF' },
    { prefix: '10.1.1.0/28', maskBits: 28, networkInt: 0, nextHop: 'Finance-R4', iface: 'eth3', protocol: 'Static' },
  ];
  const activeRoutes = baseRoutes.filter((r) => !disabledPrefixes.includes(r.prefix));
  const lpm = resolveLongestPrefixMatch(dstIp, activeRoutes);

  return (
    <VisualizerShell
      title={spec.title}
      objective={spec.objective}
      difficulty={spec.difficulty}
      primitive="table-walker"
      anchorRule="LPM Rule: Among ALL matching routes, the LONGEST prefix mask (e.g., /28 > /24 > /16 > /0) always wins!"
      keyInsight={
        lpm.winner
          ? `For ${dstIp}, ${lpm.results.filter((r) => r.matches).length} routes match — ${lpm.winner.prefix} wins (${lpm.winner.maskBits} bits) -> forwarding to ${lpm.winner.nextHop}.`
          : 'Enter a valid IPv4 destination address (e.g. 10.1.1.5).'
      }
      onReset={handleReset}
      onClose={onClose}
      predictGateNode={
        config.predictGate ? (
          <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
        ) : undefined
      }
      controls={
        <div className="flex flex-wrap items-center gap-2 w-full">
          <label className="inline-flex items-center gap-1.5 text-xs">
            <span className="visualizer-muted">Dst IP:</span>
            <input
              type="text"
              value={dstIp}
              onChange={(e) => setDstIp(e.target.value)}
              className="visualizer-panel w-32 rounded border px-2 py-1 font-mono text-xs"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {(config.testIps || ['10.1.1.5', '10.1.1.25', '10.1.9.10', '8.8.8.8']).map((ip) => (
              <button
                key={ip}
                type="button"
                onClick={() => setDstIp(ip)}
                className="visualizer-panel rounded border px-2 py-0.5 font-mono text-[10px]"
                style={{
                  borderColor: dstIp === ip ? 'var(--viz-accent)' : 'var(--viz-border)',
                  color: dstIp === ip ? 'var(--viz-accent)' : 'var(--viz-text)',
                }}
              >
                {ip}
              </button>
            ))}
          </div>
          {disabledPrefixes.length > 0 && (
            <button
              type="button"
              onClick={() => setDisabledPrefixes([])}
              className="visualizer-panel inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px]"
            >
              <RotateCcw className="h-2.5 w-2.5" />
              Restore Routes
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-2">
        {baseRoutes.map((route) => {
          const isDisabled = disabledPrefixes.includes(route.prefix);
          const evalRow = lpm.results.find((r) => r.prefix === route.prefix);
          const won = evalRow?.isWinner && !isDisabled;
          const matched = evalRow?.matches && !isDisabled;

          return (
            <div
              key={route.prefix}
              className="visualizer-panel flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition"
              style={{
                opacity: isDisabled ? 0.45 : 1,
                borderColor: won
                  ? 'var(--viz-good)'
                  : matched
                  ? 'var(--viz-accent)'
                  : 'var(--viz-border)',
                backgroundColor: won ? 'rgba(105,185,154,0.14)' : 'var(--viz-surface)',
              }}
            >
              <div className="flex items-center gap-2.5">
                <span className="font-mono font-bold text-sm w-32">{route.prefix}</span>
                <span className="rounded px-1.5 py-0.5 font-mono text-[10px] visualizer-panel-alt border">
                  {route.protocol} • /{route.maskBits}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span className="visualizer-muted">{route.nextHop} ({route.iface})</span>
                {won ? (
                  <span className="inline-flex items-center gap-1 font-bold" style={{ color: 'var(--viz-good)' }}>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    WINNER ({route.maskBits}b)
                  </span>
                ) : matched ? (
                  <span style={{ color: 'var(--viz-accent)' }}>Matches (Shorter)</span>
                ) : isDisabled ? (
                  <span>Down</span>
                ) : (
                  <span className="visualizer-muted">No Match</span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setDisabledPrefixes((prev) =>
                      prev.includes(route.prefix)
                        ? prev.filter((p) => p !== route.prefix)
                        : [...prev, route.prefix]
                    )
                  }
                  className="visualizer-panel-alt rounded border px-2 py-0.5 text-[10px]"
                >
                  {isDisabled ? 'Up' : 'Shut'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </VisualizerShell>
  );
}
