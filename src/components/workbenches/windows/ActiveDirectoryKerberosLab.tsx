import { KeyRound, ShieldAlert, Users } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

export function ActiveDirectoryKerberosLab() {
  const [tab, setTab] = useState<'gpo' | 'kerberos'>('gpo');

  // GPO LSDOU Precedence Simulator
  const [domainGpoEnforced, setDomainGpoEnforced] = useState(false);
  const [ouBlockInheritance, setOuBlockInheritance] = useState(true);
  const [domainSetting] = useState('LockoutThreshold = 5 Fails (Domain Policy)');
  const [ouSetting] = useState('LockoutThreshold = 0 Disabled (Weak OU Policy)');

  // Kerberos Ticket & Clock Skew Lab
  const [clockSkewMin, setClockSkewMin] = useState(8);
  const [spnConfigured, setSpnConfigured] = useState(true);

  const gpoWinner =
    domainGpoEnforced || !ouBlockInheritance ? domainSetting : ouSetting;
  const gpoReason = domainGpoEnforced
    ? 'Domain GPO ENFORCED (No Override) wins over OU Block Inheritance!'
    : ouBlockInheritance
    ? 'OU Block Inheritance blocked Domain GPO -> Weak OU policy applied!'
    : 'Wait: Domain & OU conflict resolved by LSDOU (OU applies last unless Domain Enforced!).';

  const missions = [
    {
      id: 'm-gpo',
      title: 'Force Strong Domain Lockout Policy Past OU Block',
      hint: 'Enable "Enforced (No Override)" on the Domain GPO.',
      passed: domainGpoEnforced,
    },
    {
      id: 'm-krb',
      title: 'Fix KRB_AP_ERR_SKEW Kerberos Failure',
      hint: 'In Kerberos tab, sync clock drift cleanly within <= 5 minutes.',
      passed: clockSkewMin <= 5,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        <button
          type="button"
          onClick={() => setTab('gpo')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'gpo' ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          AD GPO Precedence (LSDOU + Enforced)
        </button>
        <button
          type="button"
          onClick={() => setTab('kerberos')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'kerberos' ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          Kerberos Clock Skew &amp; Kerberoasting Lab
        </button>
      </div>

      {tab === 'gpo' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-sky-300">
            <Users className="h-4 w-4" />
            ACTIVE DIRECTORY GROUP POLICY PRECEDENCE EVALUATOR (WIN CH 9, 15)
          </div>
          <div className="grid gap-3 md:grid-cols-2 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between">
              <span>OU: Block Inheritance Enabled</span>
              <input type="checkbox" checked={ouBlockInheritance} onChange={(e) => setOuBlockInheritance(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between">
              <span>Domain GPO: Enforced (No Override)</span>
              <input type="checkbox" checked={domainGpoEnforced} onChange={(e) => setDomainGpoEnforced(e.target.checked)} />
            </label>
          </div>
          <div
            className={`rounded-xl border p-4 font-mono text-xs ${
              domainGpoEnforced
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
            }`}
          >
            <div className="font-bold">EFFECTIVE POLICY ON WORKSTATION: {gpoWinner}</div>
            <div className="mt-1">{gpoReason}</div>
          </div>
        </div>
      )}

      {tab === 'kerberos' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-sky-300">
            <KeyRound className="h-4 w-4" />
            KERBEROS PORT 88 TICKET &amp; CLOCK SKEW SIMULATOR
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2">
              <span>DC Time Drift (Minutes): <strong className="text-sky-300">{clockSkewMin}m</strong></span>
              <input
                type="range"
                min={0}
                max={15}
                value={clockSkewMin}
                onChange={(e) => setClockSkewMin(Number(e.target.value))}
                className="accent-sky-400"
              />
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={spnConfigured} onChange={(e) => setSpnConfigured(e.target.checked)} />
              Service Account has SPN (MSSQLSvc/db01:1433)
            </label>
          </div>
          <div
            className={`rounded-xl border p-4 font-mono text-xs ${
              clockSkewMin <= 5
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-200'
            }`}
          >
            {clockSkewMin > 5
              ? `KRB_AP_ERR_SKEW: Time skew (${clockSkewMin} min) > 5-minute threshold -> Authentication DENIED (Sync NTP)!`
              : 'CLOCK OK: AS-REQ -> TGT issued -> TGS-REQ succeeds cleanly!'}
          </div>
          {spnConfigured && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
              Kerberoasting Exposure: Any domain user can request a TGS for MSSQLSvc/db01 (Event 4769 RC4 0x17) and crack its password offline unless using gMSA/25+ char AES keys!
            </div>
          )}
        </div>
      )}
    </div>
  );
}
