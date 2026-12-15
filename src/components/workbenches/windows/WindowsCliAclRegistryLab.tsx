import { ArrowLeftRight, CheckCircle2, Database, Lock, Shield, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MissionBanner } from '../MissionBanner';

type CliRegTab = 'translator' | 'acl_uac' | 'registry';

const COMMAND_TRANSLATIONS = [
  { task: 'Current folder', cmd: 'cd', ps: 'Get-Location', linux: 'pwd' },
  { task: 'List including hidden', cmd: 'dir /a', ps: 'Get-ChildItem -Force', linux: 'ls -la' },
  { task: 'Show ADS streams', cmd: 'dir /r file.txt', ps: 'Get-Item file.txt -Stream *', linux: 'xattr / lsattr' },
  { task: 'Search text (regex)', cmd: 'findstr /i /n "err" *.log', ps: 'Select-String -Path *.log -Pattern "err"', linux: 'grep -in "err" *.log' },
  { task: 'Compute SHA-256 hash', cmd: 'certutil -hashfile app.exe SHA256', ps: 'Get-FileHash app.exe -Algorithm SHA256', linux: 'sha256sum app.exe' },
  { task: 'Processes + cmdline', cmd: 'tasklist /v', ps: 'Get-CimInstance Win32_Process | Select ProcessId,CommandLine', linux: 'ps aux' },
  { task: 'Network connections + PID', cmd: 'netstat -ano', ps: 'Get-NetTCPConnection -State Listen,Established', linux: 'ss -tunap' },
  { task: 'DNS cache (volatile!)', cmd: 'ipconfig /displaydns', ps: 'Get-DnsClientCache', linux: 'resolvectl statistics' },
  { task: 'Local users & admins', cmd: 'net localgroup Administrators', ps: 'Get-LocalGroupMember Administrators', linux: 'getent group sudo' },
  { task: 'Query Event Logs', cmd: 'wevtutil qe Security /c:10 /rd:true', ps: 'Get-WinEvent -FilterHashtable @{LogName="Security";Id=4625}', linux: 'journalctl -u ssh -n 20' },
  { task: 'Audit policy check', cmd: 'auditpol /get /category:*', ps: 'auditpol /get /category:* /r | ConvertFrom-Csv', linux: 'auditctl -l' },
  { task: 'Scheduled tasks / jobs', cmd: 'schtasks /query /fo LIST /v', ps: 'Get-ScheduledTask | Where TaskPath -notlike "\\Microsoft*"', linux: 'crontab -l; systemctl list-timers' },
  { task: 'Services & binary path', cmd: 'sc qc wuauserv', ps: 'Get-CimInstance Win32_Service | Select Name,PathName', linux: 'systemctl cat ssh' },
  { task: 'Permissions ACL', cmd: 'icacls C:\\Lab', ps: 'Get-Acl C:\\Lab | Format-List', linux: 'ls -ld; getfacl' },
  { task: 'Defender status & exclusions', cmd: 'MpCmdRun.exe -Scan -ScanType 1', ps: 'Get-MpComputerStatus; (Get-MpPreference).ExclusionPath', linux: 'clamscan / auditd' },
];

const REGISTRY_HIVEMAP = [
  { key: 'HKLM\\SYSTEM', disk: 'C:\\Windows\\System32\\config\\SYSTEM', trap: 'Contains ControlSet001/002 + Select\\Current (no CurrentControlSet offline!)', forens: 'Services, USBSTOR, BAM, TimeZone, ShutdownTime' },
  { key: 'HKLM\\SOFTWARE', disk: 'C:\\Windows\\System32\\config\\SOFTWARE', trap: '32-bit apps redirected to WOW6432Node on x64 Windows', forens: 'Installed software, NetworkList (local time!), ProfileList SID map' },
  { key: 'HKLM\\SAM & SECURITY', disk: 'C:\\Windows\\System32\\config\\SAM | SECURITY', trap: 'Locked on live OS; high credential sensitivity (authorized IR only)', forens: 'Local RIDs, logon counts, LSA policy secrets' },
  { key: 'HKCU (HKU\\<SID>)', disk: 'C:\\Users\\<user>\\NTUSER.DAT (+ .LOG1/.LOG2)', trap: 'Dirty hive if .LOG1/.LOG2 not replayed!', forens: 'UserAssist (ROT13), RunMRU, RecentDocs, RDP MRU, Run keys' },
  { key: 'HKU\\<SID>_Classes', disk: '...\\AppData\\Local\\Microsoft\\Windows\\UsrClass.dat', trap: 'Stores per-user COM hijack CLSIDs & explorer views', forens: 'ShellBags (browsed folders), MUICache' },
  { key: 'Amcache.hve', disk: 'C:\\Windows\\AppCompat\\Programs\\Amcache.hve', trap: 'Presence != execution; copy via VSS/forensic image', forens: 'FileId SHA-1 hashes of executables & drivers' },
];

export function WindowsCliAclRegistryLab() {
  const [tab, setTab] = useState<CliRegTab>('translator');
  const [filterText, setFilterText] = useState('');

  // ACL + UAC simulator
  const [explicitDeny, setExplicitDeny] = useState(false);
  const [explicitAllow, setExplicitAllow] = useState(true);
  const [inheritedAllow, setInheritedAllow] = useState(true);
  const [uacShell, setUacShell] = useState<'medium' | 'high'>('medium');
  const [targetRequiresAdmin, setTargetRequiresAdmin] = useState(true);

  // ROT13 decoder for UserAssist
  const [rot13Text, setRot13Text] = useState('P:\\Jvaqbjf\\Flfgrz32\\abgrcnq.rkr');

  const filteredCommands = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return COMMAND_TRANSLATIONS;
    return COMMAND_TRANSLATIONS.filter(
      (c) =>
        c.task.toLowerCase().includes(q) ||
        c.cmd.toLowerCase().includes(q) ||
        c.ps.toLowerCase().includes(q) ||
        c.linux.toLowerCase().includes(q)
    );
  }, [filterText]);

  const aclDecision = useMemo(() => {
    if (targetRequiresAdmin && uacShell === 'medium') {
      return {
        ok: false,
        reason: 'UAC Split Token: Admin user is running with Filtered Medium Integrity token -> Access Denied until "Run as administrator" (High token)!',
      };
    }
    if (explicitDeny) {
      return {
        ok: false,
        reason: 'Step 1 (Canonical ACE Order): Explicit DENY matched first -> ACCESS DENIED (overrides Allow)!',
      };
    }
    if (explicitAllow) {
      return {
        ok: true,
        reason: 'Step 2: Explicit ALLOW matched -> ACCESS GRANTED.',
      };
    }
    if (inheritedAllow) {
      return {
        ok: true,
        reason: 'Step 4: Inherited ALLOW (I) from parent folder matched -> ACCESS GRANTED.',
      };
    }
    return {
      ok: false,
      reason: 'No matching Allow ACE found (or /inheritance:r stripped parent rules) -> ACCESS DENIED.',
    };
  }, [explicitDeny, explicitAllow, inheritedAllow, uacShell, targetRequiresAdmin]);

  const decodedRot13 = useMemo(() => {
    return rot13Text.replace(/[a-zA-Z]/g, (c) => {
      const base = c <= 'Z' ? 65 : 97;
      return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
    });
  }, [rot13Text]);

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner
        missions={[
          {
            id: 'win-acl-deny',
            title: 'Prove NTFS Explicit DENY Beats ALLOW',
            hint: 'Open NTFS ACL & UAC Token tab -> enable both Explicit ALLOW and Explicit DENY.',
            passed: explicitDeny && explicitAllow,
          },
          {
            id: 'win-reg-rot13',
            title: 'Decode UserAssist Execution Artifact',
            hint: 'Open Registry Hives & UserAssist tab and inspect the decoded C:\\Windows\\... path.',
            passed: tab === 'registry' && decodedRot13.toLowerCase().includes('notepad'),
          },
        ]}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs text-sky-300">
            <ArrowLeftRight className="h-4 w-4" />
            WINDOWS CLI, ACL/UAC &amp; REGISTRY FORENSICS LAB
          </div>
          <h2 className="mt-0.5 text-lg font-bold text-white">
            Switch between focused tools cleanly — zero clutter
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1">
          {(
            [
              ['translator', 'CMD / PowerShell / Linux'],
              ['acl_uac', 'NTFS ACL & UAC Token'],
              ['registry', 'Registry Hives & UserAssist'],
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

      {/* TAB 1: Translator */}
      {tab === 'translator' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-white">
              Windows (CMD &amp; PowerShell) &lt;-&gt; Linux Command Matrix
            </div>
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Search task (hash, event, port, acl)..."
              className="w-full max-w-xs rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-sky-500"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 font-mono text-[11px] text-slate-400">
                <tr>
                  <th className="py-2 pr-3">Task</th>
                  <th className="py-2 pr-3">CMD</th>
                  <th className="py-2 pr-3">PowerShell</th>
                  <th className="py-2">Linux</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono text-[11px]">
                {filteredCommands.map((c) => (
                  <tr key={c.task} className="hover:bg-slate-800/30">
                    <td className="py-2.5 pr-3 font-sans font-medium text-white">{c.task}</td>
                    <td className="py-2.5 pr-3 text-amber-300">{c.cmd}</td>
                    <td className="py-2.5 pr-3 text-sky-300">{c.ps}</td>
                    <td className="py-2.5 text-emerald-300">{c.linux}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ACL + UAC Split Token */}
      {tab === 'acl_uac' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Lock className="h-4 w-4 text-sky-400" />
            Windows Canonical ACE Evaluation &amp; UAC Split Token Simulator
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 text-xs space-y-3">
              <div className="font-mono font-bold text-sky-300">1. UAC PROCESS INTEGRITY TOKEN</div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setUacShell('medium')}
                  className={`flex-1 rounded-lg border py-2 font-mono ${
                    uacShell === 'medium'
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400'
                  }`}
                >
                  Filtered Token (Medium)
                </button>
                <button
                  type="button"
                  onClick={() => setUacShell('high')}
                  className={`flex-1 rounded-lg border py-2 font-mono ${
                    uacShell === 'high'
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400'
                  }`}
                >
                  Run As Admin (High)
                </button>
              </div>
              <label className="flex items-center justify-between text-slate-300 pt-1">
                <span>Target folder requires Administrators group</span>
                <input
                  type="checkbox"
                  checked={targetRequiresAdmin}
                  onChange={(e) => setTargetRequiresAdmin(e.target.checked)}
                  className="accent-sky-400"
                />
              </label>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 text-xs space-y-2.5">
              <div className="font-mono font-bold text-emerald-300">2. DACL ACE RULES (TOP TO BOTTOM)</div>
              <label className="flex items-center justify-between text-slate-300">
                <span>Explicit DENY ACE present (<code className="font-mono text-rose-300">icacls /deny</code>)</span>
                <input type="checkbox" checked={explicitDeny} onChange={(e) => setExplicitDeny(e.target.checked)} />
              </label>
              <label className="flex items-center justify-between text-slate-300">
                <span>Explicit ALLOW ACE present (<code className="font-mono text-emerald-300">icacls /grant</code>)</span>
                <input type="checkbox" checked={explicitAllow} onChange={(e) => setExplicitAllow(e.target.checked)} />
              </label>
              <label className="flex items-center justify-between text-slate-300">
                <span>Inherited ALLOW (I) from Parent (<code className="font-mono text-sky-300">/inheritance:e</code>)</span>
                <input type="checkbox" checked={inheritedAllow} onChange={(e) => setInheritedAllow(e.target.checked)} />
              </label>
            </div>
          </div>

          <div
            className={`flex items-center gap-2.5 rounded-xl border p-4 text-xs font-medium ${
              aclDecision.ok
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                : 'border-rose-500/50 bg-rose-500/15 text-rose-200'
            }`}
          >
            {aclDecision.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
            )}
            <span>{aclDecision.reason}</span>
          </div>
        </div>
      )}

      {/* TAB 3: Registry Hives & ROT13 */}
      {tab === 'registry' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Shield className="h-4 w-4 text-amber-400" />
              UserAssist ROT13 Live Decoder (<code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-amber-300">NTUSER.DAT\...\UserAssist\Count</code>)
            </div>
            <input
              type="text"
              value={rot13Text}
              onChange={(e) => setRot13Text(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-amber-300 outline-none focus:border-amber-500"
            />
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 px-3.5 py-2.5 font-mono text-xs text-emerald-300">
              Decoded Program Path: <strong className="text-white">{decodedRot13}</strong>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Database className="h-4 w-4 text-sky-400" />
              Registry Hives -&gt; Disk Files &amp; Forensic Traps
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {REGISTRY_HIVEMAP.map((h) => (
                <div key={h.key} className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 text-xs space-y-1">
                  <div className="font-mono font-bold text-sky-300">{h.key}</div>
                  <div className="font-mono text-[11px] text-slate-400">{h.disk}</div>
                  <div className="text-amber-300"><strong>Trap:</strong> {h.trap}</div>
                  <div className="text-emerald-300"><strong>Artifacts:</strong> {h.forens}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
