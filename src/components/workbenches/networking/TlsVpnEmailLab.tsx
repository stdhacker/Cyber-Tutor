import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

export function TlsVpnEmailLab() {
  const [tab, setTab] = useState<'email' | 'tls' | 'vpn'>('email');

  // Email Auth Lab
  const [spfPass, setSpfPass] = useState(false);
  const [dkimPass, setDkimPass] = useState(false);
  const [dmarcPolicy, setDmarcPolicy] = useState<'none' | 'quarantine' | 'reject'>('none');

  // TLS Inspector
  const [tlsVer, setTlsVer] = useState<'1.0' | '1.2' | '1.3'>('1.0');
  const [certExpired, setCertExpired] = useState(true);

  // VPN IPsec Overhead
  const [encapMode, setEncapMode] = useState<'transport' | 'tunnel'>('tunnel');

  const dmarcResult =
    spfPass || dkimPass
      ? 'DELIVERED: Aligned SPF or DKIM passed cleanly.'
      : dmarcPolicy === 'reject'
      ? 'BLOCKED (REJECTED): Both SPF & DKIM failed + p=reject stopped CEO phishing!'
      : dmarcPolicy === 'quarantine'
      ? 'SPAM FOLDER (QUARANTINED): Failed auth sent safely to Junk.'
      : 'INBOX SPOOF DELIVERED! (p=none only monitors — attacker spoofs your CEO!).';

  const missions = [
    {
      id: 'm-email',
      title: 'Stop Phishing Spoof via DMARC p=reject',
      hint: 'Keep SPF Fail & DKIM Fail, then change DMARC Policy to reject.',
      passed: !spfPass && !dkimPass && dmarcPolicy === 'reject',
    },
    {
      id: 'm-tls',
      title: 'Harden Web Server to Valid TLS 1.3',
      hint: 'In TLS tab, switch to TLS 1.3 and uncheck Expired Certificate.',
      passed: tlsVer === '1.3' && !certExpired,
    },
    {
      id: 'm-vpn',
      title: 'Inspect Site-to-Site IPsec Tunnel Mode',
      hint: 'In VPN tab, select IPsec ESP Tunnel Mode (hides original LAN IPs).',
      passed: encapMode === 'tunnel',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        {(
          [
            ['email', 'Email Auth (SPF / DKIM / DMARC)'],
            ['tls', 'TLS 1.3 & X.509 Cert Inspector'],
            ['vpn', 'IPsec VPN Tunnel Encapsulator'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === id ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'email' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-amber-300">
            <Mail className="h-4 w-4" />
            ANTI-PHISHING EMAIL HEADER ANALYZER (VOL 2 CH 26)
          </div>
          <div className="grid gap-4 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between">
              <span>SPF Sender IP Match</span>
              <input type="checkbox" checked={spfPass} onChange={(e) => setSpfPass(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between">
              <span>DKIM Crypto Signature Valid</span>
              <input type="checkbox" checked={dkimPass} onChange={(e) => setDkimPass(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="text-slate-400">DMARC TXT Policy</span>
              <select
                value={dmarcPolicy}
                onChange={(e) => setDmarcPolicy(e.target.value as 'none' | 'quarantine' | 'reject')}
                className="mt-1 w-full rounded bg-slate-900 px-2 py-1 font-mono text-cyan-300"
              >
                <option value="none">p=none (Monitor Only)</option>
                <option value="quarantine">p=quarantine (Spam)</option>
                <option value="reject">p=reject (Drop Fake Mail)</option>
              </select>
            </label>
          </div>
          <div
            className={`rounded-xl border p-4 font-mono text-xs ${
              dmarcResult.startsWith('BLOCKED') || dmarcResult.startsWith('DELIVERED')
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-200'
            }`}
          >
            {dmarcResult}
          </div>
        </div>
      )}

      {tab === 'tls' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Lock className="h-4 w-4" />
            TLS PROTOCOL &amp; CERTIFICATE TRUST SIMULATOR (VOL 2 CH 25)
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            {(['1.0', '1.2', '1.3'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setTlsVer(v)}
                className={`rounded-lg border px-3 py-1.5 font-mono font-bold ${
                  tlsVer === v ? 'border-cyan-400 bg-cyan-500/20 text-white' : 'border-slate-800 bg-slate-950 text-slate-400'
                }`}
              >
                TLS {v}
              </button>
            ))}
            <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5">
              <input type="checkbox" checked={certExpired} onChange={(e) => setCertExpired(e.target.checked)} />
              Expired / Self-Signed Certificate
            </label>
          </div>
          <div
            className={`rounded-xl border p-4 font-mono text-xs ${
              tlsVer === '1.3' && !certExpired
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-200'
            }`}
          >
            {certExpired
              ? 'BROWSER WARNING (NET::ERR_CERT_DATE_INVALID): Untrusted or expired X.509 certificate!'
              : tlsVer === '1.0'
              ? 'WEAK PROTOCOL (DEPRECATED): TLS 1.0 vulnerable to BEAST/POODLE downgrade attacks!'
              : `SECURE HTTPS (${tlsVer}): ECDHE Forward Secrecy + AES-GCM + Valid CA Certificate!`}
          </div>
        </div>
      )}

      {tab === 'vpn' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <ShieldCheck className="h-4 w-4" />
            IPSEC ESP PACKET STRUCTURE (VOL 2 CH 45)
          </div>
          <div className="flex gap-2">
            {(['tunnel', 'transport'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setEncapMode(m)}
                className={`rounded-lg px-3.5 py-2 font-mono text-xs font-bold uppercase ${
                  encapMode === m ? 'bg-cyan-500 text-slate-950' : 'border border-slate-800 bg-slate-950 text-slate-300'
                }`}
              >
                IPsec {m} Mode
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#05080f] p-4 font-mono text-xs text-emerald-300">
            {encapMode === 'tunnel'
              ? '[New Public IP Header (GW->GW)] + [ESP Header] + ENCRYPTED([Orig Private IP Header] + [TCP + Data]) + [ESP Auth]'
              : '[Original IP Header (Exposed!)] + [ESP Header] + ENCRYPTED([TCP + Data]) + [ESP Auth]'}
          </div>
        </div>
      )}
    </div>
  );
}
