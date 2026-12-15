import { AlertTriangle, CheckCircle2, FileSearch, Lock, Search, ShieldAlert, Terminal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MissionBanner } from '../MissionBanner';

type WinTab = 'events' | 'b64' | 'playbooks';

interface SimWinEvent {
  recordId: number;
  timeUtc: string;
  channel: 'Security' | 'System' | 'PowerShell/Operational' | 'Sysmon/Operational';
  id: number;
  scenario: 'brute_rdp' | 'encoded_ps' | 'persistence' | 'kerberoast';
  subject: string;
  target: string;
  logonType?: string;
  ip?: string;
  detail: string;
  pivot: string;
  mitre: string;
}

const SIM_EVENTS: SimWinEvent[] = [
  {
    recordId: 88010,
    timeUtc: '2026-11-14 04:20:05Z',
    channel: 'Security',
    id: 4625,
    scenario: 'brute_rdp',
    subject: 'SYSTEM',
    target: 'capstone_nouser1',
    logonType: '3 (Network)',
    ip: '10.10.10.30',
    detail: 'Failed logon • Status=0xC000006D SubStatus=0xC0000064 (Username does not exist)',
    pivot: 'IpAddress=10.10.10.30',
    mitre: 'T1110.003 (Password Spray)',
  },
  {
    recordId: 88015,
    timeUtc: '2026-11-14 04:21:02Z',
    channel: 'Security',
    id: 4625,
    scenario: 'brute_rdp',
    subject: 'SYSTEM',
    target: 'labadmin',
    logonType: '10 (RDP)',
    ip: '10.10.10.30',
    detail: 'Failed logon • SubStatus=0xC000006A (Correct user, wrong password)',
    pivot: 'IpAddress=10.10.10.30',
    mitre: 'T1110.001 (Brute Force)',
  },
  {
    recordId: 88022,
    timeUtc: '2026-11-14 04:22:40Z',
    channel: 'Security',
    id: 4624,
    scenario: 'brute_rdp',
    subject: 'WIN11-CLIENT$',
    target: 'LAB\\labadmin',
    logonType: '10 (RemoteInteractive RDP)',
    ip: '10.10.10.30',
    detail: 'Successful logon after failures • ElevatedToken=%%1937 (Full) • Auth=Kerberos',
    pivot: 'TargetLogonId=0x4A912',
    mitre: 'T1021.001 (RDP) + T1078',
  },
  {
    recordId: 88023,
    timeUtc: '2026-11-14 04:22:40Z',
    channel: 'Security',
    id: 4672,
    scenario: 'brute_rdp',
    subject: 'LAB\\labadmin',
    target: '-',
    detail: 'Special privileges assigned (SeDebugPrivilege, SeBackupPrivilege, SeTakeOwnershipPrivilege)',
    pivot: 'SubjectLogonId=0x4A912',
    mitre: 'Admin session',
  },
  {
    recordId: 19204,
    timeUtc: '2026-11-14 04:31:12Z',
    channel: 'Sysmon/Operational',
    id: 1,
    scenario: 'encoded_ps',
    subject: 'LAB\\labadmin',
    target: 'powershell.exe',
    detail: 'Parent=cmd.exe | OriginalFileName=PowerShell.EXE | Cmd=powershell.exe -NoProfile -EncodedCommand VwByAGkAdABlAC0ATwB1AHQAcAB1AHQAIAAiAGgAZQBsAGwAbwAgAFMATwBDACIA',
    pivot: 'ProcessGuid={A110-...-0001} LogonId=0x4A912',
    mitre: 'T1059.001 + T1027',
  },
  {
    recordId: 7401,
    timeUtc: '2026-11-14 04:31:13Z',
    channel: 'PowerShell/Operational',
    id: 4104,
    scenario: 'encoded_ps',
    subject: 'LAB\\labadmin',
    target: 'ScriptBlockText',
    detail: 'Decoded ScriptBlock logged at execution: Write-Output "hello SOC"',
    pivot: 'User=LAB\\labadmin',
    mitre: 'T1059.001 (Visibility)',
  },
  {
    recordId: 88040,
    timeUtc: '2026-11-14 04:32:30Z',
    channel: 'Security',
    id: 4698,
    scenario: 'persistence',
    subject: 'LAB\\labadmin',
    target: '\\CapstoneTask',
    detail: 'Scheduled Task created • TaskContent Exec=cmd.exe Args="/c echo capstone"',
    pivot: 'SubjectLogonId=0x4A912',
    mitre: 'T1053.005 (Scheduled Task)',
  },
  {
    recordId: 12041,
    timeUtc: '2026-11-14 04:32:45Z',
    channel: 'System',
    id: 7045,
    scenario: 'persistence',
    subject: 'Service Control Manager',
    target: 'CapstoneSvc',
    detail: 'New service installed • ImagePath="C:\\Windows\\System32\\cmd.exe /c echo capstone" • Account=LocalSystem',
    pivot: 'ServiceName=CapstoneSvc',
    mitre: 'T1543.003 (Windows Service)',
  },
  {
    recordId: 19230,
    timeUtc: '2026-11-14 04:33:05Z',
    channel: 'Sysmon/Operational',
    id: 13,
    scenario: 'persistence',
    subject: 'reg.exe',
    target: 'HKU\\S-1-5-21-...\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\\CapstoneRun',
    detail: 'RegistryValue Set • Details="cmd.exe /c echo capstone"',
    pivot: 'ProcessGuid={A110-...-0009}',
    mitre: 'T1547.001 (Run Keys)',
  },
  {
    recordId: 88055,
    timeUtc: '2026-11-14 04:34:10Z',
    channel: 'Security',
    id: 4720,
    scenario: 'persistence',
    subject: 'LAB\\labadmin',
    target: 'capstone_tmp',
    detail: 'Local user account created -> immediately followed by 4732 adding to Administrators',
    pivot: 'SubjectLogonId=0x4A912',
    mitre: 'T1136.001 + T1098',
  },
  {
    recordId: 90122,
    timeUtc: '2026-11-14 04:36:00Z',
    channel: 'Security',
    id: 4769,
    scenario: 'kerberoast',
    subject: 'alice@LAB.LOCAL',
    target: 'MSSQLSvc/DB01.lab.local:1433',
    ip: '10.10.10.20',
    detail: 'Kerberos Service Ticket (TGS-REQ) on DC • TicketEncryptionType=0x17 (RC4-HMAC legacy)',
    pivot: 'IpAddress=10.10.10.20',
    mitre: 'T1558.003 (Kerberoasting signal)',
  },
  {
    recordId: 12055,
    timeUtc: '2026-11-14 04:38:15Z',
    channel: 'System',
    id: 104,
    scenario: 'persistence',
    subject: 'LAB\\labadmin',
    target: 'CapstoneLog',
    detail: 'Event log cleared (note: Security log clear produces Event 1102)',
    pivot: 'Subject=LAB\\labadmin',
    mitre: 'T1070.001 (Clear Event Logs)',
  },
];

const WIN_PLAYBOOKS = [
  {
    title: '1. Brute Force / Spray -> Success',
    signals: '4625 (0xC000006A / 0xC0000064) -> 4624 -> 4672',
    check: 'Source IP owner, DistinctUsers (spray vs brute), post-logon 4688/Sysmon 1.',
    escalate: 'Success after failures on privileged account or unknown source IP.',
  },
  {
    title: '2. Suspicious / Encoded PowerShell',
    signals: 'Sysmon 1 (-EncodedCommand) + PowerShell 4104 + Parent Chain',
    check: 'Decode UTF-16LE Base64 (never run iex!), inspect Parent (Office/cmd/wsmprovhost), check Sysmon 3/22.',
    escalate: 'Download/execute (iwr/WebClient), LSASS access (Sysmon 10), or persistence drop.',
  },
  {
    title: '3. Service / Task Persistence',
    signals: 'System 7045 / Security 4697 / Security 4698 / TaskScheduler 106',
    check: 'Binary path (AppData/Temp/Public?), signature status, RunAs account (SYSTEM?), creator LogonId.',
    escalate: 'Unsigned or user-writable binary running as SYSTEM outside maintenance.',
  },
  {
    title: '4. Lateral Movement (SMB / RDP / WinRM)',
    signals: '4624 Type 3 or 10 + 5140 (ADMIN$/C$) + 1149 / LSM 21 + 7045',
    check: 'Jump-host baseline, source IP, RDP MRU on source, followed by remote service/task creation.',
    escalate: 'Unusual source jumping across multiple hosts or accessing admin shares off-hours.',
  },
  {
    title: '5. Log Clear / Defense Tampering',
    signals: 'Security 1102 / System 104 / Audit 4719 / Defender 5001, 5007 / Sysmon 4, 16',
    check: 'Who ran it (SubjectLogonId), check SIEM/WEF + VSS older .evtx copies, adjacent activity.',
    escalate: 'Any unplanned log clear, Defender exclusion addition, or Sysmon stop = High priority.',
  },
];

function decodeUtf16LeBase64(b64: string): string {
  try {
    const clean = b64.trim();
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-16le').decode(bytes);
  } catch {
    return 'Invalid Base64 string for UTF-16LE PowerShell -EncodedCommand';
  }
}

function encodeUtf16LeBase64(text: string): string {
  const bytes = new Uint8Array(text.length * 2);
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    bytes[i * 2] = code & 0xff;
    bytes[i * 2 + 1] = code >> 8;
  }
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

export function WindowsEventTriageLab() {
  const [tab, setTab] = useState<WinTab>('events');
  const [scenarioFilter, setScenarioFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [b64Input, setB64Input] = useState(
    'VwByAGkAdABlAC0ATwB1AHQAcAB1AHQAIAAiAGgAZQBsAGwAbwAgAFMATwBDACIA'
  );
  const [plainInput, setPlainInput] = useState('Write-Output "hello SOC"');

  const filteredEvents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return SIM_EVENTS.filter((e) => {
      if (scenarioFilter !== 'all' && e.scenario !== scenarioFilter) return false;
      if (!q) return true;
      return (
        String(e.id).includes(q) ||
        e.detail.toLowerCase().includes(q) ||
        e.target.toLowerCase().includes(q) ||
        e.mitre.toLowerCase().includes(q)
      );
    });
  }, [scenarioFilter, searchTerm]);

  const decodedText = useMemo(() => decodeUtf16LeBase64(b64Input), [b64Input]);
  const encodedOutput = useMemo(() => encodeUtf16LeBase64(plainInput), [plainInput]);

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner
        missions={[
          {
            id: 'win-ev-1102',
            title: 'Find Event ID for Security Log Clear',
            hint: 'Search for "1102" in the Event Log & Sysmon Triage search bar.',
            passed: searchTerm.includes('1102'),
          },
          {
            id: 'win-ev-b64',
            title: 'Decode Obfuscated PowerShell Payload',
            hint: 'Switch to "-EncodedCommand Decoder" tab and inspect decoded UTF-16LE text.',
            passed: tab === 'b64' && decodedText.length > 5,
          },
        ]}
      />
      {/* Focused Sub-Tab Bar (Zero Khichdi!) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs text-sky-300">
            <ShieldAlert className="h-4 w-4" />
            WINDOWS SOC LAB • EVENT LOGS, SYSMON &amp; PLAYBOOKS
          </div>
          <h2 className="mt-0.5 text-lg font-bold text-white">
            Pick one focused investigation tool at a time
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1">
          {(
            [
              ['events', 'Event Log & Sysmon Triage'],
              ['b64', '-EncodedCommand Decoder'],
              ['playbooks', 'SOC Alert Playbooks'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === id
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Event Logs & Sysmon Triage */}
      {tab === 'events' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                ['all', 'All Capstone Events'],
                ['brute_rdp', 'Spray -> RDP (4625/4624)'],
                ['encoded_ps', 'Encoded PS (Sysmon 1 / 4104)'],
                ['persistence', 'Tasks/Svc/Run/Clear'],
                ['kerberoast', 'Kerberos RC4 (4769)'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setScenarioFilter(id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    scenarioFilter === id
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter ID (4625), SubStatus, T1059..."
                className="rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredEvents.map((ev) => (
              <div
                key={ev.recordId + '-' + ev.id}
                className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 font-mono">
                    <span className="rounded bg-sky-500/20 px-2 py-0.5 font-bold text-sky-300">
                      ID {ev.id}
                    </span>
                    <span className="text-slate-400">{ev.channel}</span>
                    <span className="text-emerald-300">{ev.timeUtc}</span>
                    <span className="text-slate-500">RecordId={ev.recordId}</span>
                  </div>
                  <span className="rounded border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-200">
                    {ev.mitre}
                  </span>
                </div>

                <div className="mt-2 text-slate-200">{ev.detail}</div>

                <div className="mt-2 flex flex-wrap gap-3 font-mono text-[11px] text-slate-400">
                  <span>Subject: <strong className="text-slate-200">{ev.subject}</strong></span>
                  <span>Target: <strong className="text-slate-200">{ev.target}</strong></span>
                  {ev.logonType && <span>LogonType: <strong className="text-cyan-300">{ev.logonType}</strong></span>}
                  {ev.ip && <span>IP: <strong className="text-rose-300">{ev.ip}</strong></span>}
                  <span>Pivot: <strong className="text-violet-300">{ev.pivot}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PowerShell -EncodedCommand Decoder */}
      {tab === 'b64' && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <FileSearch className="h-4 w-4 text-sky-400" />
              Safe Decode Only (PowerShell UTF-16LE Base64)
            </div>
            <p className="text-xs text-slate-400">
              Never run suspicious <code className="text-sky-300">-EncodedCommand</code> strings with{' '}
              <code>iex</code>. Decode bytes safely in UTF-16LE (<code>[Text.Encoding]::Unicode</code>) first.
            </p>
            <textarea
              rows={4}
              value={b64Input}
              onChange={(e) => setB64Input(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-amber-300 outline-none focus:border-sky-500"
            />
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/25 p-3.5 font-mono text-xs">
              <div className="text-[11px] text-emerald-400">Decoded Output (Read-Only):</div>
              <div className="mt-1 break-all text-white">{decodedText}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Terminal className="h-4 w-4 text-emerald-400" />
              Lab Benign Command Encoder (DET-001 Test)
            </div>
            <p className="text-xs text-slate-400">
              Generate a harmless Base64 payload to test your Sysmon Event 1 + PowerShell 4104 rules.
            </p>
            <input
              type="text"
              value={plainInput}
              onChange={(e) => setPlainInput(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-emerald-500"
            />
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs space-y-1.5">
              <div className="text-slate-400">Command to test in lab VM:</div>
              <div className="break-all text-cyan-300">
                powershell.exe -NoProfile -EncodedCommand {encodedOutput}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SOC Playbooks */}
      {tab === 'playbooks' && (
        <div className="grid gap-4 md:grid-cols-2">
          {WIN_PLAYBOOKS.map((pb) => (
            <div
              key={pb.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-2.5 text-xs"
            >
              <div className="text-sm font-bold text-white">{pb.title}</div>
              <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 font-mono text-sky-200">
                Signals: {pb.signals}
              </div>
              <p className="text-slate-300">
                <strong className="text-slate-100">Pull &amp; Check:</strong> {pb.check}
              </p>
              <div className="flex items-start gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-rose-200">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                <span>
                  <strong>Escalate / Contain When:</strong> {pb.escalate}
                </span>
              </div>
            </div>
          ))}

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5 text-xs space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
              <Lock className="h-4 w-4" />
              Golden Containment Order (Ch 17 &amp; Ch 22)
            </div>
            <ul className="space-y-1.5 text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                1. Preserve volatile evidence first (Get-NetSnapshot, Memory, Logs + SHA-256)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                2. Obtain IR authorization before isolating host or disabling accounts
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                3. Never dump LSASS/SAM outside strict authorized IR workflows
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
