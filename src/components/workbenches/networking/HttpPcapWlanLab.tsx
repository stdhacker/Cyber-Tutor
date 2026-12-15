import { Globe, Wifi } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

export function HttpPcapWlanLab() {
  const [tab, setTab] = useState<'http' | 'wifi'>('http');

  // HTTP Security Headers
  const [hsts, setHsts] = useState(false);
  const [csp, setCsp] = useState(false);
  const [httpOnly, setHttpOnly] = useState(false);

  // Wi-Fi RF & WPA Audit
  const [wifiChan, setWifiChan] = useState(3);
  const [wifiSec, setWifiSec] = useState<'wep' | 'wpa2' | 'wpa3'>('wep');

  const httpScore = [hsts, csp, httpOnly].filter(Boolean).length;
  const nonOverlap = wifiChan === 1 || wifiChan === 6 || wifiChan === 11;

  const missions = [
    {
      id: 'm-http',
      title: 'Pass All 3 HTTP Security Headers (3/3)',
      hint: 'Enable HSTS, CSP, and HttpOnly session cookies cleanly.',
      passed: httpScore === 3,
    },
    {
      id: 'm-wifi-ch',
      title: 'Fix 2.4 GHz Co-Channel Overlap',
      hint: 'In Wi-Fi tab, select a non-overlapping channel (1, 6, or 11).',
      passed: nonOverlap,
    },
    {
      id: 'm-wifi-sec',
      title: 'Eliminate Broken WEP Encryption',
      hint: 'Upgrade wireless security to WPA2-AES or WPA3-SAE.',
      passed: wifiSec === 'wpa2' || wifiSec === 'wpa3',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        <button
          type="button"
          onClick={() => setTab('http')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'http' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          HTTP Security Headers &amp; Cookies (Ch 25)
        </button>
        <button
          type="button"
          onClick={() => setTab('wifi')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'wifi' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          Wi-Fi Channels &amp; WPA2/WPA3 Auditor (Ch 29–32)
        </button>
      </div>

      {tab === 'http' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Globe className="h-4 w-4" />
            HTTP RESPONSE SECURITY HEADER HARDENING
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between">
              <span>Strict-Transport-Security (HSTS)</span>
              <input type="checkbox" checked={hsts} onChange={(e) => setHsts(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between">
              <span>Content-Security-Policy (CSP)</span>
              <input type="checkbox" checked={csp} onChange={(e) => setCsp(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between">
              <span>Set-Cookie: HttpOnly; Secure</span>
              <input type="checkbox" checked={httpOnly} onChange={(e) => setHttpOnly(e.target.checked)} />
            </label>
          </div>
          <pre className="rounded-xl border border-slate-800 bg-[#05080f] p-4 font-mono text-xs text-emerald-300">
            {`HTTP/1.1 200 OK
${hsts ? 'Strict-Transport-Security: max-age=31536000; includeSubDomains' : '# MISSING HSTS: Vulnerable to SSL-Strip downgrade!'}
${csp ? "Content-Security-Policy: default-src 'self'" : '# MISSING CSP: Vulnerable to XSS script execution!'}
${httpOnly ? 'Set-Cookie: sid=xyz; HttpOnly; Secure; SameSite=Strict' : '# INSECURE COOKIE: document.cookie can be stolen via XSS!'}`}
          </pre>
        </div>
      )}

      {tab === 'wifi' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Wifi className="h-4 w-4" />
            WI-FI 2.4 GHz CHANNEL &amp; WPA AUDIT LAB
          </div>
          <div className="flex flex-wrap gap-2">
            {[1, 3, 6, 8, 11].map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setWifiChan(ch)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                  wifiChan === ch ? 'border-cyan-400 bg-cyan-500/20 text-white' : 'border-slate-800 bg-slate-950 text-slate-400'
                }`}
              >
                Ch {ch}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {(['wep', 'wpa2', 'wpa3'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setWifiSec(s)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs uppercase font-bold ${
                  wifiSec === s ? 'border-emerald-400 bg-emerald-500/20 text-white' : 'border-slate-800 bg-slate-950 text-slate-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div
            className={`rounded-xl border p-4 font-mono text-xs ${
              nonOverlap && wifiSec !== 'wep'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
            }`}
          >
            Channel {wifiChan}: {nonOverlap ? 'CLEAN (Non-overlapping 2.4 GHz channel!)' : 'ADJACENT INTERFERENCE (Use only 1, 6, or 11!)'}
            <br />
            Security ({wifiSec.toUpperCase()}):{' '}
            {wifiSec === 'wep'
              ? 'CRITICAL: WEP cracked in <5 minutes!'
              : wifiSec === 'wpa2'
              ? 'SOLID: AES-CCMP (Use strong 14+ char passphrase against PMKID crack).'
              : 'BEST: WPA3-SAE stops offline dictionary cracking!'}
          </div>
        </div>
      )}
    </div>
  );
}
