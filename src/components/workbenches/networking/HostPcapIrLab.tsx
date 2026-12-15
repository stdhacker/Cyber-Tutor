import { Activity, Flame, Terminal } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

export function HostPcapIrLab() {
  const [tab, setTab] = useState<'sockets' | 'fw' | 'pcap'>('sockets');

  // Tab 1: Socket State Diagnosis
  const [diagSynSent, setDiagSynSent] = useState('');
  const [diagCloseWait, setDiagCloseWait] = useState('');
  const [diagRaw, setDiagRaw] = useState('');

  // Tab 2: iptables Rule Shadowing & IPv6 Parity
  const [dropBeforeAccept, setDropBeforeAccept] = useState(false);
  const [dropInvalid, setDropInvalid] = useState(false);
  const [ipv6Parity, setIpv6Parity] = useState(false);

  // Tab 3: Wireshark Display vs BPF
  const [bpfFilter, setBpfFilter] = useState('host 10.10.2.5 and port 443');
  const [displayFilter, setDisplayFilter] = useState('icmp && frame.len > 120');
  const [noDnsFlag, setNoDnsFlag] = useState(false);

  const socketsPass =
    diagSynSent === 'outbound-scan' && diagCloseWait === 'app-leak' && diagRaw === 'sniffer-backdoor';
  const fwPass = dropBeforeAccept && dropInvalid && ipv6Parity;
  const pcapPass =
    bpfFilter.toLowerCase().includes('port') &&
    !bpfFilter.includes('==') &&
    displayFilter.includes('==') &&
    noDnsFlag;

  const missions = [
    {
      id: 'm-v3-sock',
      title: 'Diagnose 3 Live Socket Anomalies (ss -tan / -w)',
      hint: 'In Sockets tab, classify SYN-SENT burst, CLOSE-WAIT leak, and SOCK_RAW listener accurately.',
      passed: socketsPass,
    },
    {
      id: 'm-v3-fw',
      title: 'Fix iptables Shadowing & IPv6 Blind Spot',
      hint: 'In Host Firewall tab, place specific DROP above broad ACCEPT, drop INVALID conntrack states, and match ip6tables/nftables inet.',
      passed: fwPass,
    },
    {
      id: 'm-v3-pcap',
      title: 'Validate BPF Capture vs Wireshark Display Filters',
      hint: 'In PCAP tab, keep BPF capture syntax without "==", keep Wireshark display filter with "==", and enable tcpdump -nn.',
      passed: pcapPass,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        <button
          type="button"
          onClick={() => setTab('sockets')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'sockets' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          1. Socket States &amp; Raw Listeners (Ch 56–59)
        </button>
        <button
          type="button"
          onClick={() => setTab('fw')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'fw' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          2. Host Firewall Shadowing &amp; IPv6 Parity (Ch 58)
        </button>
        <button
          type="button"
          onClick={() => setTab('pcap')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'pcap' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          3. tcpdump BPF vs tshark Display Filters (Ch 60)
        </button>
      </div>

      {tab === 'sockets' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Activity className="h-4 w-4" />
            CLASSIFY LIVE `ss -tan` / `ss -wanp` TRIAGE OUTPUTS
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-mono text-amber-300">900x `SYN-SENT` to `*:445`</div>
              <select
                value={diagSynSent}
                onChange={(e) => setDiagSynSent(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-slate-200"
              >
                <option value="">-- Select Root Cause --</option>
                <option value="inbound-syn">Inbound DDoS SYN Flood</option>
                <option value="outbound-scan">Host running Outbound SMB Scan / Worm</option>
                <option value="app-leak">Local App forgot close()</option>
              </select>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-mono text-amber-300">8,400x `CLOSE-WAIT` on app port</div>
              <select
                value={diagCloseWait}
                onChange={(e) => setDiagCloseWait(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-slate-200"
              >
                <option value="">-- Select Root Cause --</option>
                <option value="outbound-scan">Worm propagation</option>
                <option value="app-leak">Buggy local app missing socket close()</option>
                <option value="arp-spoof">Layer 2 ARP spoofing</option>
              </select>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-mono text-amber-300">`ss -wanp` shows `/tmp/.x` `SOCK_RAW`</div>
              <select
                value={diagRaw}
                onChange={(e) => setDiagRaw(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-slate-200"
              >
                <option value="">-- Select Root Cause --</option>
                <option value="normal-http">Normal browser cache</option>
                <option value="sniffer-backdoor">Packet Sniffer or Raw Covert Backdoor</option>
                <option value="ntp-sync">NTP clock sync</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {tab === 'fw' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Flame className="h-4 w-4" />
            FIX LINUX NETFILTER RULE ORDER &amp; DUAL-STACK LEAKS
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Move `DROP tcp dpt:3306` ABOVE broad `ACCEPT` (fix rule shadowing!)</span>
              <input type="checkbox" checked={dropBeforeAccept} onChange={(e) => setDropBeforeAccept(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Drop `conntrack --ctstate INVALID` early (blocks FIN/NULL/Xmas scans)</span>
              <input type="checkbox" checked={dropInvalid} onChange={(e) => setDropInvalid(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Enforce `ip6tables` / `nftables inet` IPv6 parity</span>
              <input type="checkbox" checked={ipv6Parity} onChange={(e) => setIpv6Parity(e.target.checked)} />
            </label>
          </div>
          <pre className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-emerald-300">
{`${dropInvalid ? '-A INPUT -m conntrack --ctstate INVALID -j DROP\n' : ''}${dropBeforeAccept ? '-A INPUT -p tcp --dport 3306 -j DROP   # Evaluated FIRST!\n-A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT' : '-A INPUT -j ACCEPT                    # BUG: Shadows DROP 3306 below!\n-A INPUT -p tcp --dport 3306 -j DROP'}${ipv6Parity ? '\n# IPv6 inet parity verified!' : '\n# WARNING: ip6tables still default ACCEPT!'}`}
          </pre>
        </div>
      )}

      {tab === 'pcap' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Terminal className="h-4 w-4" />
            CAPTURE FILTER (BPF) vs WIRESHARK / TSHARK DISPLAY FILTER
          </div>
          <div className="grid gap-3 md:grid-cols-2 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
              <span className="font-semibold text-slate-300">tcpdump BPF Capture Filter (NO ==)</span>
              <input
                value={bpfFilter}
                onChange={(e) => setBpfFilter(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-emerald-300"
              />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
              <span className="font-semibold text-slate-300">Wireshark / tshark Display Filter (uses ==)</span>
              <input
                value={displayFilter}
                onChange={(e) => setDisplayFilter(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-cyan-300"
              />
            </label>
          </div>
          <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2 text-xs">
            <span>Include `-nn -s 0` on live IR `tcpdump` (disable reverse-DNS lookups &amp; capture full frames)</span>
            <input type="checkbox" checked={noDnsFlag} onChange={(e) => setNoDnsFlag(e.target.checked)} />
          </label>
        </div>
      )}
    </div>
  );
}
