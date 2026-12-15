import { FileSearch, Server, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

const AUDIT_RECORDS = [
  {
    id: 'a1',
    raw: 'type=SYSCALL msg=audit(1740795820.112:891): arch=c000003e syscall=59 success=yes auid=1002 uid=0 euid=0 tty=pts0 comm="cat" exe="/usr/bin/cat" key="shadow_read"',
    auid: '1002 (alice)',
    verdict: 'ALERT: User 1002 escalated via sudo (uid=0) and read sensitive shadow key!',
  },
  {
    id: 'a2',
    raw: 'type=SYSCALL msg=audit(1740795845.400:895): arch=c000003e syscall=59 success=yes auid=1004 uid=0 euid=0 comm="useradd" exe="/usr/sbin/useradd" key="user_mod"',
    auid: '1004 (devops_temp)',
    verdict: 'HIGH ALERT: Backdoor user creation triggered by original login auid=1004!',
  },
];

export function SystemdAuditLab() {
  const [tab, setTab] = useState<'auditd' | 'systemd'>('auditd');
  const [selectedRec, setSelectedRec] = useState('a1');
  const [suspectedAuid, setSuspectedAuid] = useState('');

  // systemd unit hardening toggles
  const [noNewPrivs, setNoNewPrivs] = useState(false);
  const [protectSystem, setProtectSystem] = useState(false);
  const [privateTmp, setPrivateTmp] = useState(false);

  const rec = AUDIT_RECORDS.find((r) => r.id === selectedRec) ?? AUDIT_RECORDS[0];

  const missions = [
    {
      id: 'm-auid',
      title: 'Identify Real Human Attacker auid for shadow_read',
      hint: 'Inspect auid= inside the auditd SYSCALL log above and type 1002 below.',
      passed: suspectedAuid.trim() === '1002',
    },
    {
      id: 'm-sys',
      title: 'Harden systemd Service Sandbox (3/3 directives)',
      hint: 'In systemd tab, enable NoNewPrivileges, ProtectSystem=strict, and PrivateTmp.',
      passed: noNewPrivs && protectSystem && privateTmp,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        <button
          type="button"
          onClick={() => setTab('auditd')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'auditd' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          auditd auid Forensics &amp; journalctl (Ch 14–16)
        </button>
        <button
          type="button"
          onClick={() => setTab('systemd')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'systemd' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          systemd Unit Security Hardener (Ch 13, 20)
        </button>
      </div>

      {tab === 'auditd' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-emerald-300">
            <FileSearch className="h-4 w-4" />
            LINUX AUDITD FORENSIC TRACE DECODER
          </div>
          <div className="flex flex-wrap gap-2">
            {AUDIT_RECORDS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRec(r.id)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs ${
                  selectedRec === r.id ? 'border-emerald-400 bg-emerald-500/20 text-white' : 'border-slate-800 bg-slate-950 text-slate-400'
                }`}
              >
                {r.id.toUpperCase()} • {r.auid}
              </button>
            ))}
          </div>
          <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#05080f] p-3.5 font-mono text-xs text-cyan-300">
            {rec.raw}
          </pre>
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
            {rec.verdict}
          </div>
          <label className="block text-xs">
            <span className="text-slate-400">Mission Check — Enter numeric auid for shadow_read:</span>
            <input
              value={suspectedAuid}
              onChange={(e) => setSuspectedAuid(e.target.value)}
              placeholder="e.g. 1002"
              className="mt-1 ml-2 w-32 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-emerald-300"
            />
          </label>
        </div>
      )}

      {tab === 'systemd' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-emerald-300">
            <Server className="h-4 w-4" />
            SYSTEMD SERVICE UNIT HARDENING SANDBOX
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between">
              <span>NoNewPrivileges=yes</span>
              <input type="checkbox" checked={noNewPrivs} onChange={(e) => setNoNewPrivs(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between">
              <span>ProtectSystem=strict</span>
              <input type="checkbox" checked={protectSystem} onChange={(e) => setProtectSystem(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between">
              <span>PrivateTmp=yes</span>
              <input type="checkbox" checked={privateTmp} onChange={(e) => setPrivateTmp(e.target.checked)} />
            </label>
          </div>
          <pre className="rounded-xl border border-slate-800 bg-[#05080f] p-4 font-mono text-xs text-emerald-300">
            {`[Service]
ExecStart=/usr/local/bin/api-worker
${noNewPrivs ? 'NoNewPrivileges=yes          # Blocks SUID/capability priv-esc!' : '# WARNING: SUID child binaries allowed!'}
${protectSystem ? 'ProtectSystem=strict         # /usr, /boot, /etc mounted read-only!' : '# WARNING: Service can overwrite system files!'}
${privateTmp ? 'PrivateTmp=yes               # Isolated private /tmp mount!' : '# WARNING: Shares public /tmp (symlink attack risk!)'}`}
          </pre>
        </div>
      )}
    </div>
  );
}
