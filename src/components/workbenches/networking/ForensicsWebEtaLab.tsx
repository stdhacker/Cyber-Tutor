import { FileKey2, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

export function ForensicsWebEtaLab() {
  const [tab, setTab] = useState<'forensics' | 'owasp' | 'eta'>('forensics');

  // Tab 1: Chain of Custody & Dwell Time
  const [workingCopy, setWorkingCopy] = useState(false);
  const [volatilityOrder, setVolatilityOrder] = useState(false);
  const [dwellAns, setDwellAns] = useState('');

  // Tab 2: CORS, SSRF, Smuggling, JWT
  const [fixCors, setFixCors] = useState(false);
  const [fixSmuggling, setFixSmuggling] = useState(false);
  const [fixJwt, setFixJwt] = useState(false);

  // Tab 3: JA4, IPv6 RA Guard & RPKI
  const [useJa4, setUseJa4] = useState(false);
  const [raGuard, setRaGuard] = useState(false);
  const [rpkiRov, setRpkiRov] = useState(false);

  const forensicsPass = workingCopy && volatilityOrder && dwellAns === '72h';
  const owaspPass = fixCors && fixSmuggling && fixJwt;
  const etaPass = useJa4 && raGuard && rpkiRov;

  const missions = [
    {
      id: 'm-v4-for',
      title: 'Enforce Chain of Custody & Calculate Dwell Time',
      hint: 'In Forensics tab, hash + analyze working copy only, collect volatile sockets/DNS before disk, and calculate Dwell Time.',
      passed: forensicsPass,
    },
    {
      id: 'm-v4-owasp',
      title: 'Patch CORS Credential Leak, CL.TE Smuggling & JWT Confusion',
      hint: 'In Web/API tab, enable all 3 surgical AppSec/API fixes.',
      passed: owaspPass,
    },
    {
      id: 'm-v4-eta',
      title: 'Upgrade to JA4, IPv6 RA Guard & RPKI Route Validation',
      hint: 'In ETA/IPv6/BGP tab, enable JA4 fingerprinting, switch RA Guard, and RPKI ROA validation.',
      passed: etaPass,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        <button
          type="button"
          onClick={() => setTab('forensics')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'forensics' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          1. PCAP Forensics &amp; Chain of Custody (Ch 78–79)
        </button>
        <button
          type="button"
          onClick={() => setTab('owasp')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'owasp' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          2. CORS, SSRF, CL.TE Smuggling &amp; JWT (Ch 80–81)
        </button>
        <button
          type="button"
          onClick={() => setTab('eta')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'eta' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          3. JA4 TLS Fingerprinting, IPv6 RA Guard &amp; BGP RPKI (Ch 82)
        </button>
      </div>

      {tab === 'forensics' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <FileKey2 className="h-4 w-4" />
            FORENSIC INTEGRITY &amp; ATTACK TIMELINE
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>SHA-256 hash original, store WORM read-only, run `editcap`/`tshark` on working copy</span>
              <input type="checkbox" checked={workingCopy} onChange={(e) => setWorkingCopy(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Collect live sockets, NAT table &amp; DNS cache BEFORE flushing or rebooting</span>
              <input type="checkbox" checked={volatilityOrder} onChange={(e) => setVolatilityOrder(e.target.checked)} />
            </label>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-semibold text-slate-200">Initial Exploit: May 1 08:00 UTC | Detected: May 4 08:00 UTC. Dwell Time?</div>
              <select
                value={dwellAns}
                onChange={(e) => setDwellAns(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
              >
                <option value="">-- Select Dwell Time --</option>
                <option value="24h">24 Hours</option>
                <option value="72h">72 Hours (3 Days)</option>
                <option value="5m">5 Minutes</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {tab === 'owasp' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Lock className="h-4 w-4" />
            WEB TRUST BOUNDARIES &amp; API HARDENING
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Stop reflecting arbitrary `Origin` + `ACAC: true` (add strict allowlist + reject `null`)</span>
              <input type="checkbox" checked={fixCors} onChange={(e) => setFixCors(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Enforce HTTP/2 end-to-end &amp; reject ambiguous `Content-Length + Transfer-Encoding` (`CL.TE`)</span>
              <input type="checkbox" checked={fixSmuggling} onChange={(e) => setFixSmuggling(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Pin allowed JWT `alg` (`RS256` only — stop `none` &amp; `HS256` public-key confusion)</span>
              <input type="checkbox" checked={fixJwt} onChange={(e) => setFixJwt(e.target.checked)} />
            </label>
          </div>
        </div>
      )}

      {tab === 'eta' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <ShieldCheck className="h-4 w-4" />
            ENCRYPTED VISIBILITY, IPV6 &amp; BGP ROUTE SECURITY
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Adopt **JA4** (sorted extensions, handles Chrome randomization &amp; QUIC `q13...`)</span>
              <input type="checkbox" checked={useJa4} onChange={(e) => setUseJa4(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Enable switch **RA Guard** (blocks Rogue IPv6 ICMPv6 Type 134 SLAAC MITM)</span>
              <input type="checkbox" checked={raGuard} onChange={(e) => setRaGuard(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Publish **RPKI ROAs** &amp; monitor BMP for MOAS BGP prefix hijacks</span>
              <input type="checkbox" checked={rpkiRov} onChange={(e) => setRpkiRov(e.target.checked)} />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
