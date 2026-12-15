import {
  AlertTriangle,
  ArrowRight,
  Laptop,
  Network,
  Printer,
  Router,
  Server,
  ShieldAlert,
  Smartphone,
  Tv,
  Wifi,
} from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

type DeviceId = 'laptop' | 'phone' | 'tv' | 'printer';
type ScenarioId =
  | 'normal'
  | 'wan_unplugged'
  | 'wifi_off'
  | 'guest_isolation'
  | 'fw_block'
  | 'arp_spoof'
  | 'rogue_ap';
type TargetId = 'printer_lan' | 'dns_server' | 'web_server';

interface DeviceNode {
  id: DeviceId;
  label: string;
  ip: string;
  mac: string;
  os: string;
}

const DEVICES: DeviceNode[] = [
  { id: 'laptop', label: 'Laptop', ip: '192.168.1.42', mac: 'aa:bb:cc:11:22:33', os: 'Kali / Windows' },
  { id: 'phone', label: 'Phone', ip: '192.168.1.68', mac: '44:85:00:ab:12:90', os: 'Android / iOS' },
  { id: 'tv', label: 'Smart TV', ip: '192.168.1.91', mac: '7c:dd:90:55:19:02', os: 'Embedded Linux' },
  { id: 'printer', label: 'LAN Printer', ip: '192.168.1.120', mac: '00:1b:a9:88:71:4f', os: 'JetDirect (9100)' },
];

const SCENARIOS: { id: ScenarioId; label: string; badge: string; desc: string }[] = [
  {
    id: 'normal',
    label: 'Normal Path',
    badge: 'HEALTHY',
    desc: 'Frame crosses Switch -> Router performs NAT/PAT -> routes across ISP to Target Server.',
  },
  {
    id: 'wan_unplugged',
    label: 'WAN Unplugged',
    badge: 'L1 / ISP DOWN',
    desc: 'Local LAN devices (Switch/Printer) remain reachable via ARP, but Outside Internet stops at Router WAN.',
  },
  {
    id: 'wifi_off',
    label: 'Wi-Fi / NIC Off',
    badge: 'L1 CLIENT FAIL',
    desc: 'Device radio/cable is disconnected: ARP fails locally and no frames even reach the Switch.',
  },
  {
    id: 'guest_isolation',
    label: 'Guest Isolation',
    badge: 'AP L2 POLICY',
    desc: 'AP drops peer-to-peer LAN frames (e.g., Phone -> Smart TV) while permitting outbound Internet.',
  },
  {
    id: 'fw_block',
    label: 'Firewall Block (443)',
    badge: 'L3/L4 DROP',
    desc: 'Packet reaches the Gateway Firewall and hits a Deny TCP/443 rule before leaving to ISP.',
  },
  {
    id: 'arp_spoof',
    label: 'ARP Spoofing (MitM)',
    badge: 'ATTACK • L2',
    desc: 'Attacker sends gratuitous ARP claiming Router MAC belongs to Attacker — traffic detours through Attacker!',
  },
  {
    id: 'rogue_ap',
    label: 'Rogue AP / Evil Twin',
    badge: 'ATTACK • WI-FI',
    desc: 'Client associates with fake SSID broadcasting stronger signal; attacker inspects DNS & cleartext HTTP.',
  },
];

const TARGETS: { id: TargetId; label: string; ip: string; isExternal: boolean; port: number }[] = [
  { id: 'web_server', label: 'Outside Web Server (HTTPS 443)', ip: '93.184.216.34', isExternal: true, port: 443 },
  { id: 'dns_server', label: 'Public DNS (1.1.1.1:53)', ip: '1.1.1.1', isExternal: true, port: 53 },
  { id: 'printer_lan', label: 'LAN Printer (192.168.1.120:9100)', ip: '192.168.1.120', isExternal: false, port: 9100 },
];

export function TopologyPacketLab() {
  const [deviceId, setDeviceId] = useState<DeviceId>('laptop');
  const [scenario, setScenario] = useState<ScenarioId>('normal');
  const [targetId, setTargetId] = useState<TargetId>('web_server');
  const [activeLayer, setActiveLayer] = useState<'L2' | 'L3' | 'L4' | 'L7'>('L3');

  const device = DEVICES.find((d) => d.id === deviceId)!;
  const target = TARGETS.find((t) => t.id === targetId)!;
  const activeScenario = SCENARIOS.find((s) => s.id === scenario)!;

  // Evaluate reachability & exact break point
  let canReachLan = scenario !== 'wifi_off' && scenario !== 'guest_isolation';
  let canReachWan =
    scenario === 'normal' || scenario === 'guest_isolation' || scenario === 'arp_spoof' || scenario === 'rogue_ap';
  if (deviceId === 'printer' && targetId === 'printer_lan') {
    canReachLan = scenario !== 'wifi_off';
  }

  const packetSucceeds = target.isExternal ? canReachWan : canReachLan;

  const hop1SrcMac = device.mac;
  const hop1DstMac =
    scenario === 'arp_spoof'
      ? 'de:ad:c0:de:00:99 (Attacker!)'
      : target.isExternal
      ? '00:11:22:33:44:01 (Router LAN)'
      : '00:1b:a9:88:71:4f (LAN Printer)';

  const natSrcIp = target.isExternal && scenario !== 'wan_unplugged' && scenario !== 'wifi_off'
    ? '203.0.113.10 (Public NAT)'
    : device.ip;

  const DeviceIcon =
    deviceId === 'laptop'
      ? Laptop
      : deviceId === 'phone'
      ? Smartphone
      : deviceId === 'tv'
      ? Tv
      : Printer;

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner
        missions={[
          {
            id: 'top-wan',
            title: 'Test WAN Link Down vs LAN',
            hint: 'Select "WAN Unplugged" and verify LAN target still works while Web fails.',
            passed: scenario === 'wan_unplugged',
          },
          {
            id: 'top-arp',
            title: 'Observe ARP Spoofing MitM',
            hint: 'Enable "ARP Spoofing" and inspect the hijacked Hop 1 Dst MAC.',
            passed: scenario === 'arp_spoof',
          },
        ]}
      />
      {/* Header */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-300">
              <Network className="h-4 w-4" />
              NET LAB 01 • INTERACTIVE TOPOLOGY &amp; PACKET FLOW STUDIO
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              Choose a device, change one condition, and watch what happens on the wire
            </h2>
          </div>
          <div
            className={`rounded-xl border px-3.5 py-2 font-mono text-xs font-bold ${
              packetSucceeds
                ? scenario === 'arp_spoof' || scenario === 'rogue_ap'
                  ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                  : 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                : 'border-rose-500/60 bg-rose-500/15 text-rose-300'
            }`}
          >
            {packetSucceeds
              ? scenario === 'arp_spoof' || scenario === 'rogue_ap'
                ? 'INTERCEPTED (MITM ACTIVE)'
                : 'DELIVERY SUCCEEDED'
              : 'PACKET DROPPED'}
          </div>
        </div>

        {/* Row 1: Choose Device & Destination */}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              1. Choose something you already use (Source Device)
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {DEVICES.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDeviceId(d.id)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                    deviceId === d.id
                      ? 'border-cyan-400 bg-cyan-500/15 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="font-semibold">{d.label}</div>
                  <div className="font-mono text-[10px] text-cyan-300">{d.ip}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              2. Choose Target Destination
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {TARGETS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTargetId(t.id)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                    targetId === t.id
                      ? 'border-emerald-400 bg-emerald-500/15 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="line-clamp-1 font-semibold">{t.label}</div>
                  <div className="font-mono text-[10px] text-emerald-300">{t.ip}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Change One Thing Toggles */}
        <div className="mt-4">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            3. Change One Thing (Live Fault &amp; Attack Toggles)
          </div>
          <div className="flex flex-wrap gap-2">
            {SCENARIOS.map((sc) => {
              const active = scenario === sc.id;
              const isAttack = sc.badge.includes('ATTACK');
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setScenario(sc.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? isAttack
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : sc.id === 'normal'
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : 'border-rose-400 bg-rose-500/20 text-rose-200'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {sc.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-300">
            <span className="mr-2 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
              {activeScenario.badge}
            </span>
            {activeScenario.desc}
          </p>
        </div>
      </div>

      {/* Live Topology Diagram: YOUR HOME NETWORK vs OUTSIDE YOUR HOME */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800 bg-[#070c16] p-5 lg:col-span-8">
          <div className="mb-3 flex items-center justify-between text-[11px] font-mono">
            <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-cyan-300">
              YOUR HOME / OFFICE LAN (192.168.1.0/24)
            </span>
            <span className="rounded bg-violet-500/15 px-2 py-0.5 text-violet-300">
              OUTSIDE YOUR HOME (PUBLIC WAN)
            </span>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950/70 p-4">
            <svg viewBox="0 0 760 260" className="h-60 w-full">
              {/* Zone divider */}
              <line
                x1="460"
                y1="14"
                x2="460"
                y2="246"
                stroke="#334155"
                strokeDasharray="5 5"
                strokeWidth="1.5"
              />
              <text x="200" y="24" fill="#64748b" fontSize="10" fontFamily="monospace">
                PRIVATE LAN (NAT INSIDE)
              </text>
              <text x="515" y="24" fill="#64748b" fontSize="10" fontFamily="monospace">
                PUBLIC INTERNET (WAN)
              </text>

              {/* Link 1: Device -> Switch/AP */}
              <line
                x1="115"
                y1="120"
                x2="235"
                y2="120"
                stroke={scenario === 'wifi_off' ? '#ef4444' : scenario === 'rogue_ap' ? '#f59e0b' : '#22d3ee'}
                strokeWidth="3"
                className={scenario === 'wifi_off' ? '' : 'animate-packet-dash'}
              />

              {/* Link 2: Switch -> Router OR Switch -> LAN Printer */}
              {target.isExternal ? (
                <line
                  x1="285"
                  y1="120"
                  x2="415"
                  y2="120"
                  stroke={
                    scenario === 'wifi_off'
                      ? '#334155'
                      : scenario === 'arp_spoof'
                      ? '#f59e0b'
                      : '#22d3ee'
                  }
                  strokeWidth="3"
                  className={scenario === 'wifi_off' ? '' : 'animate-packet-dash'}
                />
              ) : (
                <line
                  x1="260"
                  y1="145"
                  x2="260"
                  y2="210"
                  stroke={
                    scenario === 'wifi_off' || scenario === 'guest_isolation'
                      ? '#ef4444'
                      : '#10b981'
                  }
                  strokeWidth="3"
                  className={
                    scenario === 'wifi_off' || scenario === 'guest_isolation'
                      ? ''
                      : 'animate-packet-dash'
                  }
                />
              )}

              {/* Link 3: Router -> ISP -> Remote Server */}
              <line
                x1="465"
                y1="120"
                x2="650"
                y2="120"
                stroke={
                  !target.isExternal
                    ? '#1e293b'
                    : scenario === 'wan_unplugged' || scenario === 'fw_block' || scenario === 'wifi_off'
                    ? '#ef4444'
                    : '#10b981'
                }
                strokeWidth="3"
                className={
                  target.isExternal && canReachWan ? 'animate-packet-dash' : ''
                }
              />

              {/* Attacker MitM Detour Indicator */}
              {(scenario === 'arp_spoof' || scenario === 'rogue_ap') && (
                <g>
                  <path
                    d="M 260 95 L 340 48 L 430 95"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                    className="animate-packet-dash"
                  />
                  <rect x="292" y="34" width="108" height="28" rx="6" fill="#451a03" stroke="#f59e0b" />
                  <text x="346" y="52" textAnchor="middle" fill="#fde68a" fontSize="10" fontFamily="monospace">
                    {scenario === 'arp_spoof' ? 'MITM ATTACKER' : 'EVIL TWIN AP'}
                  </text>
                </g>
              )}

              {/* Device Node */}
              <g>
                <rect x="30" y="92" width="90" height="56" rx="10" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
                <text x="75" y="116" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">
                  {device.label}
                </text>
                <text x="75" y="133" textAnchor="middle" fill="#67e8f9" fontSize="9.5" fontFamily="monospace">
                  {device.ip}
                </text>
              </g>

              {/* Switch / AP Node */}
              <g>
                <rect
                  x="220"
                  y="92"
                  width="85"
                  height="56"
                  rx="10"
                  fill="#0f172a"
                  stroke={scenario === 'rogue_ap' ? '#f59e0b' : '#38bdf8'}
                  strokeWidth="2"
                />
                <text x="262" y="116" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">
                  Switch / AP
                </text>
                <text x="262" y="133" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
                  L2 Frames
                </text>
              </g>

              {/* LAN Printer Node */}
              <g>
                <rect
                  x="202"
                  y="196"
                  width="120"
                  height="46"
                  rx="8"
                  fill="#0f172a"
                  stroke={!target.isExternal ? '#10b981' : '#334155'}
                  strokeWidth="2"
                />
                <text x="262" y="216" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="bold">
                  LAN Printer
                </text>
                <text x="262" y="232" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontFamily="monospace">
                  192.168.1.120
                </text>
              </g>

              {/* Border Router / Firewall Node */}
              <g>
                <rect
                  x="412"
                  y="86"
                  width="96"
                  height="68"
                  rx="10"
                  fill="#0f172a"
                  stroke={scenario === 'fw_block' || scenario === 'wan_unplugged' ? '#ef4444' : '#a78bfa'}
                  strokeWidth="2"
                />
                <text x="460" y="112" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">
                  Router + FW
                </text>
                <text x="460" y="128" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontFamily="monospace">
                  NAT + ACL
                </text>
                <text x="460" y="142" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
                  .1.1 | 203.0.113.10
                </text>
              </g>

              {/* Target Public Server */}
              <g>
                <rect
                  x="615"
                  y="90"
                  width="120"
                  height="60"
                  rx="10"
                  fill="#0f172a"
                  stroke={target.isExternal && canReachWan ? '#10b981' : '#475569'}
                  strokeWidth="2"
                />
                <text x="675" y="114" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="bold">
                  {target.id === 'dns_server' ? 'DNS Resolver' : 'Target Server'}
                </text>
                <text x="675" y="132" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontFamily="monospace">
                  {target.isExternal ? target.ip : 'Not Used (LAN)'}
                </text>
              </g>

              {/* Break X Marker */}
              {!packetSucceeds && (
                <g>
                  <circle
                    cx={scenario === 'wifi_off' ? 175 : scenario === 'guest_isolation' ? 260 : 540}
                    cy={scenario === 'guest_isolation' ? 174 : 120}
                    r="14"
                    fill="#7f1d1d"
                    stroke="#ef4444"
                    strokeWidth="2"
                  />
                  <text
                    x={scenario === 'wifi_off' ? 175 : scenario === 'guest_isolation' ? 260 : 540}
                    y={scenario === 'guest_isolation' ? 179 : 125}
                    textAnchor="middle"
                    fill="#fecaca"
                    fontSize="13"
                    fontWeight="bold"
                  >
                    X
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Hop-by-Hop L2 vs L3 Truth Table */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
              <div className="font-mono text-[10px] font-bold text-cyan-300">
                HOP 1 (LOCAL LAN SEGMENT)
              </div>
              <div className="mt-1.5 space-y-1 font-mono text-[11px] text-slate-300">
                <div>Src MAC: {hop1SrcMac}</div>
                <div className={scenario === 'arp_spoof' ? 'text-amber-300' : 'text-slate-300'}>
                  Dst MAC: {hop1DstMac}
                </div>
                <div className="text-emerald-300">Src IP: {device.ip} -&gt; Dst IP: {target.ip}</div>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
              <div className="font-mono text-[10px] font-bold text-violet-300">
                HOP 2 (OUTSIDE ROUTER / POST-NAT)
              </div>
              <div className="mt-1.5 space-y-1 font-mono text-[11px] text-slate-300">
                <div>Src MAC: Router WAN MAC (rewritten!)</div>
                <div>Dst MAC: ISP Next-Hop MAC</div>
                <div className="text-emerald-300">
                  Src IP: {natSrcIp} -&gt; Dst IP: {target.ip}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Interactive Encapsulation / Header Inspector */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-cyan-300">
                LIVE HEADER INSPECTOR
              </span>
              <DeviceIcon className="h-4 w-4 text-slate-400" />
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {(['L2', 'L3', 'L4', 'L7'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setActiveLayer(lvl)}
                  className={`rounded-lg border py-1.5 font-mono text-xs font-bold transition ${
                    activeLayer === lvl
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-4 font-mono text-xs space-y-2">
              {activeLayer === 'L2' && (
                <>
                  <div className="text-cyan-300 font-bold">Ethernet II / 802.11 Frame</div>
                  <div className="text-slate-300">Src MAC: {hop1SrcMac}</div>
                  <div className="text-slate-300">Dst MAC: {hop1DstMac}</div>
                  <div className="text-slate-400">EtherType: 0x0800 (IPv4)</div>
                  <div className="pt-2 text-[11px] font-sans text-slate-400">
                    Switches forward purely using this L2 Destination MAC table. Every router rewrites these MACs.
                  </div>
                </>
              )}
              {activeLayer === 'L3' && (
                <>
                  <div className="text-emerald-300 font-bold">IPv4 Header (20 Bytes)</div>
                  <div className="text-slate-300">Src IP: {device.ip}</div>
                  <div className="text-slate-300">Dst IP: {target.ip}</div>
                  <div className="text-slate-400">TTL: 64 | Proto: {target.port === 53 ? '17 (UDP)' : '6 (TCP)'}</div>
                  <div className="pt-2 text-[11px] font-sans text-slate-400">
                    Router uses Longest Prefix Match against Dst IP, decrements TTL by 1, and applies PAT/NAT at WAN.
                  </div>
                </>
              )}
              {activeLayer === 'L4' && (
                <>
                  <div className="text-amber-300 font-bold">
                    {target.port === 53 ? 'UDP Datagram (8B Header)' : 'TCP Segment (20B Header)'}
                  </div>
                  <div className="text-slate-300">Src Port: 54822 (ephemeral)</div>
                  <div className="text-slate-300">Dst Port: {target.port}</div>
                  <div className="text-slate-400">
                    {target.port === 53 ? 'Stateless Length + Checksum' : 'Flags: SYN | Seq: 1000 | Win: 64240'}
                  </div>
                  <div className="pt-2 text-[11px] font-sans text-slate-400">
                    {scenario === 'fw_block'
                      ? 'Firewall Rule #3 matched Dst Port 443 -> DROP!'
                      : 'Allows OS to route segment to the exact listening socket/application.'}
                  </div>
                </>
              )}
              {activeLayer === 'L7' && (
                <>
                  <div className="text-violet-300 font-bold">Application Payload</div>
                  <div className="text-slate-300">
                    {target.id === 'dns_server'
                      ? 'DNS Standard Query: A example.com'
                      : target.id === 'printer_lan'
                      ? 'RAW Print Stream (PCL / PDF)'
                      : 'TLS ClientHello (SNI: example.com)'}
                  </div>
                  <div className="pt-2 text-[11px] font-sans text-slate-400">
                    {scenario === 'rogue_ap'
                      ? 'Warning: Attacker on Evil Twin AP can see unencrypted DNS queries and downgrade HTTP!'
                      : 'TLS 1.3 encrypts HTTP content end-to-end even when crossing untrusted ISPs.'}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-300">
            <div className="flex items-center gap-1.5 font-semibold text-cyan-300">
              {scenario === 'arp_spoof' || scenario === 'rogue_ap' ? (
                <ShieldAlert className="h-4 w-4 text-amber-400" />
              ) : (
                <Wifi className="h-4 w-4 text-cyan-400" />
              )}
              Defender Fix for This Scenario:
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {scenario === 'arp_spoof'
                ? 'Enable DHCP Snooping + Dynamic ARP Inspection (DAI) on managed switches to reject forged ARP replies.'
                : scenario === 'rogue_ap'
                ? 'Enforce WPA3-Enterprise (802.1X mutual TLS certs) + Wireless IDS + Always-On VPN.'
                : scenario === 'guest_isolation'
                ? 'Good segmentation! Isolate IoT & Guest SSIDs from LAN printers and admin VLANs.'
                : scenario === 'fw_block'
                ? 'Verify outbound ACL order and stateful Established rules on border firewall.'
                : scenario === 'wan_unplugged'
                ? 'Ping gateway (192.168.1.1) -> works -> ping 8.8.8.8 -> fails: confirms L1/WAN ISP outage!'
                : 'Layered visibility: verify ARP -> Local Gateway -> NAT -> DNS -> TCP 443 in sequence.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
