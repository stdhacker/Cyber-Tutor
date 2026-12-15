import { ArrowDown, ArrowUp, Filter, Play, Shield, Terminal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MissionBanner } from '../MissionBanner';
import { NETWORKING_PORTS_REF, WIRESHARK_FILTERS_REF } from '../../../data/networkingData';

interface AclRule {
  id: number;
  action: 'PERMIT' | 'DENY';
  proto: 'ANY' | 'TCP' | 'UDP' | 'ICMP';
  srcIp: string; // 'ANY' or exact IP or /24 prefix like '10.10.1.'
  dstPort: string; // 'ANY' or port number
  comment: string;
}

const INITIAL_RULES: AclRule[] = [
  { id: 1, action: 'PERMIT', proto: 'TCP', srcIp: '10.10.1.', dstPort: '22', comment: 'Admin subnet SSH to servers' },
  { id: 2, action: 'DENY', proto: 'TCP', srcIp: 'ANY', dstPort: '22', comment: 'Block all other SSH' },
  { id: 3, action: 'PERMIT', proto: 'TCP', srcIp: 'ANY', dstPort: '443', comment: 'Allow HTTPS web traffic' },
  { id: 4, action: 'PERMIT', proto: 'UDP', srcIp: 'ANY', dstPort: '53', comment: 'Allow DNS queries' },
];

const SYSLOG_FACILITIES = [
  'kern (0)', 'user (1)', 'mail (2)', 'daemon (3)', 'auth (4)', 'syslog (5)', 'lpr (6)', 'news (7)',
  'uucp (8)', 'cron (9)', 'authpriv (10)', 'ftp (11)', 'ntp (12)', 'audit (13)', 'alert (14)', 'clock (15)',
  'local0 (16)', 'local1 (17)', 'local2 (18)', 'local3 (19)', 'local4 (20)', 'local5 (21)', 'local6 (22)', 'local7 (23)',
];

const SYSLOG_SEVERITIES = [
  '0: Emergency', '1: Alert', '2: Critical', '3: Error', '4: Warning', '5: Notice', '6: Informational', '7: Debug',
];

export function FirewallAclDnsLab() {
  const [rules, setRules] = useState<AclRule[]>(INITIAL_RULES);
  const [pktProto, setPktProto] = useState<'TCP' | 'UDP' | 'ICMP'>('TCP');
  const [pktSrcIp, setPktSrcIp] = useState('203.0.113.55');
  const [pktDstPort, setPktDstPort] = useState('22');
  const [statefulReturn, setStatefulReturn] = useState(true);
  const [isEstablished, setIsEstablished] = useState(false);

  // Syslog PRI
  const [syslogPri, setSyslogPri] = useState(38);

  // Search Ports & Wireshark filters
  const [searchFilter, setSearchFilter] = useState('');

  const evalTrace = useMemo(() => {
    if (statefulReturn && isEstablished) {
      return {
        decision: 'PERMIT (Stateful Conntrack Table)',
        matchedRuleId: -1,
        note: 'Packet belongs to an ESTABLISHED session in conntrack — bypasses stateless inbound ACL.',
      };
    }

    for (const r of rules) {
      const protoOk = r.proto === 'ANY' || r.proto === pktProto;
      const srcOk = r.srcIp === 'ANY' || pktSrcIp.startsWith(r.srcIp) || pktSrcIp === r.srcIp;
      const portOk = r.dstPort === 'ANY' || r.dstPort === pktDstPort;
      if (protoOk && srcOk && portOk) {
        return {
          decision: r.action,
          matchedRuleId: r.id,
          note: `Matched Rule #${r.id} (${r.comment}) — Top-down evaluation stopped here!`,
        };
      }
    }

    return {
      decision: 'DENY (Implicit Deny Any Any)',
      matchedRuleId: 0,
      note: 'No explicit rule matched -> dropped by invisible Implicit Deny at bottom of ACL.',
    };
  }, [rules, pktProto, pktSrcIp, pktDstPort, statefulReturn, isEstablished]);

  const moveRule = (idx: number, dir: -1 | 1) => {
    const next = idx + dir;
    if (next < 0 || next >= rules.length) return;
    const copy = [...rules];
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    setRules(copy);
  };

  const toggleRuleAction = (idx: number) => {
    setRules((prev) =>
      prev.map((r, i) =>
        i === idx ? { ...r, action: r.action === 'PERMIT' ? 'DENY' : 'PERMIT' } : r
      )
    );
  };

  const facilityIdx = Math.floor(syslogPri / 8);
  const severityIdx = syslogPri % 8;

  const filteredPorts = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return NETWORKING_PORTS_REF;
    return NETWORKING_PORTS_REF.filter(
      (p) =>
        p.port.toLowerCase().includes(q) ||
        p.service.toLowerCase().includes(q) ||
        p.wireshark.toLowerCase().includes(q) ||
        p.attackSurface.toLowerCase().includes(q)
    );
  }, [searchFilter]);

  const [tab, setTab] = useState<'acl' | 'syslog' | 'wireshark' | 'ports'>('acl');

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner
        missions={[
          {
            id: 'fw-ssh',
            title: 'Block Attacker 203.0.113.55 on Port 22',
            hint: 'Make sure evaluation returns DENY for Src 203.0.113.55 -> Port 22 (move or toggle Deny rule above Permit).',
            passed: pktDstPort === '22' && evalTrace.decision.startsWith('DENY'),
          },
          {
            id: 'fw-conntrack',
            title: 'Verify Stateful Return Bypass',
            hint: 'Enable "Stateful Conntrack" + "ESTABLISHED Return Packet".',
            passed: statefulReturn && isEstablished,
          },
        ]}
      />
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        {(
          [
            ['acl', 'Firewall ACL & Conntrack'],
            ['syslog', 'Syslog PRI Decoder'],
            ['wireshark', 'Wireshark Filters'],
            ['ports', 'Master Ports & Attack Matrix'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === id
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ACL & Stateful Firewall Rule Tracer */}
      {tab === 'acl' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-300">
              <Shield className="h-4 w-4" />
              NET LAB 04 • FIRST-MATCH ACL &amp; STATEFUL FIREWALL TRACER
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              Reorder rules to observe Rule Shadowing &amp; Implicit Deny live
            </h2>
          </div>

          <div
            className={`rounded-xl border px-3.5 py-2 font-mono text-xs font-bold ${
              evalTrace.decision.startsWith('PERMIT')
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
            }`}
          >
            {evalTrace.decision}
          </div>
        </div>

        {/* Test Packet Controls */}
        <div className="mt-4 grid gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-xs">
            <span className="text-slate-400">Protocol</span>
            <select
              value={pktProto}
              onChange={(e) => setPktProto(e.target.value as 'TCP' | 'UDP' | 'ICMP')}
              className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 font-mono text-white"
            >
              <option value="TCP">TCP</option>
              <option value="UDP">UDP</option>
              <option value="ICMP">ICMP</option>
            </select>
          </label>
          <label className="text-xs">
            <span className="text-slate-400">Source IP</span>
            <input
              type="text"
              value={pktSrcIp}
              onChange={(e) => setPktSrcIp(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 font-mono text-white"
            />
          </label>
          <label className="text-xs">
            <span className="text-slate-400">Dst Port</span>
            <input
              type="text"
              value={pktDstPort}
              onChange={(e) => setPktDstPort(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 font-mono text-white"
            />
          </label>
          <label className="flex items-center gap-2 pt-4 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={statefulReturn}
              onChange={(e) => setStatefulReturn(e.target.checked)}
              className="accent-cyan-400"
            />
            Stateful Mode
          </label>
          <label className="flex items-center gap-2 pt-4 text-xs text-slate-300">
            <input
              type="checkbox"
              disabled={!statefulReturn}
              checked={isEstablished}
              onChange={(e) => setIsEstablished(e.target.checked)}
              className="accent-emerald-400"
            />
            Established Return
          </label>
        </div>

        {/* Ordered Rule List */}
        <div className="mt-4 space-y-2">
          {rules.map((r, idx) => {
            const matched = evalTrace.matchedRuleId === r.id;
            return (
              <div
                key={r.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs transition ${
                  matched
                    ? r.action === 'PERMIT'
                      ? 'border-emerald-400 bg-emerald-500/15'
                      : 'border-rose-400 bg-rose-500/15'
                    : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                <div className="flex flex-wrap items-center gap-3 font-mono">
                  <span className="text-slate-500">#{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => toggleRuleAction(idx)}
                    className={`rounded px-2 py-0.5 font-bold ${
                      r.action === 'PERMIT'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {r.action}
                  </button>
                  <span className="text-cyan-300">{r.proto}</span>
                  <span className="text-slate-200">src={r.srcIp}</span>
                  <span className="text-amber-300">dport={r.dstPort}</span>
                  <span className="font-sans text-slate-400">{r.comment}</span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveRule(idx, -1)}
                    className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white"
                    title="Move rule up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveRule(idx, 1)}
                    className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white"
                    title="Move rule down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          <div
            className={`rounded-xl border px-4 py-2 font-mono text-xs ${
              evalTrace.matchedRuleId === 0
                ? 'border-rose-400 bg-rose-500/15 text-rose-200'
                : 'border-dashed border-slate-800 bg-slate-950/40 text-slate-500'
            }`}
          >
            [IMPLICIT] DENY ANY ANY (Always evaluated last!)
          </div>
        </div>

        <p className="mt-3 flex items-center gap-2 text-xs text-cyan-200">
          <Play className="h-3.5 w-3.5 text-cyan-400" />
          {evalTrace.note}
        </p>
        </div>
      )}

      {/* Syslog PRI Decoder */}
      {tab === 'syslog' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="text-sm font-bold text-white">Syslog PRI Decoder (Vol 2 Ch 24)</div>
          <p className="mt-1 text-xs text-slate-400">
            Formula: PRI = (Facility * 8) + Severity
          </p>
          <div className="mt-3 flex items-center gap-3">
            <input
              type="number"
              min={0}
              max={191}
              value={syslogPri}
              onChange={(e) => setSyslogPri(Math.min(191, Math.max(0, Number(e.target.value) || 0)))}
              className="w-24 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-sm font-bold text-cyan-300"
            />
            <div className="font-mono text-xs text-slate-300">
              <div>Facility = {SYSLOG_FACILITIES[facilityIdx] ?? facilityIdx}</div>
              <div className="text-amber-300">Severity = {SYSLOG_SEVERITIES[severityIdx]}</div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[34, 38, 86, 134, 164].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setSyslogPri(p)}
                className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 font-mono text-xs text-slate-300 hover:border-cyan-500"
              >
                &lt;{p}&gt;
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'wireshark' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Filter className="h-4 w-4 text-emerald-400" />
            Wireshark Essential Display Filters
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {WIRESHARK_FILTERS_REF.map((wf) => (
              <div
                key={wf.filter}
                className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 text-xs"
              >
                <div className="font-mono font-semibold text-emerald-300">{wf.filter}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{wf.meaning}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Ports & Attack Surface Explorer */}
      {tab === 'ports' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Terminal className="h-4 w-4 text-cyan-400" />
            Master Ports, Wireshark Filters &amp; Attack Surface Lookup
          </div>
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Filter by port (445), protocol (DNS), or attack (spoof)..."
            className="w-full max-w-xs rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none focus:border-cyan-500"
          />
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 font-mono text-[11px] text-slate-400">
              <tr>
                <th className="py-2 pr-3">Port</th>
                <th className="py-2 pr-3">Proto</th>
                <th className="py-2 pr-3">Service</th>
                <th className="py-2 pr-3">Wireshark Filter</th>
                <th className="py-2">Security / Attack Surface</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredPorts.map((p) => (
                <tr key={p.port} className="hover:bg-slate-800/30">
                  <td className="py-2 pr-3 font-mono font-bold text-cyan-300">{p.port}</td>
                  <td className="py-2 pr-3 font-mono text-slate-400">{p.proto}</td>
                  <td className="py-2 pr-3 font-medium text-white">{p.service}</td>
                  <td className="py-2 pr-3 font-mono text-emerald-300">{p.wireshark}</td>
                  <td className="py-2 text-slate-300">{p.attackSurface}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </div>
      )}
    </div>
  );
}
