import { ArrowRight, Layers, Network, Router, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

interface MacEntry {
  mac: string;
  port: string;
  vlan: number;
}

const ROUTES = [
  { prefix: '0.0.0.0/0', cidr: 0, nextHop: '203.0.113.1', proto: 'Static Default', ad: 1 },
  { prefix: '10.10.0.0/16', cidr: 16, nextHop: '172.16.0.2', proto: 'OSPF', ad: 110 },
  { prefix: '10.10.20.0/24', cidr: 24, nextHop: '172.16.0.6', proto: 'Static Specific', ad: 1 },
  { prefix: '10.10.20.64/26', cidr: 26, nextHop: 'Direct VLAN20', proto: 'Connected', ad: 0 },
];

function ipInPrefix(ip: string, prefix: string): boolean {
  const [net, bitsStr] = prefix.split('/');
  const bits = Number(bitsStr);
  const toInt = (s: string) =>
    s
      .split('.')
      .reduce((acc, oct) => ((acc << 8) | (Number(oct) & 255)) >>> 0, 0);
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  return (toInt(ip) & mask) === (toInt(net) & mask);
}

export function SwitchVlanNatLab() {
  const [tab, setTab] = useState<'switch' | 'vlan' | 'routing'>('switch');

  // Switch MAC table learning state
  const [macTable, setMacTable] = useState<MacEntry[]>([
    { mac: 'AA:11', port: 'Gi0/1', vlan: 10 },
  ]);
  const [srcMac, setSrcMac] = useState('BB:22');
  const [srcPort, setSrcPort] = useState('Gi0/2');
  const [dstMac, setDstMac] = useState('CC:33');
  const [lastAction, setLastAction] = useState(
    'Send a frame to watch the Switch learn Source MAC and decide Unicast Forward vs Unknown Broadcast Flood!'
  );
  const [unicastTested, setUnicastTested] = useState(false);

  // VLAN 802.1Q trunk vs access state
  const [portAVlan, setPortAVlan] = useState(10);
  const [portBVlan, setPortBVlan] = useState(20);
  const [linkType, setLinkType] = useState<'access' | 'trunk'>('access');
  const [nativeMismatch, setNativeMismatch] = useState(false);

  // Longest Prefix Match solver
  const [testIp, setTestIp] = useState('10.10.20.75');

  const sendFrame = () => {
    const cleanSrc = srcMac.trim().toUpperCase();
    const cleanDst = dstMac.trim().toUpperCase();
    const existingSrc = macTable.find((m) => m.mac === cleanSrc);
    const updated = existingSrc
      ? macTable.map((m) => (m.mac === cleanSrc ? { ...m, port: srcPort } : m))
      : [...macTable, { mac: cleanSrc, port: srcPort, vlan: 10 }];
    setMacTable(updated);

    const target = updated.find((m) => m.mac === cleanDst);
    if (cleanDst === 'FF:FF' || !target) {
      setLastAction(
        `LEARNED [${cleanSrc} -> ${srcPort}] | DST ${cleanDst} unknown/broadcast -> FLOODED out ALL ports except ${srcPort}!`
      );
    } else {
      setUnicastTested(true);
      setLastAction(
        `LEARNED [${cleanSrc} -> ${srcPort}] | DST ${cleanDst} FOUND on ${target.port} -> UNICAST forwarded strictly ${srcPort} <-> ${target.port}!`
      );
    }
  };

  const matchedRoutes = ROUTES.filter((r) => ipInPrefix(testIp.trim(), r.prefix)).sort(
    (a, b) => b.cidr - a.cidr
  );
  const winnerRoute = matchedRoutes[0];

  const vlanAllowed =
    !nativeMismatch && (portAVlan === portBVlan || linkType === 'trunk');

  const missions = [
    {
      id: 'm-sw',
      title: 'Trigger a Switch Unicast Forward',
      hint: 'Learn a destination MAC first (e.g. BB:22 on Gi0/2), then send a frame TO BB:22.',
      passed: unicastTested,
    },
    {
      id: 'm-vlan',
      title: 'Fix 802.1Q Cross-Switch VLAN Trunk',
      hint: 'Switch to VLAN tab -> enable Trunk (802.1Q Tagged) with Native Mismatch OFF.',
      passed: linkType === 'trunk' && !nativeMismatch,
    },
    {
      id: 'm-lpm',
      title: 'Hit the /26 Connected Longest Prefix',
      hint: 'In LPM Routing tab, enter an IP inside 10.10.20.64/26 (e.g. 10.10.20.75).',
      passed: winnerRoute?.cidr === 26,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        {(
          [
            ['switch', 'Switch MAC Learning & Flooding'],
            ['vlan', '802.1Q VLAN Trunking & Native Tag'],
            ['routing', 'Router Longest Prefix Match (LPM)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === id
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'switch' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Network className="h-4 w-4" />
            SWITCH MAC TABLE SIMULATOR (VOL 1 CH 6–7)
          </div>
          <div className="grid gap-3 md:grid-cols-4">
            <label className="text-xs">
              <span className="text-slate-400">Src MAC</span>
              <input
                value={srcMac}
                onChange={(e) => setSrcMac(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-white"
              />
            </label>
            <label className="text-xs">
              <span className="text-slate-400">Ingress Port</span>
              <select
                value={srcPort}
                onChange={(e) => setSrcPort(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-cyan-300"
              >
                {['Gi0/1', 'Gi0/2', 'Gi0/3', 'Gi0/4'].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label className="text-xs">
              <span className="text-slate-400">Dst MAC (try BB:22 or CC:33)</span>
              <input
                value={dstMac}
                onChange={(e) => setDstMac(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-white"
              />
            </label>
            <div className="flex items-end">
              <button
                type="button"
                onClick={sendFrame}
                className="w-full rounded-xl bg-cyan-500 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                Send Ethernet Frame
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 p-3 font-mono text-xs text-cyan-100">
            {lastAction}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
            <div className="mb-2 text-xs font-bold text-white">Live CAM / MAC Address Table</div>
            <div className="grid gap-2 sm:grid-cols-3 font-mono text-xs">
              {macTable.map((m) => (
                <div key={m.mac} className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 flex justify-between">
                  <span className="text-emerald-300">{m.mac}</span>
                  <span className="text-cyan-300">{m.port}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'vlan' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Layers className="h-4 w-4" />
            802.1Q VLAN TRUNK &amp; NATIVE MISMATCH SIMULATOR (VOL 1 CH 8)
          </div>
          <div className="grid gap-4 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="text-slate-400">Host A Port VLAN</span>
              <select
                value={portAVlan}
                onChange={(e) => setPortAVlan(Number(e.target.value))}
                className="mt-1.5 w-full rounded bg-slate-900 px-2.5 py-1.5 font-mono text-white"
              >
                <option value={10}>VLAN 10 (Staff)</option>
                <option value={20}>VLAN 20 (SOC/Servers)</option>
              </select>
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="text-slate-400">Switch-to-Switch Uplink Mode</span>
              <select
                value={linkType}
                onChange={(e) => setLinkType(e.target.value as 'access' | 'trunk')}
                className="mt-1.5 w-full rounded bg-slate-900 px-2.5 py-1.5 font-mono text-cyan-300"
              >
                <option value="access">Access (Untagged Single VLAN)</option>
                <option value="trunk">Trunk (802.1Q Tagged Multi-VLAN)</option>
              </select>
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="text-slate-400">Host B Port VLAN</span>
              <select
                value={portBVlan}
                onChange={(e) => setPortBVlan(Number(e.target.value))}
                className="mt-1.5 w-full rounded bg-slate-900 px-2.5 py-1.5 font-mono text-white"
              >
                <option value={10}>VLAN 10 (Staff)</option>
                <option value={20}>VLAN 20 (SOC/Servers)</option>
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs text-amber-200">
            <input
              type="checkbox"
              checked={nativeMismatch}
              onChange={(e) => setNativeMismatch(e.target.checked)}
            />
            Simulate Native VLAN Mismatch (VLAN 1 vs VLAN 99 — creates VLAN hopping risk!)
          </label>
          <div
            className={`rounded-xl border p-4 text-xs font-medium ${
              vlanAllowed
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            <ShieldCheck className="inline h-4 w-4 mr-2" />
            {nativeMismatch
              ? 'BLOCKED / SECURITY RISK: Native VLAN mismatch leaks untagged frames across VLANs & triggers CDP/STP warnings!'
              : linkType === 'trunk'
              ? '802.1Q TRUNK ACTIVE: Tagged VLAN 10 & VLAN 20 frames stay isolated across switch uplinks (inter-VLAN traffic requires L3 Router/SVI).'
              : portAVlan === portBVlan
              ? 'SAME ACCESS VLAN: Direct L2 traffic allowed inside single VLAN.'
              : 'ISOLATED: Access link blocks cross-VLAN traffic — switch uplink to 802.1Q Trunk + SVI routing!'}
          </div>
        </div>
      )}

      {tab === 'routing' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Router className="h-4 w-4" />
            LONGEST PREFIX MATCH (LPM) ROUTING TABLE SOLVER (VOL 1 CH 18–20)
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              value={testIp}
              onChange={(e) => setTestIp(e.target.value)}
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-sm text-cyan-300"
            />
            <div className="flex gap-1.5 text-xs">
              {['10.10.20.75', '10.10.20.12', '10.10.5.5', '8.8.8.8'].map((ip) => (
                <button
                  key={ip}
                  type="button"
                  onClick={() => setTestIp(ip)}
                  className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 font-mono text-slate-300 hover:border-cyan-500"
                >
                  {ip}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {ROUTES.map((r) => {
              const matches = ipInPrefix(testIp.trim(), r.prefix);
              const isWinner = winnerRoute?.prefix === r.prefix;
              return (
                <div
                  key={r.prefix}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 font-mono text-xs ${
                    isWinner
                      ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                      : matches
                      ? 'border-cyan-500/40 bg-cyan-500/5 text-slate-300'
                      : 'border-slate-800 bg-slate-950/60 text-slate-500'
                  }`}
                >
                  <span>
                    {r.prefix} ({r.proto}, AD={r.ad}) <ArrowRight className="inline h-3 w-3 mx-1" /> {r.nextHop}
                  </span>
                  <span className="font-bold">
                    {isWinner ? 'WINNER (Longest Prefix!)' : matches ? 'Matches (More General)' : 'No Match'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
