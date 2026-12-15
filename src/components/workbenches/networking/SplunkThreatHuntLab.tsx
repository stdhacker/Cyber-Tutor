import { Crosshair, Database, Radio } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

export function SplunkThreatHuntLab() {
  const [tab, setTab] = useState<'beacon' | 'dns' | 'spl'>('beacon');

  // Tab 1: Beaconing CV & Prevalence
  const [cvMax, setCvMax] = useState(0.8);
  const [maxHosts, setMaxHosts] = useState(500);
  const [uploadRatio, setUploadRatio] = useState(20);

  // Tab 2: DNS Tunnel vs DGA vs AV FP
  const [rpzSinkhole, setRpzSinkhole] = useState(false);
  const [blockDirect53, setBlockDirect53] = useState(false);
  const [excludeDkimAv, setExcludeDkimAv] = useState(false);

  // Tab 3: Splunk SPL & Sigma
  const [useTstats, setUseTstats] = useState(false);
  const [noJoin, setNoJoin] = useState(false);
  const [sigmaUnits, setSigmaUnits] = useState(false);

  const beaconPass = cvMax <= 0.25 && maxHosts <= 5 && uploadRatio >= 80;
  const dnsPass = rpzSinkhole && blockDirect53 && excludeDkimAv;
  const splPass = useTstats && noJoin && sigmaUnits;

  const missions = [
    {
      id: 'm-v4-bcn',
      title: 'Tune Jittered Beacon & Exfil Thresholds',
      hint: 'In Beaconing tab, tighten CV <= 0.25, host prevalence <= 5, and outbound exfil ratio >= 80%.',
      passed: beaconPass,
    },
    {
      id: 'm-v4-dns',
      title: 'Contain DNS Tunnel Without Triggering DKIM/AV FPs',
      hint: 'In DNS C2 tab, deploy RPZ sinkhole, block workstation direct external UDP/TCP 53, and allowlist _domainkey/AV lookups.',
      passed: dnsPass,
    },
    {
      id: 'm-v4-spl',
      title: 'Eliminate Splunk join Truncation & Test Sigma CI',
      hint: 'In Splunk/Sigma tab, switch to tstats/stats (no join!), and require positive + negative Sigma test fixtures.',
      passed: splPass,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        <button
          type="button"
          onClick={() => setTab('beacon')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'beacon' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          1. Jittered C2 Beaconing (`CV`) &amp; Exfil Hunt (Ch 72)
        </button>
        <button
          type="button"
          onClick={() => setTab('dns')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'dns' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          2. DNS Tunneling vs DGA vs AV False Positives (Ch 71)
        </button>
        <button
          type="button"
          onClick={() => setTab('spl')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'spl' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          3. Splunk `tstats` / RBA &amp; Sigma Detection-as-Code (Ch 76–77)
        </button>
      </div>

      {tab === 'beacon' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Radio className="h-4 w-4" />
            TUNE BEACON PERIODICITY (`CV = stdev/mean`), RARITY &amp; EXFIL RATIO
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-semibold text-slate-200">Max Coefficient of Variation (CV): {cvMax}</div>
              <input
                type="range"
                min={0.05}
                max={1.0}
                step={0.05}
                value={cvMax}
                onChange={(e) => setCvMax(Number(e.target.value))}
                className="w-full"
              />
              <div className="text-[11px] text-slate-400">Set &lt;= 0.25 to catch 20–30% jittered C2</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-semibold text-slate-200">Max Host Prevalence: {maxHosts} hosts</div>
              <input
                type="range"
                min={1}
                max={500}
                step={1}
                value={maxHosts}
                onChange={(e) => setMaxHosts(Number(e.target.value))}
                className="w-full"
              />
              <div className="text-[11px] text-slate-400">Filter out OneDrive/Teams (&lt;= 5 hosts)</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-semibold text-slate-200">Min Outbound Exfil Ratio: {uploadRatio}%</div>
              <input
                type="range"
                min={10}
                max={95}
                step={5}
                value={uploadRatio}
                onChange={(e) => setUploadRatio(Number(e.target.value))}
                className="w-full"
              />
              <div className="text-[11px] text-slate-400">Flag asymmetric uploaders (&gt;= 80%)</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'dns' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Crosshair className="h-4 w-4" />
            DNS TUNNELING CONTAINMENT &amp; FALSE-POSITIVE FILTERING
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Sinkhole C2 parent domain via **RPZ** on corporate resolvers</span>
              <input type="checkbox" checked={rpzSinkhole} onChange={(e) => setRpzSinkhole(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Block direct outbound UDP/TCP 53 from endpoints (allow resolvers only!)</span>
              <input type="checkbox" checked={blockDirect53} onChange={(e) => setBlockDirect53(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Exclude legitimate `._domainkey` DKIM TXT &amp; AV reputation lookups</span>
              <input type="checkbox" checked={excludeDkimAv} onChange={(e) => setExcludeDkimAv(e.target.checked)} />
            </label>
          </div>
        </div>
      )}

      {tab === 'spl' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Database className="h-4 w-4" />
            SPLUNK OPTIMIZATION &amp; SIGMA CI PIPELINE
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Use `| tstats summariesonly=t` over Network_Traffic CIM model</span>
              <input type="checkbox" checked={useTstats} onChange={(e) => setUseTstats(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Replace `join` / `transaction` with `stats dc(...) by src_ip` (no 50k truncation!)</span>
              <input type="checkbox" checked={noJoin} onChange={(e) => setNoJoin(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Validate Sigma YAML with Positive + Negative unit test fixtures</span>
              <input type="checkbox" checked={sigmaUnits} onChange={(e) => setSigmaUnits(e.target.checked)} />
            </label>
          </div>
          <pre className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-emerald-300">
{useTstats && noJoin
  ? `| tstats summariesonly=t count dc(All_Traffic.dest_ip) as targets sum(All_Traffic.bytes_out) as up from datamodel=Network_Traffic by All_Traffic.src_ip | where targets > 20`
  : `index=* | join src_ip [search index=dns]   # SLOW & silently truncates at 50,000 rows!`}
          </pre>
        </div>
      )}
    </div>
  );
}
