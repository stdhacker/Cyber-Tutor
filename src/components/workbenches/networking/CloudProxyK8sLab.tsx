import { Cloud, Container, Globe, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

export function CloudProxyK8sLab() {
  const [tab, setTab] = useState<'proxy' | 'cloud' | 'k8s'>('proxy');

  // Tab 1: Proxy XFF & Origin Shield
  const [xffPick, setXffPick] = useState<'left' | 'right' | 'none'>('left');
  const [originShield, setOriginShield] = useState(false);
  const [blockQuic, setBlockQuic] = useState(false);

  // Tab 2: Cloud SG vs NACL & IMDSv2
  const [naclDenyAtm, setNaclDenyAtm] = useState(false);
  const [naclEphemeralOk, setNaclEphemeralOk] = useState(false);
  const [imdsv2, setImdsv2] = useState(false);

  // Tab 3: Docker & Kubernetes
  const [dockerBindLocal, setDockerBindLocal] = useState(false);
  const [k8sHostNetOff, setK8sHostNetOff] = useState(false);
  const [k8sNetPol, setK8sNetPol] = useState(false);

  const proxyPass = xffPick === 'right' && originShield && blockQuic;
  const cloudPass = naclDenyAtm && naclEphemeralOk && imdsv2;
  const k8sPass = dockerBindLocal && k8sHostNetOff && k8sNetPol;

  const missions = [
    {
      id: 'm-v3-proxy',
      title: 'Fix XFF Attribution & Origin IP Shielding',
      hint: 'In Proxy tab, parse X-Forwarded-For from rightmost trusted proxy, lock origin to CDN IPs, and block UDP 443 QUIC bypass.',
      passed: proxyPass,
    },
    {
      id: 'm-v3-cloud',
      title: 'Harden VPC NACL Emergency Block & IMDSv2',
      hint: 'In Cloud tab, add explicit Subnet NACL DENY, allow stateless ephemeral return ports (1024-65535), and require IMDSv2 tokens.',
      passed: cloudPass,
    },
    {
      id: 'm-v3-k8s',
      title: 'Eliminate Docker UFW Bypass & Flat K8s Network',
      hint: 'In K8s tab, bind Redis to 127.0.0.1, disable hostNetwork: true, and enforce Default-Deny NetworkPolicy.',
      passed: k8sPass,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        <button
          type="button"
          onClick={() => setTab('proxy')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'proxy' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          1. Proxy XFF, QUIC &amp; CDN Origin Shield (Ch 47–49)
        </button>
        <button
          type="button"
          onClick={() => setTab('cloud')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'cloud' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          2. VPC Security Group vs NACL &amp; IMDSv2 (Ch 53–54)
        </button>
        <button
          type="button"
          onClick={() => setTab('k8s')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'k8s' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          3. Docker UFW Trap &amp; K8s NetworkPolicy (Ch 55)
        </button>
      </div>

      {tab === 'proxy' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Globe className="h-4 w-4" />
            HEADER: X-Forwarded-For: 127.0.0.1, 203.0.113.77, 10.0.0.5 (Trusted Proxy = 10.0.0.5)
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-semibold text-slate-200">True Client IP Attribution</div>
              <select
                value={xffPick}
                onChange={(e) => setXffPick(e.target.value as 'left' | 'right' | 'none')}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-slate-200"
              >
                <option value="left">127.0.0.1 (Leftmost — Spoofed trap!)</option>
                <option value="right">203.0.113.77 (Rightmost before trusted proxy)</option>
                <option value="none">10.0.0.5 (Internal proxy IP)</option>
              </select>
            </div>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Origin Shield: allow 80/443 ONLY from CDN CIDRs (stop CF-Connecting-IP spoofing)</span>
              <input type="checkbox" checked={originShield} onChange={(e) => setOriginShield(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Block outbound UDP 443 (force QUIC fallback to inspectable TCP HTTP/2)</span>
              <input type="checkbox" checked={blockQuic} onChange={(e) => setBlockQuic(e.target.checked)} />
            </label>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-emerald-300">
            {proxyPass
              ? 'PASS: Rightmost trusted hop attribution active, origin shielded, QUIC inspection blind spot closed.'
              : 'WARNING: Untrusted XFF left IP / direct origin bypass / UDP 443 QUIC inspection gap still open.'}
          </div>
        </div>
      )}

      {tab === 'cloud' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Cloud className="h-4 w-4" />
            EMERGENCY CLOUD CONTAINMENT (SG ALLOW-ONLY vs STATELESS NACL + SSRF)
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Add Subnet NACL Rule #10: DENY 198.51.100.88/32 (SG has no DENY!)</span>
              <input type="checkbox" checked={naclDenyAtm} onChange={(e) => setNaclDenyAtm(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Allow NACL Outbound Ephemeral Return Ports (1024–65535 TCP)</span>
              <input type="checkbox" checked={naclEphemeralOk} onChange={(e) => setNaclEphemeralOk(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Enforce IMDSv2 (HttpTokens=required on 169.254.169.254)</span>
              <input type="checkbox" checked={imdsv2} onChange={(e) => setImdsv2(e.target.checked)} />
            </label>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-300">
            {cloudPass ? (
              <span className="text-emerald-300">PASS: Attacker blocked at NACL #10, stateless replies preserved, IAM metadata SSRF closed.</span>
            ) : (
              <span className="text-amber-300">NOTE: Remember NACLs are stateless — missing ephemeral ports breaks outbound replies!</span>
            )}
          </div>
        </div>
      )}

      {tab === 'k8s' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Container className="h-4 w-4" />
            CONTAINER &amp; KUBERNETES ISOLATION AUDITOR
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Fix Docker `-p 6379:6379` (UFW bypass!) -&gt; `-p 127.0.0.1:6379:6379`</span>
              <input type="checkbox" checked={dockerBindLocal} onChange={(e) => setDockerBindLocal(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Set `hostNetwork: false` (isolate Pod netns from Node interfaces)</span>
              <input type="checkbox" checked={k8sHostNetOff} onChange={(e) => setK8sHostNetOff(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Apply K8s Default-Deny NetworkPolicy (Calico/Cilium enforced)</span>
              <input type="checkbox" checked={k8sNetPol} onChange={(e) => setK8sNetPol(e.target.checked)} />
            </label>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-300">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>
              {k8sPass
                ? 'PASS: Docker loopback-locked, pod network isolated, flat East-West movement blocked.'
                : 'Audit incomplete: Check Docker iptables UFW bypass, hostNetwork privilege, and flat K8s pods.'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
