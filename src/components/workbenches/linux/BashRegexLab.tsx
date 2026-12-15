import { Clock, Code2, Regex } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SYNTHETIC_INCIDENT_FILES } from '../../../data/linuxBashData';
import { MissionBanner } from '../MissionBanner';

const CRON_PRESETS = [
  { expr: '*/5 * * * *', desc: 'Every 5 minutes (health check / log scrape)' },
  { expr: '0 2 * * 0', desc: 'At 02:00 AM every Sunday (weekly backup)' },
  { expr: '30 9 * * 1-5', desc: 'At 09:30 AM Monday through Friday' },
  { expr: '* * * * *', desc: 'Every single minute (common attacker C2 cron persistence!)' },
];

export function BashRegexLab() {
  const [pattern, setPattern] = useState('(203\\.0\\.113\\.55|198\\.51\\.100\\.77)');
  const [targetLog, setTargetLog] = useState<'/var/log/auth.log' | '/var/log/nginx/access.log'>(
    '/var/log/auth.log'
  );
  const [cronExpr, setCronExpr] = useState('*/5 * * * *');
  const [bashVar, setBashVar] = useState('');

  const regexMatches = useMemo(() => {
    const content = SYNTHETIC_INCIDENT_FILES[targetLog] ?? '';
    const lines = content.split('\n');
    try {
      const re = new RegExp(pattern, 'i');
      return {
        error: null,
        lines: lines.filter((l) => re.test(l)),
      };
    } catch (err) {
      return { error: String(err), lines: [] };
    }
  }, [pattern, targetLog]);

  const cronParts = cronExpr.trim().split(/\s+/);
  const cronLabels = ['Minute (0-59)', 'Hour (0-23)', 'Day of Month (1-31)', 'Month (1-12)', 'Day of Week (0-7)'];

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      <MissionBanner
        missions={[
          {
            id: 'bash-web',
            title: 'Match Webshell / Path Traversal Attacks',
            hint: 'Select /var/log/nginx/access.log and use the Web Path Traversal regex preset.',
            passed: targetLog.includes('nginx') && regexMatches.lines.length > 0,
          },
          {
            id: 'bash-cron',
            title: 'Spot Suspicious Every-Minute Cron Persistence',
            hint: 'Click the "* * * * *" cron preset below.',
            passed: cronExpr.trim() === '* * * * *',
          },
        ]}
      />
      {/* Live grep -E Regex Workbench */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-emerald-300">
              <Regex className="h-4 w-4" />
              BASH LAB 01 • LIVE GREP -E REGEX MATCHER ON INCIDENT LOGS
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              Build &amp; test regular expressions against real auth.log &amp; nginx access logs
            </h2>
          </div>

          <div className="flex gap-2">
            {(['/var/log/auth.log', '/var/log/nginx/access.log'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTargetLog(f)}
                className={`rounded-lg border px-3 py-1 font-mono text-xs ${
                  targetLog === f
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-800 bg-slate-950 text-slate-400'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            ['Attacker IPs', '(203\\.0\\.113\\.55|198\\.51\\.100\\.77)'],
            ['Accepted SSH', 'Accepted (publickey|password)'],
            ['Web Path Traversal', '\\.\\./etc/passwd|shell\\.php'],
            ['Root / sudo Exec', 'sudo\\[\\d+\\]:.*COMMAND='],
          ].map(([label, pat]) => (
            <button
              key={label}
              type="button"
              onClick={() => setPattern(pat)}
              className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-300 hover:border-emerald-500/50"
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs">
          <span className="text-emerald-400">grep -E</span>
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            className="flex-1 bg-transparent text-cyan-300 outline-none"
          />
          <span className="text-slate-400">{regexMatches.lines.length} hits</span>
        </div>

        {regexMatches.error ? (
          <div className="mt-2 rounded-lg border border-rose-500/40 bg-rose-950/30 p-2 font-mono text-xs text-rose-300">
            {regexMatches.error}
          </div>
        ) : (
          <pre className="mt-3 max-h-56 overflow-y-auto rounded-xl border border-slate-800 bg-[#05080f] p-3.5 font-mono text-xs text-slate-200">
            {regexMatches.lines.join('\n') || '(No matching lines)'}
          </pre>
        )}
      </div>

      {/* Parameter Expansion + Cron Schedule Decoder */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Code2 className="h-4 w-4 text-cyan-400" />
            Bash Parameter Expansion &amp; Safe Defaults
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Test what happens when <code className="text-cyan-300">$TARGET</code> is empty vs set.
          </p>
          <input
            type="text"
            value={bashVar}
            onChange={(e) => setBashVar(e.target.value)}
            placeholder='Leave empty or type e.g. "10.10.20.5"'
            className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
          />
          <div className="mt-3 space-y-2 font-mono text-xs">
            <div className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
              <span className="text-slate-400">${'{TARGET:-127.0.0.1}'} =&gt; </span>
              <span className="text-emerald-300">{bashVar || '127.0.0.1'}</span>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
              <span className="text-slate-400">${'{TARGET:?Missing target!}'} =&gt; </span>
              <span className={bashVar ? 'text-cyan-300' : 'text-rose-400'}>
                {bashVar ? bashVar : 'ABORT SCRIPT (exit 1): Missing target!'}
              </span>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
              <span className="text-slate-400">[[ -z &quot;$TARGET&quot; ]] =&gt; </span>
              <span className="text-amber-300">{bashVar === '' ? 'TRUE (exit 0)' : 'FALSE (exit 1)'}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Clock className="h-4 w-4 text-amber-400" />
            5-Field Cron Expression Decoder
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {CRON_PRESETS.map((c) => (
              <button
                key={c.expr}
                type="button"
                onClick={() => setCronExpr(c.expr)}
                className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 font-mono text-xs text-cyan-300 hover:border-cyan-500"
              >
                {c.expr}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={cronExpr}
            onChange={(e) => setCronExpr(e.target.value)}
            className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-sm font-bold text-white"
          />
          <div className="mt-3 grid grid-cols-5 gap-1.5 text-center font-mono text-[11px]">
            {cronLabels.map((lbl, i) => (
              <div key={lbl} className="rounded-lg border border-slate-800 bg-slate-950 p-2">
                <div className="text-sm font-bold text-amber-300">{cronParts[i] ?? '?'}</div>
                <div className="mt-0.5 text-[10px] text-slate-400">{lbl.split(' ')[0]}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
