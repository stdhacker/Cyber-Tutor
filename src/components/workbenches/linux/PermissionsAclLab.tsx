import { CheckCircle2, KeyRound, Lock, ShieldAlert, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MissionBanner } from '../MissionBanner';

interface PermTriad {
  r: boolean;
  w: boolean;
  x: boolean;
}

function triadToNum(t: PermTriad): number {
  return (t.r ? 4 : 0) + (t.w ? 2 : 0) + (t.x ? 1 : 0);
}

function triadToSym(t: PermTriad, specialBit: boolean, specialChar: 's' | 't'): string {
  const r = t.r ? 'r' : '-';
  const w = t.w ? 'w' : '-';
  let x = t.x ? 'x' : '-';
  if (specialBit) {
    x = t.x ? specialChar : specialChar.toUpperCase();
  }
  return r + w + x;
}

export function PermissionsAclLab() {
  const [suid, setSuid] = useState(false);
  const [sgid, setSgid] = useState(false);
  const [sticky, setSticky] = useState(false);
  const [owner, setOwner] = useState<PermTriad>({ r: true, w: true, x: false });
  const [group, setGroup] = useState<PermTriad>({ r: true, w: false, x: false });
  const [other, setOther] = useState<PermTriad>({ r: false, w: false, x: false });

  // Kernel evaluation simulator actor
  const [actorRole, setActorRole] = useState<'root' | 'owner' | 'group' | 'other'>('owner');
  const [requestedOp, setRequestedOp] = useState<'r' | 'w' | 'x'>('r');

  // umask
  const [umaskOctal, setUmaskOctal] = useState('022');

  // POSIX ACL mask clipper
  const [aclUserGrant, setAclUserGrant] = useState<PermTriad>({ r: true, w: true, x: true });
  const [aclMask, setAclMask] = useState<PermTriad>({ r: true, w: false, x: true });

  const specialNum = (suid ? 4 : 0) + (sgid ? 2 : 0) + (sticky ? 1 : 0);
  const fullOctal = `${specialNum}${triadToNum(owner)}${triadToNum(group)}${triadToNum(other)}`;
  const symbolic =
    triadToSym(owner, suid, 's') +
    triadToSym(group, sgid, 's') +
    triadToSym(other, sticky, 't');

  const kernelResult = useMemo(() => {
    if (actorRole === 'root') {
      return {
        allowed: true,
        reason: 'Step 1 (UID 0): Root bypasses standard DAC r/w checks (x requires at least one execute bit).',
      };
    }
    if (actorRole === 'owner') {
      const ok = owner[requestedOp];
      return {
        allowed: ok,
        reason: ok
          ? `Step 2 (Owner Matched): Owner bit '${requestedOp}' is SET -> ALLOWED (Group/Other NOT checked).`
          : `Step 2 (Owner Matched): Owner bit '${requestedOp}' is OFF -> DENIED! Kernel stops here even if Group/Other have '${requestedOp}'.`,
      };
    }
    if (actorRole === 'group') {
      const ok = group[requestedOp];
      return {
        allowed: ok,
        reason: ok
          ? `Step 3 (Group Matched): Group bit '${requestedOp}' is SET -> ALLOWED.`
          : `Step 3 (Group Matched): Group bit '${requestedOp}' is OFF -> DENIED! (Other is NOT checked).`,
      };
    }
    const ok = other[requestedOp];
    return {
      allowed: ok,
      reason: ok
        ? `Step 4 (Other Matched): Other bit '${requestedOp}' is SET -> ALLOWED.`
        : `Step 4 (Other Matched): Other bit '${requestedOp}' is OFF -> DENIED.`,
    };
  }, [actorRole, requestedOp, owner, group, other]);

  const umaskPreview = useMemo(() => {
    const clean = umaskOctal.replace(/[^0-7]/g, '').padStart(3, '0').slice(-3);
    const maskDigits = clean.split('').map(Number);
    const fileDigits = maskDigits.map((m) => 6 & ~m);
    const dirDigits = maskDigits.map((m) => 7 & ~m);
    return {
      clean,
      file: fileDigits.join(''),
      dir: dirDigits.join(''),
    };
  }, [umaskOctal]);

  const effectiveAcl = {
    r: aclUserGrant.r && aclMask.r,
    w: aclUserGrant.w && aclMask.w,
    x: aclUserGrant.x && aclMask.x,
  };

  const [tab, setTab] = useState<'chmod' | 'umask' | 'acl'>('chmod');

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner
        missions={[
          {
            id: 'perm-sticky',
            title: 'Build Shared /tmp Sticky Bit (1xxx)',
            hint: 'Enable Sticky Bit (1) checkbox cleanly.',
            passed: sticky,
          },
          {
            id: 'perm-umask',
            title: 'Lock Default New Files with umask 027',
            hint: 'In umask tab, set umask to 027 (Files 640 / Dirs 750).',
            passed: umaskOctal === '027',
          },
        ]}
      />
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        {(
          [
            ['chmod', 'chmod & Kernel Access Eval'],
            ['umask', 'umask Default Calculator'],
            ['acl', 'POSIX ACL #effective Mask'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === id
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'chmod' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-emerald-300">
              <Lock className="h-4 w-4" />
              LINUX LAB 02 • CHMOD, SUID/SGID/STICKY &amp; KERNEL EVALUATION
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              Interactive Permission Bitmask &amp; Access Decision Simulator
            </h2>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 font-mono">
            <span className="text-lg font-bold text-cyan-300">{fullOctal}</span>
            <span className="text-sm text-emerald-300">{symbolic}</span>
          </div>
        </div>

        {/* Presets */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSuid(true); setSgid(false); setSticky(false);
              setOwner({ r: true, w: true, x: true });
              setGroup({ r: true, w: false, x: true });
              setOther({ r: true, w: false, x: true });
            }}
            className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-200"
          >
            4755 (SUID Binary)
          </button>
          <button
            type="button"
            onClick={() => {
              setSuid(false); setSgid(false); setSticky(true);
              setOwner({ r: true, w: true, x: true });
              setGroup({ r: true, w: true, x: true });
              setOther({ r: true, w: true, x: true });
            }}
            className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-200"
          >
            1777 (/tmp Sticky)
          </button>
          <button
            type="button"
            onClick={() => {
              setSuid(false); setSgid(false); setSticky(false);
              setOwner({ r: false, w: false, x: false });
              setGroup({ r: true, w: true, x: true });
              setOther({ r: true, w: true, x: true });
              setActorRole('owner');
              setRequestedOp('r');
            }}
            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-200"
          >
            Trap: Owner (---) vs Group (rwx)
          </button>
        </div>

        {/* Bit Matrix */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 text-xs space-y-2">
            <div className="font-mono font-bold text-amber-300">SPECIAL BITS ({specialNum})</div>
            {[
              ['SUID (4)', suid, setSuid],
              ['SGID (2)', sgid, setSgid],
              ['Sticky (1)', sticky, setSticky],
            ].map(([label, val, setter]) => (
              <label key={String(label)} className="flex items-center justify-between text-slate-300">
                <span>{String(label)}</span>
                <input
                  type="checkbox"
                  checked={Boolean(val)}
                  onChange={(e) => (setter as (v: boolean) => void)(e.target.checked)}
                  className="accent-amber-400"
                />
              </label>
            ))}
          </div>

          {(
            [
              ['OWNER (u)', owner, setOwner, 'text-cyan-300'],
              ['GROUP (g)', group, setGroup, 'text-emerald-300'],
              ['OTHER (o)', other, setOther, 'text-violet-300'],
            ] as const
          ).map(([title, triad, setter, color]) => (
            <div key={title} className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 text-xs space-y-2">
              <div className={`font-mono font-bold ${color}`}>
                {title} ({triadToNum(triad)})
              </div>
              {(['r', 'w', 'x'] as const).map((bit) => (
                <label key={bit} className="flex items-center justify-between text-slate-300">
                  <span>{bit === 'r' ? 'Read (4)' : bit === 'w' ? 'Write (2)' : 'Exec (1)'}</span>
                  <input
                    type="checkbox"
                    checked={triad[bit]}
                    onChange={(e) => setter({ ...triad, [bit]: e.target.checked })}
                    className="accent-cyan-400"
                  />
                </label>
              ))}
            </div>
          ))}
        </div>

        {/* Kernel Decision Box */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-bold text-white">
              Test Kernel Access Decision (Who is accessing &amp; what operation?)
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {(['root', 'owner', 'group', 'other'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setActorRole(r)}
                  className={`rounded-lg border px-2.5 py-1 font-mono ${
                    actorRole === r
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400'
                  }`}
                >
                  {r}
                </button>
              ))}
              <span className="text-slate-600">|</span>
              {(['r', 'w', 'x'] as const).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setRequestedOp(op)}
                  className={`rounded-lg border px-2.5 py-1 font-mono uppercase ${
                    requestedOp === op
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400'
                  }`}
                >
                  {op}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
              kernelResult.allowed
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            {kernelResult.allowed ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
            )}
            <span>{kernelResult.reason}</span>
          </div>
        </div>
        </div>
      )}

      {/* umask Calculator */}
      {tab === 'umask' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <KeyRound className="h-4 w-4 text-cyan-400" />
            umask Default Permission Calculator
          </div>
          <p className="mt-1 text-xs text-slate-400">
            New files subtract umask bitwise from 666; new directories subtract from 777.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <input
              type="text"
              maxLength={3}
              value={umaskOctal}
              onChange={(e) => setUmaskOctal(e.target.value)}
              className="w-24 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-sm font-bold text-cyan-300"
            />
            <div className="flex gap-1.5">
              {['022', '027', '077'].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUmaskOctal(u)}
                  className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 font-mono text-xs text-slate-300 hover:border-cyan-500"
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 font-mono text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-slate-400">New File (666 &amp; ~{umaskPreview.clean})</div>
              <div className="mt-1 text-base font-bold text-emerald-300">{umaskPreview.file}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-slate-400">New Dir (777 &amp; ~{umaskPreview.clean})</div>
              <div className="mt-1 text-base font-bold text-cyan-300">{umaskPreview.dir}</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'acl' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <ShieldAlert className="h-4 w-4 text-amber-400" />
            POSIX ACL #effective Mask Clipper
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Named user ACL rights are always ANDed with the ACL mask (`setfacl -m`).
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="font-mono text-cyan-300">user:alice:</div>
              {(['r', 'w', 'x'] as const).map((b) => (
                <label key={b} className="flex items-center justify-between text-slate-300">
                  <span>{b}</span>
                  <input
                    type="checkbox"
                    checked={aclUserGrant[b]}
                    onChange={(e) => setAclUserGrant({ ...aclUserGrant, [b]: e.target.checked })}
                  />
                </label>
              ))}
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="font-mono text-amber-300">mask::</div>
              {(['r', 'w', 'x'] as const).map((b) => (
                <label key={b} className="flex items-center justify-between text-slate-300">
                  <span>{b}</span>
                  <input
                    type="checkbox"
                    checked={aclMask[b]}
                    onChange={(e) => setAclMask({ ...aclMask, [b]: e.target.checked })}
                  />
                </label>
              ))}
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-emerald-300">
            user:alice:{triadToSym(aclUserGrant, false, 's')} #effective:
            {triadToSym(effectiveAcl, false, 's')}
          </div>
        </div>
      )}
    </div>
  );
}
