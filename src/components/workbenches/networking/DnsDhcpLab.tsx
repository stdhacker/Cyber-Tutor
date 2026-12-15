import { Globe, Radio, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

const DNS_RECORDS: Record<
  string,
  { A: string; AAAA: string; MX: string; TXT: string; status: string; threat?: string }
> = {
  'example.com': {
    A: '93.184.216.34',
    AAAA: '2606:2800:220:1:248:1893:25c8:1946',
    MX: '10 mail.example.com',
    TXT: 'v=spf1 ip4:203.0.113.10 -all',
    status: 'NOERROR',
  },
  'login-paypa1-secure.xyz': {
    A: '198.51.100.77',
    AAAA: '(None)',
    MX: '10 mx.bulletproof.xyz',
    TXT: 'NONE (No SPF / No DMARC!)',
    status: 'NOERROR',
    threat: 'SUSPICIOUS PHISHING LOOKALIKE: Newly registered domain with missing SPF/DMARC!',
  },
  'x9k2p8q7z1.badc2.net': {
    A: '(None)',
    AAAA: '(None)',
    MX: '(None)',
    TXT: '(None)',
    status: 'NXDOMAIN',
    threat: 'DGA MALWARE ALERT: High-entropy domain returning NXDOMAIN = C2 Domain Generation Algorithm!',
  },
};

export function DnsDhcpLab() {
  const [tab, setTab] = useState<'dns' | 'dhcp'>('dns');
  const [domain, setDomain] = useState('example.com');
  const [recType, setRecType] = useState<'A' | 'AAAA' | 'MX' | 'TXT'>('A');
  const [inspectedTxt, setInspectedTxt] = useState(false);
  const [inspectedDga, setInspectedDga] = useState(false);

  // DHCP DORA state
  const [doraStep, setDoraStep] = useState(0);
  const [dhcpSnooping, setDhcpSnooping] = useState(false);
  const [roguePresent, setRoguePresent] = useState(true);

  const rec = DNS_RECORDS[domain] ?? DNS_RECORDS['example.com'];

  const doraMessages = [
    'Client PC sends DHCP DISCOVER (Src 0.0.0.0 -> Dst 255.255.255.255 UDP 67) looking for an IP.',
    roguePresent && !dhcpSnooping
      ? 'WARNING! ROGUE ATTACKER sends fast fake DHCP OFFER assigning Attacker Gateway 192.168.1.99!'
      : 'Trusted DHCP Server sends DHCP OFFER (192.168.1.50/24, Gateway .1, DNS 192.168.1.10).',
    'Client sends DHCP REQUEST broadcasting which server IP offer it accepts cleanly.',
    roguePresent && !dhcpSnooping
      ? 'COMPROMISED: Client locked Rogue Gateway .99 -> ALL traffic routed through Attacker (MitM)!'
      : 'DHCP ACK complete! Client safely holds 192.168.1.50 with Rogue DHCP Snooping protection active.',
  ];

  const missions = [
    {
      id: 'm-txt',
      title: 'Inspect Email SPF TXT Record on example.com',
      hint: 'Keep example.com selected and click TXT record type.',
      passed: inspectedTxt,
    },
    {
      id: 'm-dga',
      title: 'Catch NXDOMAIN DGA Malware Domain',
      hint: 'Click the suspicious x9k2p8q7z1.badc2.net preset in DNS tab.',
      passed: inspectedDga,
    },
    {
      id: 'm-snoop',
      title: 'Stop Rogue DHCP MitM with DHCP Snooping',
      hint: 'Open DHCP DORA tab -> turn ON Switch DHCP Snooping -> complete all 4 steps.',
      passed: dhcpSnooping && doraStep === 3,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        <button
          type="button"
          onClick={() => setTab('dns')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'dns' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          DNS Recursive Resolver &amp; Threat Inspector (Ch 22)
        </button>
        <button
          type="button"
          onClick={() => setTab('dhcp')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'dhcp' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          DHCP 4-Step DORA &amp; Rogue Snooping Lab (Ch 23)
        </button>
      </div>

      {tab === 'dns' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Globe className="h-4 w-4" />
            INTERACTIVE DNS LOOKUP &amp; SOC THREAT ANALYZER
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.keys(DNS_RECORDS).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setDomain(d);
                  if (d.includes('badc2')) setInspectedDga(true);
                }}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs ${
                  domain === d
                    ? 'border-cyan-400 bg-cyan-500/20 text-white'
                    : 'border-slate-800 bg-slate-950 text-slate-400'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {(['A', 'AAAA', 'MX', 'TXT'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setRecType(t);
                  if (t === 'TXT' && domain === 'example.com') setInspectedTxt(true);
                }}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-bold ${
                  recType === t
                    ? 'bg-emerald-500 text-slate-950'
                    : 'border border-slate-700 bg-slate-800 text-slate-300'
                }`}
              >
                dig {t}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#05080f] p-4 font-mono text-xs space-y-2">
            <div className="text-slate-400">
              ;; QUERY: {domain} | IN {recType} | status:{' '}
              <span className={rec.status === 'NXDOMAIN' ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                {rec.status}
              </span>
            </div>
            <div className="text-sm font-bold text-cyan-300">ANSWER: {rec[recType]}</div>
          </div>

          {rec.threat && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
              {rec.threat}
            </div>
          )}
        </div>
      )}

      {tab === 'dhcp' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Radio className="h-4 w-4" />
            DHCP DORA PACKET EXCHANGE &amp; SWITCH SNOOPING LAB
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-2 text-rose-200">
              <input
                type="checkbox"
                checked={roguePresent}
                onChange={(e) => setRoguePresent(e.target.checked)}
              />
              Attacker Rogue DHCP Server on LAN
            </label>
            <label className="flex items-center gap-2 text-emerald-300 font-semibold">
              <input
                type="checkbox"
                checked={dhcpSnooping}
                onChange={(e) => setDhcpSnooping(e.target.checked)}
              />
              Enable Switch DHCP Snooping (Blocks untrusted Offer/ACK)
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {['1. Discover', '2. Offer', '3. Request', '4. ACK'].map((lbl, idx) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setDoraStep(idx)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  doraStep === idx
                    ? 'border-cyan-400 bg-cyan-500/20 text-white'
                    : 'border-slate-800 bg-slate-950 text-slate-400'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div
            className={`rounded-xl border p-4 font-mono text-xs ${
              roguePresent && !dhcpSnooping && (doraStep === 1 || doraStep === 3)
                ? 'border-rose-500/50 bg-rose-500/15 text-rose-100'
                : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
            }`}
          >
            {doraMessages[doraStep]}
          </div>
        </div>
      )}
    </div>
  );
}
