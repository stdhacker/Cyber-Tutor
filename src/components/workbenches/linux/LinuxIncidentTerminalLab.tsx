import { FolderTree, Play, RotateCcw, Terminal } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';
import { FHS_PROC_NODES, SYNTHETIC_INCIDENT_FILES } from '../../../data/linuxBashData';

interface HistoryEntry {
  cmd: string;
  output: string;
}

function decodeHexProctitle(hex: string): string {
  const clean = hex.trim().replace(/[^0-9a-fA-F]/g, '');
  if (clean.length < 2 || clean.length % 2 !== 0) return 'Invalid hex string';
  let out = '';
  for (let i = 0; i < clean.length; i += 2) {
    const byte = parseInt(clean.slice(i, i + 2), 16);
    out += byte === 0 ? ' ' : String.fromCharCode(byte);
  }
  return out.trim();
}

function runPipeline(rawCmd: string): string {
  const trimmed = rawCmd.trim();
  if (!trimmed) return '';
  if (trimmed === 'help') {
    return [
      'Available Investigation Commands (supports | pipes!):',
      '  ls                           List preloaded incident evidence files',
      '  cat <file>                   Print file contents',
      '  grep [-i|-v|-E] <pat> [file] Filter matching lines',
      '  head [-n N] / tail [-n N]    Show top or bottom lines',
      '  sort [-r] / uniq -c          Sort and count unique lines',
      '  cut -d<sep> -f<N>            Extract delimited field (e.g. cut -d: -f1)',
      '  awk \'{print $N}\'             Print space-delimited column (1-indexed)',
      '  wc -l                        Count lines',
      '  decode-proctitle <hex>       Decode hex-encoded auditd proctitle bytes',
      '  type -a ls                   Check PATH shadowing for ls',
      '  ss -tunap                    Show simulated open sockets & PIDs',
      '  stat <file>                  Inspect permissions, inode & MACB timestamps',
    ].join('\n');
  }

  if (trimmed === 'ls' || trimmed === 'ls -la') {
    return Object.keys(SYNTHETIC_INCIDENT_FILES)
      .map((f) => `-rw-r--r-- root root  ${SYNTHETIC_INCIDENT_FILES[f].length.toString().padStart(5)}  ${f}`)
      .join('\n');
  }

  if (trimmed === 'type -a ls') {
    return [
      'ls is /usr/local/bin/ls    <-- [SUSPICIOUS SHADOW BINARY BEFORE /usr/bin/ls!]',
      'ls is /usr/bin/ls',
    ].join('\n');
  }

  if (trimmed === 'ss -tunap') {
    return [
      'Netid State  Local Address:Port   Peer Address:Port     Process',
      'tcp   LISTEN 0.0.0.0:22           0.0.0.0:*             users:(("sshd",pid=4399,fd=3))',
      'tcp   LISTEN 0.0.0.0:80           0.0.0.0:*             users:(("nginx",pid=1204,fd=6))',
      'tcp   ESTAB  10.10.20.15:52110    198.51.100.77:4444    users:(("helper",pid=4355,fd=4))  <-- C2 BEACON!',
    ].join('\n');
  }

  if (trimmed === 'id') {
    return 'uid=1001(analyst) gid=1001(analyst) groups=1001(analyst),4(adm)';
  }

  if (trimmed.startsWith('decode-proctitle ')) {
    const hex = trimmed.replace('decode-proctitle ', '').trim();
    return `Decoded argv: ${decodeHexProctitle(hex)}`;
  }

  const stages = trimmed.split('|').map((s) => s.trim()).filter(Boolean);
  let lines: string[] = [];

  for (let sIdx = 0; sIdx < stages.length; sIdx++) {
    const stage = stages[sIdx];
    const parts = stage.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? [];
    const cmd = parts[0];
    const args = parts.slice(1).map((a) => a.replace(/^['"]|['"]$/g, ''));

    if (cmd === 'cat') {
      const target = args[0];
      if (!target || !SYNTHETIC_INCIDENT_FILES[target]) {
        return `cat: ${target ?? ''}: No such file (try 'ls' to list files)`;
      }
      lines = SYNTHETIC_INCIDENT_FILES[target].split('\n');
    } else if (cmd === 'stat') {
      const target = args[0] ?? '/tmp/ps_snapshot.txt';
      return [
        `  File: ${target}`,
        '  Size: 4820       Inode: 131092      Links: 1',
        'Access: (0755/-rwxr-xr-x)  Uid: ( 0/ root)   Gid: ( 0/ root)',
        'Modify: 2026-03-01 02:23:40.000000000 +0000',
        'Change: 2026-03-01 02:24:11.981200000 +0000  <-- [Ctime newer than Mtime]',
      ].join('\n');
    } else if (cmd === 'grep') {
      let ignoreCase = false;
      let invert = false;
      let isRegex = false;
      const nonFlags: string[] = [];
      for (const a of args) {
        if (a.startsWith('-')) {
          if (a.includes('i')) ignoreCase = true;
          if (a.includes('v')) invert = true;
          if (a.includes('E')) isRegex = true;
        } else {
          nonFlags.push(a);
        }
      }
      const pat = nonFlags[0] ?? '';
      const file = nonFlags[1];
      if (sIdx === 0 && file) {
        if (!SYNTHETIC_INCIDENT_FILES[file]) return `grep: ${file}: No such file`;
        lines = SYNTHETIC_INCIDENT_FILES[file].split('\n');
      }
      let regex: RegExp | null = null;
      if (isRegex) {
        try {
          regex = new RegExp(pat, ignoreCase ? 'i' : '');
        } catch (err) {
          return `grep: invalid regex: ${String(err)}`;
        }
      }
      lines = lines.filter((line) => {
        const hit = regex
          ? regex.test(line)
          : ignoreCase
          ? line.toLowerCase().includes(pat.toLowerCase())
          : line.includes(pat);
        return invert ? !hit : hit;
      });
    } else if (cmd === 'head') {
      const n = args.includes('-n') ? Number(args[args.indexOf('-n') + 1]) || 5 : 10;
      lines = lines.slice(0, n);
    } else if (cmd === 'tail') {
      const n = args.includes('-n') ? Number(args[args.indexOf('-n') + 1]) || 5 : 10;
      lines = lines.slice(-n);
    } else if (cmd === 'wc' && args.includes('-l')) {
      lines = [String(lines.length)];
    } else if (cmd === 'sort') {
      const rev = args.includes('-r') || args.includes('-nr') || args.includes('-rn');
      const num = args.includes('-n') || args.includes('-nr') || args.includes('-rn');
      lines = [...lines].sort((a, b) => {
        const cmp = num ? parseFloat(a) - parseFloat(b) : a.localeCompare(b);
        return rev ? -cmp : cmp;
      });
    } else if (cmd === 'uniq') {
      const countMode = args.includes('-c');
      const out: string[] = [];
      for (const l of lines) {
        if (out.length === 0 || out[out.length - 1] !== l) out.push(l);
      }
      if (countMode) {
        const counted: string[] = [];
        let cur = '';
        let cnt = 0;
        for (const l of lines) {
          if (l === cur) cnt++;
          else {
            if (cur) counted.push(`${cnt.toString().padStart(5)} ${cur}`);
            cur = l;
            cnt = 1;
          }
        }
        if (cur) counted.push(`${cnt.toString().padStart(5)} ${cur}`);
        lines = counted;
      } else {
        lines = out;
      }
    } else if (cmd === 'awk') {
      const body = args.join(' ');
      const colMatch = body.match(/\$(\d+)/);
      const col = colMatch ? Number(colMatch[1]) : 1;
      lines = lines.map((l) => l.trim().split(/\s+/)[col - 1] ?? '').filter(Boolean);
    } else if (cmd === 'cut') {
      const dArg = args.find((a) => a.startsWith('-d')) ?? '-d:';
      const fArg = args.find((a) => a.startsWith('-f')) ?? '-f1';
      const delim = dArg.slice(2) || ':';
      const field = Number(fArg.slice(2)) || 1;
      lines = lines.map((l) => l.split(delim)[field - 1] ?? '');
    } else {
      return `Command not found in sandbox: ${cmd} (type 'help')`;
    }
  }

  return lines.join('\n') || '(0 matching lines)';
}

const PRESET_COMMANDS = [
  { label: 'List Evidence', cmd: 'ls' },
  { label: 'Hunt Failed SSH IPs', cmd: 'grep "Failed password" /var/log/auth.log | awk \'{print $9}\' | sort | uniq -c' },
  { label: 'Find Web Shell RCE', cmd: 'grep -E "shell\\.php|upload\\.php" /var/log/nginx/access.log' },
  { label: 'Spot UID 0 Backdoor', cmd: 'grep ":0:0:" /etc/passwd.sample' },
  { label: 'Decode auditd curl', cmd: 'decode-proctitle 6375726C00687474703A2F2F3139382E35312E3130302E37372F702E7368' },
  { label: 'Decode auditd useradd', cmd: 'decode-proctitle 75736572616464002D6F002D750030007376635F68656C706572' },
  { label: 'Check C2 Sockets', cmd: 'ss -tunap' },
  { label: 'Check Persistence', cmd: 'cat /tmp/persistence_inventory.txt' },
  { label: 'Check PATH Hijack', cmd: 'type -a ls' },
];

export function LinuxIncidentTerminalLab() {
  const [command, setCommand] = useState('grep "Failed password" /var/log/auth.log');
  const [history, setHistory] = useState<HistoryEntry[]>([
    {
      cmd: 'ls',
      output: runPipeline('ls'),
    },
  ]);

  const execute = (cmdToRun: string) => {
    const clean = cmdToRun.trim();
    if (!clean) return;
    if (clean === 'clear') {
      setHistory([]);
      setCommand('');
      return;
    }
    const output = runPipeline(clean);
    setHistory((prev) => [...prev, { cmd: clean, output }]);
    setCommand('');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      <MissionBanner
        missions={[
          {
            id: 'lin-grep',
            title: 'Hunt Attacker Failed SSH Logins',
            hint: 'Run a grep command on /var/log/auth.log in the terminal.',
            passed: history.some((h) => h.cmd.includes('auth.log')),
          },
          {
            id: 'lin-path',
            title: 'Detect Shadowed Trojan Binary in $PATH',
            hint: 'Run "type -a ls" or inspect /tmp/persistence_inventory.txt.',
            passed: history.some((h) => h.cmd.includes('type -a') || h.cmd.includes('persistence')),
          },
        ]}
      />
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-emerald-300">
              <Terminal className="h-4 w-4" />
              LINUX LAB 01 • SYNTHETIC BREACH INVESTIGATION SANDBOX (CH 8–16)
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              Investigate compromised logs, UID 0 backdoors, C2 sockets &amp; auditd PROCTITLE
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setHistory([])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Clear Terminal
          </button>
        </div>

        {/* One-Click Investigation Presets */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {PRESET_COMMANDS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => execute(p.cmd)}
              className="rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-1.5 text-xs text-cyan-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Terminal Window */}
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-[#04070d]">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-2 font-mono text-[11px] text-slate-400">
            <span>analyst@stdhacker-lab:~$ (Offline Safe Sandbox)</span>
            <span>Type &quot;help&quot; for commands &amp; pipes</span>
          </div>

          <div className="h-80 space-y-3 overflow-y-auto p-4 font-mono text-xs">
            {history.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="text-cyan-300">
                  <span className="text-emerald-400">analyst@lab:~$</span> {item.cmd}
                </div>
                <pre className="whitespace-pre-wrap break-all text-slate-200">{item.output}</pre>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              execute(command);
            }}
            className="flex items-center gap-2 border-t border-slate-800 bg-slate-950 px-4 py-2.5"
          >
            <span className="font-mono text-xs text-emerald-400">$</span>
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder='Try: grep "Failed password" /var/log/auth.log | wc -l'
              className="flex-1 bg-transparent font-mono text-xs text-white outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              <Play className="h-3 w-3" /> Run
            </button>
          </form>
        </div>
      </div>

      {/* FHS & /proc/<PID> Map */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <FolderTree className="h-4 w-4 text-cyan-400" />
          Linux FHS &amp; /proc/&lt;PID&gt; Forensics Quick Map
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FHS_PROC_NODES.map((node) => (
            <div
              key={node.path}
              className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 text-xs"
            >
              <div className="font-mono font-bold text-emerald-300">{node.path}</div>
              <p className="mt-1 text-slate-300">{node.role}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
