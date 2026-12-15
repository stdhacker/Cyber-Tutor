import { Network, ShieldAlert, Zap } from 'lucide-react';
import { useState } from 'react';
import { MissionBanner } from '../MissionBanner';

export function L2DdosLateralLab() {
  const [tab, setTab] = useState<'l2' | 'ddos' | 'lateral'>('l2');

  // Tab 1: L2
  const [dhcpSnoop, setDhcpSnoop] = useState(false);
  const [daiOn, setDaiOn] = useState(false);
  const [portSec, setPortSec] = useState(false);

  // Tab 2: DDoS & Anti-Spoof
  const [synMit, setSynMit] = useState('');
  const [volMit, setVolMit] = useState('');
  const [urpfMode, setUrpfMode] = useState('');

  // Tab 3: Lateral Movement
  const [smbSign, setSmbSign] = useState(false);
  const [blockWorkstationSmb, setBlockWorkstationSmb] = useState(false);
  const [catchPivot, setCatchPivot] = useState('');

  const l2Pass = dhcpSnoop && daiOn && portSec;
  const ddosPass = synMit === 'syn-cookies' && volMit === 'flowspec' && urpfMode === 'feasible';
  const lateralPass = smbSign && blockWorkstationSmb && catchPivot === 'socks';

  const missions = [
    {
      id: 'm-v4-l2',
      title: 'Lock Down Layer 2 Switch Against ARP & Rogue DHCP',
      hint: 'In L2 tab, activate DHCP Snooping, DAI, and Port Security.',
      passed: l2Pass,
    },
    {
      id: 'm-v4-ddos',
      title: 'Match DDoS Mitigations & Multi-Homed uRPF Mode',
      hint: 'In DDoS tab, use SYN cookies for SYN flood, BGP FlowSpec for upstream 40G UDP reflection, and Feasible/Loose uRPF for dual-ISP asymmetry.',
      passed: ddosPass,
    },
    {
      id: 'm-v4-lat',
      title: 'Stop NTLM Relay, Workstation SMB & SSH Pivots',
      hint: 'In Lateral tab, enforce SMB Signing, block workstation-to-workstation 445, and identify ssh -D 9050.',
      passed: lateralPass,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner missions={missions} />

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        <button
          type="button"
          onClick={() => setTab('l2')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'l2' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          1. L2 ARP Spoofing &amp; Rogue DHCP (Ch 65)
        </button>
        <button
          type="button"
          onClick={() => setTab('ddos')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'ddos' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          2. DDoS Mitigation &amp; BCP 38 / uRPF (Ch 66–67)
        </button>
        <button
          type="button"
          onClick={() => setTab('lateral')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'lateral' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          3. East-West Lateral Movement &amp; Pivoting (Ch 68)
        </button>
      </div>

      {tab === 'l2' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Network className="h-4 w-4" />
            SWITCH LAYER 2 HARDENING TRIO
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>**DHCP Snooping** (Trusted uplink ONLY, drops rogue Options 3/6/252 on access ports)</span>
              <input type="checkbox" checked={dhcpSnoop} onChange={(e) => setDhcpSnoop(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>**Dynamic ARP Inspection (DAI)** (validates ARP against Snooping binding table)</span>
              <input type="checkbox" checked={daiOn} onChange={(e) => setDaiOn(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>**Port Security** (max 2 MACs/port — kills DHCP Starvation floods)</span>
              <input type="checkbox" checked={portSec} onChange={(e) => setPortSec(e.target.checked)} />
            </label>
          </div>
        </div>
      )}

      {tab === 'ddos' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Zap className="h-4 w-4" />
            CHOOSE EXACT DDOS &amp; ANTI-SPOOFING CONTROLS
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-semibold text-slate-200">SYN_RECV Backlog Full (TCP SYN Flood):</div>
              <select
                value={synMit}
                onChange={(e) => setSynMit(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
              >
                <option value="">-- Select Fix --</option>
                <option value="rtbh">RTBH Blackhole victim IP</option>
                <option value="syn-cookies">Enable TCP SYN Cookies</option>
                <option value="dns-rpz">Enable DNS RPZ</option>
              </select>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-semibold text-slate-200">40 Gbps Memcached UDP 11211 Flood on 1G Link:</div>
              <select
                value={volMit}
                onChange={(e) => setVolMit(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
              >
                <option value="">-- Select Fix --</option>
                <option value="local-ufw">Local UFW block UDP 11211</option>
                <option value="flowspec">Upstream ISP BGP FlowSpec / Scrubbing</option>
                <option value="rtbh">RTBH (takes site offline)</option>
              </select>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-semibold text-slate-200">Dual-ISP Asymmetric Edge uRPF Setting:</div>
              <select
                value={urpfMode}
                onChange={(e) => setUrpfMode(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
              >
                <option value="">-- Select uRPF --</option>
                <option value="strict">Strict uRPF (breaks asymmetric links!)</option>
                <option value="feasible">Feasible-Path or Loose uRPF</option>
                <option value="off">Disable all BCP 38</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {tab === 'lateral' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <ShieldAlert className="h-4 w-4" />
            STOP EAST-WEST LATERAL MOVEMENT &amp; PIVOTING
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Enforce **SMB Signing** (eliminates NTLM Relay attacks)</span>
              <input type="checkbox" checked={smbSign} onChange={(e) => setSmbSign(e.target.checked)} />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
              <span>Block Workstation-to-Workstation `445/3389/5985` via Host Firewall</span>
              <input
                type="checkbox"
                checked={blockWorkstationSmb}
                onChange={(e) => setBlockWorkstationSmb(e.target.checked)}
              />
            </label>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="font-mono text-amber-300">`ssh -D 9050 -N user@dmz_pivot`</div>
              <select
                value={catchPivot}
                onChange={(e) => setCatchPivot(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
              >
                <option value="">-- Identify Technique --</option>
                <option value="socks">Dynamic SOCKS5 Pivot Tunnel</option>
                <option value="dns">DNS Cache Poisoning</option>
                <option value="cors">CORS Hijacking</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
