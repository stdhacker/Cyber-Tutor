import { Activity, Cloud, FileSearch, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

interface ZeekRow {
  uid: string;
  ts: string;
  src: string;
  dst: string;
  port: number;
  proto: string;
  service: string;
  origBytes: number;
  respBytes: number;
  state: 'SF' | 'S0' | 'REJ' | 'OTH';
  note: string;
  linkedFile?: string;
}

const ZEEK_ROWS: ZeekRow[] = [
  {
    uid: 'CZk91aA8x01',
    ts: '02:14:09 UTC',
    src: '10.20.4.88',
    dst: '198.51.100.77',
    port: 443,
    proto: 'tcp',
    service: 'ssl',
    origBytes: 184500000,
    respBytes: 420000,
    state: 'SF',
    note: 'Asymmetric upload (99.7% outbound), No SNI, self-signed cert',
    linkedFile: 'files.log fuid=F92mP -> archive_hr.7z (SHA256: e3b0c442...98fc)',
  },
  {
    uid: 'CZk91aA8x02',
    ts: '02:14:18 UTC',
    src: '10.20.4.88',
    dst: '10.20.0.10',
    port: 53,
    proto: 'udp',
    service: 'dns',
    origBytes: 98400,
    respBytes: 241000,
    state: 'SF',
    note: '1,420 TXT queries to 68-char hex subdomains under *.sync-cdn.xyz',
    linkedFile: 'dns.log qtype=TXT qlen=74 entropy=4.12 rcode=NOERROR',
  },
  {
    uid: 'CZk91aA8x03',
    ts: '02:15:02 UTC',
    src: '10.20.5.19',
    dst: '10.20.9.50',
    port: 445,
    proto: 'tcp',
    service: '-',
    origBytes: 0,
    respBytes: 0,
    state: 'REJ',
    note: 'SYN -> immediate RST across 45 hosts (SMB horizontal sweep)',
  },
  {
    uid: 'CZk91aA8x04',
    ts: '02:16:40 UTC',
    src: '10.20.1.12',
    dst: '52.96.164.18',
    port: 443,
    proto: 'tcp',
    service: 'ssl',
    origBytes: 4200,
    respBytes: 189000,
    state: 'SF',
    note: 'Normal Microsoft 365 Outlook sync (high resp_bytes, valid SNI)',
  },
];

export function SocZeekSuricataLab() {
  const [tab, setTab] = useState<'zeek' | 'cloud' | 'suri'>('zeek');
  const [zeekFilter, setZeekFilter] = useState<'all' | 'exfil' | 'rej'>('all');
  const [selectedUid, setSelectedUid] = useState<string>('CZk91aA8x01');
  const [quarantinedHosts, setQuarantinedHosts] = useState<string[]>([]);

  // Log Attribution & Clock Skew state
  const [useUtcEvent, setUseUtcEvent] = useState(false);
  const [preNatPort, setPreNatPort] = useState(false);
  const [dnsForwarderFix, setDnsForwarderFix] = useState(false);

  // Suricata Rule Triage state
  const [hasFlowEstablished, setHasFlowEstablished] = useState(false);
  const [eastWestVar, setEastWestVar] = useState<'!$HOME_NET' | 'any'>('!$HOME_NET');
  const [stickyBuf, setStickyBuf] = useState(false);

  const zeekSolved = quarantinedHosts.includes('10.20.4.88');
  const logSolved = useUtcEvent && preNatPort && dnsForwarderFix;
  const suriSolved = hasFlowEstablished && eastWestVar === 'any' && stickyBuf;

  const missions = [
    {
      id: 'm-zeek',
      title: 'Isolate Asymmetric Exfil & DNS Tunnel Host',
      hint: 'In Zeek Pivoting, inspect high upload / TXT rows, select the compromised host, and Quarantine 10.20.4.88.',
      passed: zeekSolved,
    },
    {
      id: 'm-log-attr',
      title: 'Solve NAT Attribution & DNS Forwarder Trap',
      hint: 'In Log Attribution tab, normalize on UTC event_time, pivot pre-NAT IP via translated port + active DHCP lease, and trace AD DNS forwarders to Sysmon 22.',
      passed: logSolved,
    },
    {
      id: 'm-suri',
      title: 'Harden Suricata Rule Against Blind Spots & FPs',
      hint: 'In Suricata tab, set dst scope to "any" (catches East-West), add flow:established,to_server, and enable sticky http.user_agent.',
      passed: suriSolved,
    },
  ];

  const visibleRows = ZEEK_ROWS.filter((r) => {
    if (zeekFilter === 'exfil') return r.origBytes > 1000000 || r.service === 'dns';
    if (zeekFilter === 'rej') return r.state === 'REJ' || r.state === 'S0';
    return true;
  });

  const activeRow = ZEEK_ROWS.find((r) => r.uid === selectedUid) || ZEEK_ROWS[0];

  const toggleQuarantine = (ip: string) => {
    setQuarantinedHosts((prev) => (prev.includes(ip) ? prev.filter((x) => x !== ip) : [...prev, ip]));
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        <button
          type="button"
          onClick={() => setTab('zeek')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'zeek' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          Zeek conn.log / dns.log Pivoter (Vol 4)
        </button>
        <button
          type="button"
          onClick={() => setTab('cloud')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'cloud' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          Firewall/Proxy NAT Attribution &amp; UTC (Ch 73)
        </button>
        <button
          type="button"
          onClick={() => setTab('suri')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'suri' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          Suricata Rule &amp; East-West Tuner (Vol 4)
        </button>
      </div>

      {tab === 'zeek' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
              <FileSearch className="h-4 w-4" />
              ZEEK TELEMETRY &amp; UID PIVOT CONSOLE
            </div>
            <div className="flex gap-1.5 text-xs">
              {(['all', 'exfil', 'rej'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setZeekFilter(f)}
                  className={`rounded-md px-2.5 py-1 font-medium border ${
                    zeekFilter === f
                      ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                      : 'border-slate-700 bg-slate-950 text-slate-400'
                  }`}
                >
                  {f === 'all' ? 'All Flows' : f === 'exfil' ? 'Exfil / DNS' : 'REJ / S0 Scans'}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                <tr>
                  <th className="px-3 py-2">uid</th>
                  <th className="px-3 py-2">id.orig_h</th>
                  <th className="px-3 py-2">id.resp_h:p</th>
                  <th className="px-3 py-2">service</th>
                  <th className="px-3 py-2">orig_bytes / resp_bytes</th>
                  <th className="px-3 py-2">state</th>
                  <th className="px-3 py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {visibleRows.map((r) => {
                  const isolated = quarantinedHosts.includes(r.src);
                  return (
                    <tr
                      key={r.uid}
                      onClick={() => setSelectedUid(r.uid)}
                      className={`cursor-pointer transition ${
                        selectedUid === r.uid ? 'bg-cyan-950/35' : 'hover:bg-slate-900/50'
                      }`}
                    >
                      <td className="px-3 py-2 text-cyan-300">{r.uid}</td>
                      <td className="px-3 py-2 text-slate-200">{r.src}</td>
                      <td className="px-3 py-2 text-slate-300">
                        {r.dst}:{r.port}
                      </td>
                      <td className="px-3 py-2 text-amber-300">{r.service}</td>
                      <td className="px-3 py-2">
                        <span className={r.origBytes > r.respBytes * 5 ? 'text-rose-400 font-semibold' : 'text-slate-300'}>
                          {r.origBytes.toLocaleString()}
                        </span>{' '}
                        / {r.respBytes.toLocaleString()}
                      </td>
                      <td className="px-3 py-2">
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-200">{r.state}</span>
                      </td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleQuarantine(r.src);
                          }}
                          className={`rounded px-2 py-1 text-[11px] font-semibold ${
                            isolated
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                          }`}
                        >
                          {isolated ? 'Isolated' : 'Quarantine Host'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs space-y-1.5">
            <div className="flex items-center gap-2 font-mono text-amber-300">
              <Activity className="h-4 w-4" />
              PIVOT DETAILS FOR UID: {activeRow.uid} ({activeRow.ts})
            </div>
            <p className="text-slate-300">{activeRow.note}</p>
            {activeRow.linkedFile && <p className="font-mono text-emerald-300">Linked Artifact: {activeRow.linkedFile}</p>}
          </div>
        </div>
      )}

      {tab === 'cloud' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Cloud className="h-4 w-4" />
            LOG NORMALIZATION (`CIM/ECS`), UTC &amp; PRE-NAT CLIENT ATTRIBUTION
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Correlate timelines using **UTC event_time** (NOT delayed SIEM ingestion_time)</span>
              <input type="checkbox" checked={useUtcEvent} onChange={(e) => setUseUtcEvent(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Match `nat_src_port` + UTC time -&gt; `pre_nat_ip` -&gt; active DHCP lease</span>
              <input type="checkbox" checked={preNatPort} onChange={(e) => setPreNatPort(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Trace AD DNS Forwarder external queries back to endpoint via Sysmon 22</span>
              <input type="checkbox" checked={dnsForwarderFix} onChange={(e) => setDnsForwarderFix(e.target.checked)} />
            </label>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-300">
            Status: {logSolved ? 'ALL ATTRIBUTION CONTROLS VERIFIED — Pre-NAT host, UTC clock & AD DNS trace accurate!' : 'Warning: Unverified NAT port, ingestion_time drift, or false DC blame risk.'}
          </div>
        </div>
      )}

      {tab === 'suri' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <ShieldAlert className="h-4 w-4" />
            SURICATA SIGNATURE TUNER
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-semibold text-slate-200">Destination Network Scope</div>
              <select
                value={eastWestVar}
                onChange={(e) => setEastWestVar(e.target.value as '!$HOME_NET' | 'any')}
                className="w-full rounded bg-slate-900 border border-slate-700 px-2 py-1 text-slate-200"
              >
                <option value="!$HOME_NET">!$HOME_NET (misses internal East-West!)</option>
                <option value="any">any (covers North-South &amp; East-West)</option>
              </select>
            </div>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Add `flow:established,to_server;` (stops spoofed SYN FPs)</span>
              <input type="checkbox" checked={hasFlowEstablished} onChange={(e) => setHasFlowEstablished(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Use `http.user_agent;` sticky buffer</span>
              <input type="checkbox" checked={stickyBuf} onChange={(e) => setStickyBuf(e.target.checked)} />
            </label>
          </div>
          <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-emerald-300">
{`alert http $HOME_NET any -> ${eastWestVar} any (msg:"SOC C2 Curl Agent"; ${hasFlowEstablished ? 'flow:established,to_server; ' : ''}${stickyBuf ? 'http.user_agent; ' : ''}content:"curl/"; sid:9100050; rev:2;)`}
          </pre>
        </div>
      )}
    </div>
  );
}
