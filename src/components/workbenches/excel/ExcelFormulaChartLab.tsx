import { Eraser, Flame, Keyboard, Table } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EXCEL_SHORTCUTS } from '../../../data/excelData';
import { MissionBanner } from '../MissionBanner';

interface RowItem {
  id: number;
  host: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  fails: number;
  bytesKb: number;
}

const DIRTY_ROWS: RowItem[] = [
  { id: 1, host: '  web-prod-01  ', severity: 'CRITICAL', fails: 142, bytesKb: 840 },
  { id: 2, host: 'db-core-02', severity: 'HIGH', fails: 64, bytesKb: 320 },
  { id: 3, host: '  web-prod-01  ', severity: 'CRITICAL', fails: 142, bytesKb: 840 },
  { id: 4, host: 'auth-gw-01', severity: 'CRITICAL', fails: 210, bytesKb: 1200 },
  { id: 5, host: 'dev-sandbox  ', severity: 'LOW', fails: 3, bytesKb: 18 },
  { id: 6, host: 'mail-relay', severity: 'MEDIUM', fails: 27, bytesKb: 145 },
];

export function ExcelFormulaChartLab() {
  const [rows, setRows] = useState<RowItem[]>(DIRTY_ROWS);
  const [heatMapOn, setHeatMapOn] = useState(true);
  const [multiplier, setMultiplier] = useState(2);
  const [lockRef, setLockRef] = useState(true);
  const [formulaStr, setFormulaStr] = useState('=SUMIF(Severity, "CRITICAL", Fails)');
  const [shortcutFilter, setShortcutFilter] = useState('');

  const handleTrim = () => {
    setRows((prev) => prev.map((r) => ({ ...r, host: r.host.trim() })));
  };

  const handleDedup = () => {
    const seen = new Set<string>();
    setRows((prev) =>
      prev.filter((r) => {
        const key = `${r.host.trim()}|${r.severity}|${r.fails}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
    );
  };

  const handleReset = () => setRows(DIRTY_ROWS);

  const stats = useMemo(() => {
    const totalFails = rows.reduce((acc, r) => acc + r.fails, 0);
    const avgFails = rows.length ? Math.round(totalFails / rows.length) : 0;
    const criticalCount = rows.filter((r) => r.severity === 'CRITICAL').length;
    const criticalFails = rows
      .filter((r) => r.severity === 'CRITICAL')
      .reduce((acc, r) => acc + r.fails, 0);

    const bySeverity: Record<string, { count: number; fails: number }> = {};
    for (const r of rows) {
      if (!bySeverity[r.severity]) bySeverity[r.severity] = { count: 0, fails: 0 };
      bySeverity[r.severity].count += 1;
      bySeverity[r.severity].fails += r.fails;
    }

    let formulaResult = 'Try: =SUM(Fails), =AVERAGE(Fails), =COUNTIF("CRITICAL"), =SUMIF(Severity, "CRITICAL", Fails)';
    const f = formulaStr.trim().toUpperCase();
    if (f.startsWith('=SUM(')) formulaResult = String(totalFails);
    else if (f.startsWith('=AVERAGE(')) formulaResult = String(avgFails);
    else if (f.includes('COUNTIF') && f.includes('CRITICAL')) formulaResult = String(criticalCount);
    else if (f.includes('SUMIF') && f.includes('CRITICAL')) formulaResult = String(criticalFails);

    return { totalFails, avgFails, criticalCount, criticalFails, bySeverity, formulaResult };
  }, [rows, formulaStr]);

  const maxFails = Math.max(1, ...rows.map((r) => r.fails));

  const filteredShortcuts = useMemo(() => {
    const q = shortcutFilter.trim().toLowerCase();
    if (!q) return EXCEL_SHORTCUTS;
    return EXCEL_SHORTCUTS.filter(
      (s) => s.keys.toLowerCase().includes(q) || s.action.toLowerCase().includes(q)
    );
  }, [shortcutFilter]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      <MissionBanner
        missions={[
          {
            id: 'ex-clean',
            title: 'Clean Duplicate Row with Deduplicate',
            hint: 'Click "Remove Duplicates" so dataset drops from 6 messy rows to 5 clean rows.',
            passed: rows.length <= 5,
          },
          {
            id: 'ex-xl',
            title: 'Evaluate =SUM(Fails) Formula Live',
            hint: 'Type "=SUM(Fails)" into the Live Formula Evaluator.',
            passed: formulaStr.trim().toUpperCase().startsWith('=SUM('),
          },
        ]}
      />
      {/* Interactive Grid + Data Cleaning + Heat Map */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-rose-300">
              <Table className="h-4 w-4" />
              EXCEL LAB • DATA CLEANING, $A$1 LOCK, HEAT MAPS &amp; PIVOT SUMMARY
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              Clean messy log exports, test Heat Maps &amp; evaluate Excel Formulas live
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleTrim}
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200"
            >
              <Eraser className="h-3.5 w-3.5" /> TRIM Spaces
            </button>
            <button
              type="button"
              onClick={handleDedup}
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200"
            >
              Remove Duplicates
            </button>
            <button
              type="button"
              onClick={() => setHeatMapOn((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                heatMapOn
                  ? 'border-rose-500/50 bg-rose-500/20 text-rose-200'
                  : 'border-slate-700 bg-slate-800 text-slate-300'
              }`}
            >
              <Flame className="h-3.5 w-3.5" /> Heat Map {heatMapOn ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300"
            >
              Reset Dirty Data
            </button>
          </div>
        </div>

        {/* Formula Bar */}
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 font-mono text-xs">
          <span className="rounded bg-slate-800 px-2 py-0.5 text-amber-300">fx</span>
          <input
            type="text"
            value={formulaStr}
            onChange={(e) => setFormulaStr(e.target.value)}
            className="min-w-60 flex-1 bg-transparent text-cyan-300 outline-none"
          />
          <span className="rounded bg-emerald-500/15 px-2.5 py-0.5 font-bold text-emerald-300">
            Result: {stats.formulaResult}
          </span>
        </div>

        {/* $A$1 Reference Lock Toggle */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-slate-300">
              Cell <code className="text-amber-300">F1 Risk Weight</code> =
            </span>
            <input
              type="number"
              value={multiplier}
              onChange={(e) => setMultiplier(Number(e.target.value) || 1)}
              className="w-14 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-white"
            />
          </div>
          <label className="flex items-center gap-2 text-slate-200">
            <input
              type="checkbox"
              checked={lockRef}
              onChange={(e) => setLockRef(e.target.checked)}
              className="accent-cyan-400"
            />
            Use Absolute Lock <code className="text-cyan-300">{lockRef ? '=C2*$F$1' : '=C2*F1 (shifts!)'}</code>
          </label>
        </div>

        {/* Editable Grid */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950 text-slate-400">
                <th className="p-2.5">Row</th>
                <th className="p-2.5">A: Host (watch spaces!)</th>
                <th className="p-2.5">B: Severity</th>
                <th className="p-2.5">C: Failed Logins</th>
                <th className="p-2.5">D: Risk Score ({lockRef ? '=C*$F$1' : '=C*F?'})</th>
                <th className="p-2.5">E: IF(&gt;=50, ALERT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {rows.map((r, idx) => {
                const ratio = r.fails / maxFails;
                const heatBg = !heatMapOn
                  ? ''
                  : ratio > 0.65
                  ? 'bg-rose-500/25 text-rose-200'
                  : ratio > 0.25
                  ? 'bg-amber-500/20 text-amber-200'
                  : 'bg-emerald-500/15 text-emerald-200';
                const riskScore = lockRef ? r.fails * multiplier : idx === 0 ? r.fails * multiplier : 0;

                return (
                  <tr key={r.id + '-' + idx} className="hover:bg-slate-800/30">
                    <td className="p-2.5 text-slate-500">{idx + 2}</td>
                    <td className="p-2.5 text-cyan-200">
                      <span className="rounded bg-slate-950 px-1.5 py-0.5 whitespace-pre">
                        &quot;{r.host}&quot;
                      </span>
                    </td>
                    <td className="p-2.5 text-slate-200">{r.severity}</td>
                    <td className={`p-2.5 font-bold ${heatBg}`}>{r.fails}</td>
                    <td className="p-2.5 text-amber-300">
                      {riskScore} {!lockRef && idx > 0 && <span className="text-[10px] text-rose-400">(F{idx + 1}=0!)</span>}
                    </td>
                    <td className="p-2.5">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          r.fails >= 50
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {r.fails >= 50 ? 'ALERT' : 'NORMAL'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live PivotTable Summary + Keyboard Shortcuts */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-5">
          <div className="text-sm font-bold text-white">Live PivotTable (Group By Severity)</div>
          <p className="mt-1 text-xs text-slate-400">
            Updates dynamically as you clean spaces or remove duplicate rows above!
          </p>
          <div className="mt-3 space-y-2 font-mono text-xs">
            {Object.entries(stats.bySeverity).map(([sev, agg]) => (
              <div
                key={sev}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5"
              >
                <span className="font-bold text-cyan-300">{sev}</span>
                <span className="text-slate-300">{agg.count} rows</span>
                <span className="text-emerald-300">{agg.fails} total fails</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Keyboard className="h-4 w-4 text-cyan-400" />
              Excel Essential Shortcuts Cheat-Sheet (Ch 13)
            </div>
            <input
              type="text"
              value={shortcutFilter}
              onChange={(e) => setShortcutFilter(e.target.value)}
              placeholder="Filter shortcut..."
              className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-white"
            />
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {filteredShortcuts.map((s) => (
              <div
                key={s.keys}
                className="rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-2 text-xs"
              >
                <div className="font-mono font-bold text-amber-300">{s.keys}</div>
                <div className="mt-0.5 text-slate-300">{s.action}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
