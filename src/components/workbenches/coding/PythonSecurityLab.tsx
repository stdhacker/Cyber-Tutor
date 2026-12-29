import { AlertTriangle, Code2, Copy, Hash, Play, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { copyTextToClipboard } from '../../../utils/platform';
import { PYTHON_CYBER_BLUEPRINTS } from '../../../data/pythonData';
import { MissionBanner } from '../MissionBanner';

const SAMPLE_BRUTE_LOG = `2026-03-01T02:14:01Z Failed password for root from 203.0.113.55
2026-03-01T02:14:04Z Failed password for admin from 203.0.113.55
2026-03-01T02:14:10Z Failed password for devops from 203.0.113.55
2026-03-01T02:14:15Z Failed password for ubuntu from 203.0.113.55
2026-03-01T02:14:19Z Failed password for test from 203.0.113.55
2026-03-01T02:15:11Z Failed password for deploy from 198.51.100.77
2026-03-01T02:15:50Z Accepted publickey for deploy from 10.10.20.4`;

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function PythonSecurityLab() {
  const [hashInput, setHashInput] = useState('StdHacker-Nitesh-@n1tesh_0x');
  const [hmacKey, setHmacKey] = useState('super-secret-signing-key');
  const [sha256Hex, setSha256Hex] = useState('');
  const [hmacHex, setHmacHex] = useState('');

  // A3.3 Brute-Force Sliding Window Simulator
  const [logText, setLogText] = useState(SAMPLE_BRUTE_LOG);
  const [windowSec, setWindowSec] = useState(60);
  const [threshold, setThreshold] = useState(5);

  const [selectedBlueprint, setSelectedBlueprint] = useState(PYTHON_CYBER_BLUEPRINTS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const enc = new TextEncoder();
      const data = enc.encode(hashInput);
      const digest = await crypto.subtle.digest('SHA-256', data);
      const key = await crypto.subtle.importKey(
        'raw',
        enc.encode(hmacKey || 'key'),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      );
      const sig = await crypto.subtle.sign('HMAC', key, data);
      if (!cancelled) {
        setSha256Hex(toHex(digest));
        setHmacHex(toHex(sig));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hashInput, hmacKey]);

  const base64Val = useMemo(() => {
    try {
      return btoa(unescape(encodeURIComponent(hashInput)));
    } catch {
      return 'Invalid UTF-8';
    }
  }, [hashInput]);

  const hexEncoded = useMemo(() => {
    return Array.from(new TextEncoder().encode(hashInput))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join(' ');
  }, [hashInput]);

  const bruteAlerts = useMemo(() => {
    const hits = new Map<string, number[]>();
    const alerts: { ip: string; count: number; spanSec: number }[] = [];
    const alertedIps = new Set<string>();

    for (const line of logText.split('\n')) {
      const m = line.match(/^(\S+)\s+.*Failed password.*from\s+(\d+\.\d+\.\d+\.\d+)/);
      if (!m) continue;
      const ts = Date.parse(m[1]) / 1000;
      if (Number.isNaN(ts)) continue;
      const ip = m[2];
      const q = hits.get(ip) ?? [];
      q.push(ts);
      while (q.length > 0 && ts - q[0] > windowSec) {
        q.shift();
      }
      hits.set(ip, q);
      if (q.length >= threshold && !alertedIps.has(ip)) {
        alertedIps.add(ip);
        alerts.push({
          ip,
          count: q.length,
          spanSec: Math.round(q[q.length - 1] - q[0]),
        });
      }
    }
    return { totalIps: Array.from(hits.entries()), alerts };
  }, [logText, windowSec, threshold]);

  const [tab, setTab] = useState<'crypto' | 'bruteforce' | 'blueprints'>('crypto');
  const bp = PYTHON_CYBER_BLUEPRINTS.find((b) => b.id === selectedBlueprint)!;

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner
        missions={[
          {
            id: 'py-hash',
            title: 'Verify SHA-256 Avalanche Sensitivity',
            hint: 'Edit the input message text and watch the entire 64-hex SHA-256 digest transform.',
            passed: hashInput !== 'StdHacker-Nitesh-@n1tesh_0x' && sha256Hex.length === 64,
          },
          {
            id: 'py-window',
            title: 'Detect Brute-Force Sliding Window Alert',
            hint: 'Open Brute-Force Sliding Window tab and tune fail threshold to trigger alert.',
            passed: tab === 'bruteforce' && bruteAlerts.alerts.length > 0,
          },
        ]}
      />
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        {(
          [
            ['crypto', 'SHA-256 / HMAC / Base64'],
            ['bruteforce', 'Brute-Force Sliding Window'],
            ['blueprints', 'Cyber Automation Blueprints (A1–A16)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === id
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Crypto, Hashing & Encoding Lab */}
      {tab === 'crypto' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="inline-flex items-center gap-2 font-mono text-xs text-amber-300">
          <Hash className="h-4 w-4" />
          PYTHON LAB 01 • HASHLIB (SHA-256), HMAC-SHA256, BASE64 &amp; HEX TOOLKIT
        </div>
        <h2 className="mt-1 text-xl font-bold text-white">
          Test File Integrity Hashing &amp; Tamper-Proof HMAC Signatures Live
        </h2>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="text-xs">
            <span className="text-slate-400">Payload / File Content / Token String</span>
            <input
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-amber-500"
            />
          </label>
          <label className="text-xs">
            <span className="text-slate-400">HMAC Secret Key</span>
            <input
              type="text"
              value={hmacKey}
              onChange={(e) => setHmacKey(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-cyan-300 outline-none focus:border-cyan-500"
            />
          </label>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {[
            ['SHA-256 Digest (hashlib.sha256)', sha256Hex, 'text-emerald-300'],
            ['HMAC-SHA256 Tag (hmac.new)', hmacHex, 'text-cyan-300'],
            ['Base64 Encoded (base64.b64encode)', base64Val, 'text-amber-300'],
            ['UTF-8 Hex Bytes (.hex())', hexEncoded, 'text-violet-300'],
          ].map(([label, val, color]) => (
            <div key={label} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 font-mono text-xs">
              <div className="text-[11px] text-slate-400">{label}</div>
              <div className={`mt-1 break-all ${color}`}>{val}</div>
            </div>
          ))}
        </div>
        </div>
      )}

      {/* Ch A3.3 Brute-Force Sliding Window Simulator */}
      {tab === 'bruteforce' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-300">
              <Play className="h-4 w-4" />
              PYTHON LAB 02 • CH A3.3 BRUTE-FORCE SLIDING WINDOW DETECTOR
            </div>
            <h3 className="mt-1 text-lg font-bold text-white">
              Edit timestamps or fail threshold to test <code className="text-amber-300">collections.deque</code> windowing
            </h3>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <label className="flex items-center gap-1.5 text-slate-300">
              Window (sec):
              <input
                type="number"
                value={windowSec}
                onChange={(e) => setWindowSec(Math.max(5, Number(e.target.value) || 60))}
                className="w-16 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-cyan-300"
              />
            </label>
            <label className="flex items-center gap-1.5 text-slate-300">
              Min Fails:
              <input
                type="number"
                value={threshold}
                onChange={(e) => setThreshold(Math.max(1, Number(e.target.value) || 3))}
                className="w-14 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-amber-300"
              />
            </label>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <textarea
            value={logText}
            onChange={(e) => setLogText(e.target.value)}
            rows={7}
            className="rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200 outline-none focus:border-cyan-500 lg:col-span-7"
          />

          <div className="space-y-2.5 lg:col-span-5">
            {bruteAlerts.alerts.length > 0 ? (
              bruteAlerts.alerts.map((al) => (
                <div
                  key={al.ip}
                  className="flex items-start gap-2.5 rounded-xl border border-rose-500/50 bg-rose-500/15 p-3 text-xs text-rose-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <div>
                    <div className="font-mono font-bold">
                      ALERT: {al.ip} ({al.count} fails in {al.spanSec}s)
                    </div>
                    <div className="text-[11px] text-rose-300/80">
                      Threshold &gt;= {threshold} within {windowSec}s exceeded.
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                No IP exceeded {threshold} fails inside {windowSec}s window.
              </div>
            )}

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 font-mono text-xs">
              <div className="mb-1.5 text-slate-400">Active Deque State Per Source IP:</div>
              {bruteAlerts.totalIps.map(([ip, tsList]) => (
                <div key={ip} className="flex justify-between text-slate-300">
                  <span>{ip}</span>
                  <span className="text-cyan-300">{tsList.length} event(s) in window</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>
      )}

      {/* Book Automation Blueprints */}
      {tab === 'blueprints' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Code2 className="h-4 w-4 text-amber-400" />
            Ready-to-Run Cybersecurity Automation Blueprints (Auto A1–A16)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PYTHON_CYBER_BLUEPRINTS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBlueprint(b.id)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                  selectedBlueprint === b.id
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                {b.title.split('—')[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-[#05080f]">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-4 py-2 text-xs">
            <div>
              <span className="font-mono text-amber-300">{bp.chapter}</span> —{' '}
              <span className="text-slate-300">{bp.purpose}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                void copyTextToClipboard(bp.code);
                setCopiedId(bp.id);
                setTimeout(() => setCopiedId(null), 1300);
              }}
              className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-slate-700"
            >
              <Copy className="h-3 w-3" />
              {copiedId === bp.id ? 'Copied!' : 'Copy Python'}
            </button>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-emerald-300">
            {bp.code}
          </pre>
        </div>
        </div>
      )}
    </div>
  );
}
