import { Layers, Radar, Wrench } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

export function TunnelPerfTriageLab() {
  const [tab, setTab] = useState<'tunnel' | 'mtu' | 'triage'>('tunnel');

  // Tab 1: Tunnel & VXLAN / VRRP
  const [blockProto41_47, setBlockProto41_47] = useState(false);
  const [vxlanDecode, setVxlanDecode] = useState(false);
  const [fhrpClass, setFhrpClass] = useState('');

  // Tab 2: Tunnel PMTU Black Hole & curl -w
  const [mssClamp, setMssClamp] = useState(1460);
  const [allowIcmpFrag, setAllowIcmpFrag] = useState(false);
  const [curlDiag, setCurlDiag] = useState('');

  // Tab 3: ECMP & CGNAT
  const [npbAgg, setNpbAgg] = useState(false);
  const [cgnatPort, setCgnatPort] = useState(false);
  const [cgnatUtc, setCgnatUtc] = useState(false);

  const tunnelPass = blockProto41_47 && vxlanDecode && fhrpClass === 'spoof';
  const mtuPass = mssClamp <= 1380 && allowIcmpFrag && curlDiag === 'ttfb-backend';
  const triagePass = npbAgg && cgnatPort && cgnatUtc;

  const missions = [
    {
      id: 'm-v3-tun',
      title: 'Catch Plaintext Tunnels, VXLAN & Rogue MAC Flip',
      hint: 'In Tunnels tab, block rogue Proto 41/47, enable VXLAN UDP 4789 decapsulation, and classify host-MAC gateway flip.',
      passed: tunnelPass,
    },
    {
      id: 'm-v3-mtu',
      title: 'Fix Tunnel PMTU Black Hole & curl Timing',
      hint: 'In PMTU tab, clamp TCP MSS <= 1380, allow ICMP Type 3 Code 4, and diagnose ttfb=9.2s.',
      passed: mtuPass,
    },
    {
      id: 'm-v3-cgnat',
      title: 'Resolve ECMP Sensor Blind Spot & CGNAT Attribution',
      hint: 'In ECMP/CGNAT tab, aggregate parallel links with NPB TAP and pair Public IP with Source Port + UTC Time.',
      passed: triagePass,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        <button
          type="button"
          onClick={() => setTab('tunnel')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'tunnel' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          1. GRE / 6in4, VXLAN 4789 &amp; VRRP Triage (Ch 51–52)
        </button>
        <button
          type="button"
          onClick={() => setTab('mtu')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'mtu' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          2. Tunnel PMTU Black Hole &amp; curl -w Latency (Ch 52, 62)
        </button>
        <button
          type="button"
          onClick={() => setTab('triage')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'triage' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          3. ECMP Asymmetric TAP &amp; CGNAT 100.64/10 (Ch 50–51)
        </button>
      </div>

      {tab === 'tunnel' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Layers className="h-4 w-4" />
            ENCAPSULATION &amp; FAILOVER VISIBILITY
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Block unauthorized IP Proto 47 (GRE) &amp; Proto 41 (6in4) at perimeter</span>
              <input type="checkbox" checked={blockProto41_47} onChange={(e) => setBlockProto41_47(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Decode VXLAN UDP 4789 in Spine-Leaf IDS to inspect inner tenant IPs</span>
              <input type="checkbox" checked={vxlanDecode} onChange={(e) => setVxlanDecode(e.target.checked)} />
            </label>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-semibold text-slate-200">
                Gateway `10.0.1.1` flipped `00:00:5e:00:01:0a` -&gt; `a4:5e:60:11:22:33`:
              </div>
              <select
                value={fhrpClass}
                onChange={(e) => setFhrpClass(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
              >
                <option value="">-- Select Assessment --</option>
                <option value="vrrp">Benign VRRP Failover</option>
                <option value="spoof">Malicious ARP Spoofing (Host NIC MAC!)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {tab === 'mtu' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Wrench className="h-4 w-4" />
            SOLVE GRE/IPSEC PMTU BLACK HOLE &amp; LAYERED LATENCY
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-semibold text-slate-200">Tunnel TCP MSS Clamp: {mssClamp} bytes</div>
              <input
                type="range"
                min={1200}
                max={1460}
                step={20}
                value={mssClamp}
                onChange={(e) => setMssClamp(Number(e.target.value))}
                className="w-full"
              />
              <div className="text-[11px] text-slate-400">Needs &lt;= 1380 for GRE/IPsec header room</div>
            </div>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Permit ICMP Type 3 Code 4 (Fragmentation Needed)</span>
              <input type="checkbox" checked={allowIcmpFrag} onChange={(e) => setAllowIcmpFrag(e.target.checked)} />
            </label>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-mono text-amber-300">`dns:0.01s connect:0.02s tls:0.04s ttfb:9.2s`</div>
              <select
                value={curlDiag}
                onChange={(e) => setCurlDiag(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
              >
                <option value="">-- Pinpoint Bottleneck --</option>
                <option value="dns">DNS resolver timeout</option>
                <option value="ttfb-backend">Backend App / DB / L7 DoS (TTFB)</option>
                <option value="tcp">TCP handshake drop</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {tab === 'triage' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Radar className="h-4 w-4" />
            ECMP SENSOR COVERAGE &amp; CGNAT (`100.64.0.0/10`) ATTRIBUTION
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Aggregate all ECMP uplinks via Network Packet Broker TAP (fixes OTH blind spot)</span>
              <input type="checkbox" checked={npbAgg} onChange={(e) => setNpbAgg(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Include Translated Source Port for CGNAT (`100.64.0.0/10`) escalation</span>
              <input type="checkbox" checked={cgnatPort} onChange={(e) => setCgnatPort(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Include exact NTP-synchronized UTC Timestamp</span>
              <input type="checkbox" checked={cgnatUtc} onChange={(e) => setCgnatUtc(e.target.checked)} />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
