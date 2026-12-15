import { Calculator, CheckCircle2, Network, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MissionBanner } from '../MissionBanner';

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let num = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    num = ((num << 8) | n) >>> 0;
  }
  return num;
}

function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

function intToBinaryOctets(n: number): string {
  return [24, 16, 8, 0]
    .map((shift) => ((n >>> shift) & 255).toString(2).padStart(8, '0'))
    .join('.');
}

function compressIpv6(raw: string): string {
  const parts = raw.trim().toLowerCase().split(':');
  if (parts.length !== 8 || parts.some((p) => !/^[0-9a-f]{1,4}$/.test(p))) {
    return 'Enter full 8-hextet IPv6 (e.g. 2001:0db8:0000:0000:0000:ff00:0042:8329)';
  }
  const stripped = parts.map((p) => p.replace(/^0+/, '') || '0');
  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;
  stripped.forEach((h, i) => {
    if (h === '0') {
      if (curStart === -1) {
        curStart = i;
        curLen = 1;
      } else {
        curLen++;
      }
      if (curLen > bestLen) {
        bestStart = curStart;
        bestLen = curLen;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  });
  if (bestLen < 2) return stripped.join(':');
  const left = stripped.slice(0, bestStart).join(':');
  const right = stripped.slice(bestStart + bestLen).join(':');
  return `${left}::${right}`;
}

function macToEui64(macInput: string): string {
  const clean = macInput.replace(/[^0-9a-fA-F]/g, '').toLowerCase();
  if (clean.length !== 12) return 'Invalid MAC (need 12 hex digits)';
  const firstByte = parseInt(clean.slice(0, 2), 16) ^ 0x02; // Flip 7th U/L bit
  const flippedHex = firstByte.toString(16).padStart(2, '0');
  const modified = flippedHex + clean.slice(2, 6) + 'fffe' + clean.slice(6, 12);
  const groups = modified.match(/.{1,4}/g) ?? [];
  return `fe80::${groups.join(':')}`;
}

export function SubnetCidrLab() {
  const [tab, setTab] = useState<'ipv4' | 'anding' | 'vlsm' | 'ipv6'>('ipv4');
  const [ipStr, setIpStr] = useState('192.168.10.42');
  const [cidr, setCidr] = useState(26);
  const [targetIpStr, setTargetIpStr] = useState('192.168.10.90');
  const [vlsmInput, setVlsmInput] = useState('60, 25, 10, 2');
  const [vlsmBase, setVlsmBase] = useState('10.10.0.0');
  const [ipv6Raw, setIpv6Raw] = useState('2001:0db8:0000:0000:0000:ff00:0042:8329');
  const [macInput, setMacInput] = useState('aa:bb:cc:11:22:33');

  const calc = useMemo(() => {
    const ipInt = ipToInt(ipStr) ?? (ipToInt('192.168.10.42') as number);
    const maskInt = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
    const wildcardInt = (~maskInt) >>> 0;
    const networkInt = (ipInt & maskInt) >>> 0;
    const broadcastInt = (networkInt | wildcardInt) >>> 0;
    const totalAddresses = Math.pow(2, 32 - cidr);
    const usableHosts = cidr >= 31 ? (cidr === 32 ? 1 : 2) : Math.max(0, totalAddresses - 2);
    const firstUsable = cidr >= 31 ? networkInt : (networkInt + 1) >>> 0;
    const lastUsable = cidr >= 31 ? broadcastInt : (broadcastInt - 1) >>> 0;

    // Interesting octet shortcut
    const interestingIdx = Math.min(3, Math.floor(cidr / 8));
    const maskOctet = (maskInt >>> ((3 - interestingIdx) * 8)) & 255;
    const blockSize = 256 - maskOctet;

    const targetInt = ipToInt(targetIpStr);
    const targetNetInt = targetInt !== null ? (targetInt & maskInt) >>> 0 : null;
    const sameSubnet = targetNetInt !== null && targetNetInt === networkInt;

    return {
      ipInt,
      maskInt,
      wildcardInt,
      networkInt,
      broadcastInt,
      firstUsable,
      lastUsable,
      usableHosts,
      totalAddresses,
      blockSize,
      maskOctet,
      interestingIdx,
      sameSubnet,
      targetNetInt,
    };
  }, [ipStr, cidr, targetIpStr]);

  const vlsmRows = useMemo(() => {
    const base = ipToInt(vlsmBase);
    if (base === null) return [];
    const reqs = vlsmInput
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0)
      .sort((a, b) => b - a);

    let cursor = base & 0xffffff00; // snap to /24 start cleanly
    return reqs.map((needed, idx) => {
      let hostBits = 2;
      while (Math.pow(2, hostBits) - 2 < needed && hostBits < 16) {
        hostBits++;
      }
      const prefix = 32 - hostBits;
      const size = Math.pow(2, hostBits);
      const mask = (0xffffffff << hostBits) >>> 0;
      const aligned = cursor % size === 0 ? cursor : cursor + (size - (cursor % size));
      const net = aligned >>> 0;
      const bcast = (net + size - 1) >>> 0;
      cursor = bcast + 1;
      return {
        dept: `Subnet #${idx + 1}`,
        needed,
        prefix,
        mask: intToIp(mask),
        network: `${intToIp(net)}/${prefix}`,
        range: `${intToIp(net + 1)} – ${intToIp(bcast - 1)}`,
        broadcast: intToIp(bcast),
        usable: size - 2,
      };
    });
  }, [vlsmBase, vlsmInput]);

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner
        missions={[
          {
            id: 'sub-27',
            title: 'Find Usable Range for /27',
            hint: 'Set CIDR slider/preset to /27 (Block size 32, 30 usable hosts).',
            passed: cidr === 27,
          },
          {
            id: 'sub-remote',
            title: 'Trigger Default Gateway Decision',
            hint: 'In OS ANDing tab, enter a Target IP outside your current subnet.',
            passed: calc.sameSubnet === false,
          },
        ]}
      />
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        {(
          [
            ['ipv4', 'IPv4 CIDR & 32-Bit Binary'],
            ['anding', 'OS ANDing Delivery Check'],
            ['vlsm', 'VLSM Multi-Dept Allocator'],
            ['ipv6', 'IPv6 :: & EUI-64'],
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

      {tab === 'ipv4' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-300">
              <Calculator className="h-4 w-4" />
              NET LAB 02 • SUBNETTING, WILDCARD ACL, ANDING &amp; IPv6
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              Interactive IPv4 / CIDR / VLSM &amp; IPv6 Calculator
            </h2>
          </div>
          <div className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-2 font-mono text-xs text-cyan-200">
            Block Shortcut: 256 - {calc.maskOctet} = <strong className="text-white">{calc.blockSize}</strong>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-4">
            <label className="text-xs font-medium text-slate-400">IPv4 Address</label>
            <input
              type="text"
              value={ipStr}
              onChange={(e) => setIpStr(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none focus:border-cyan-500"
            />
          </div>
          <div className="space-y-1.5 md:col-span-5">
            <div className="flex justify-between text-xs text-slate-400">
              <span>CIDR Prefix</span>
              <span className="font-mono font-bold text-cyan-300">/{cidr}</span>
            </div>
            <input
              type="range"
              min={8}
              max={32}
              value={cidr}
              onChange={(e) => setCidr(Number(e.target.value))}
              className="mt-2 w-full accent-cyan-400"
            />
          </div>
          <div className="space-y-1.5 md:col-span-3">
            <label className="text-xs font-medium text-slate-400">Quick Presets</label>
            <div className="flex flex-wrap gap-1.5">
              {[24, 25, 26, 27, 28, 30].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCidr(p)}
                  className={`rounded-lg border px-2 py-1 font-mono text-xs ${
                    cidr === p
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  /{p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Core Results */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['Network ID', intToIp(calc.networkInt), 'text-cyan-300'],
            ['Broadcast Address', intToIp(calc.broadcastInt), 'text-amber-300'],
            ['Usable Host Range', `${intToIp(calc.firstUsable)}  –  ${intToIp(calc.lastUsable)}`, 'text-emerald-300'],
            ['Subnet Mask', intToIp(calc.maskInt), 'text-slate-100'],
            ['ACL Wildcard Mask', intToIp(calc.wildcardInt), 'text-violet-300'],
            ['Usable Hosts / Total IPs', `${calc.usableHosts.toLocaleString()} usable / ${calc.totalAddresses.toLocaleString()} total`, 'text-slate-100'],
          ].map(([label, val, color]) => (
            <div key={label} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="text-[11px] text-slate-400">{label}</div>
              <div className={`mt-1 font-mono text-sm font-bold ${color}`}>{val}</div>
            </div>
          ))}
        </div>

        {/* Binary Breakdown */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/85 p-4 font-mono text-xs space-y-1.5">
          <div className="text-slate-400">32-BIT BINARY ALIGNMENT (Network Bits vs Host Bits)</div>
          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-slate-400">Host IP :</span>
            <span className="text-cyan-300">{intToBinaryOctets(calc.ipInt)}</span>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-slate-400">Netmask :</span>
            <span className="text-amber-300">{intToBinaryOctets(calc.maskInt)}</span>
          </div>
          <div className="flex flex-wrap justify-between gap-2 border-t border-slate-800 pt-1">
            <span className="text-slate-400">AND Net :</span>
            <span className="text-emerald-300">{intToBinaryOctets(calc.networkInt)}</span>
          </div>
        </div>
        </div>
      )}

      {tab === 'anding' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Network className="h-4 w-4 text-emerald-400" />
            Local vs Remote Decision (OS ANDing Check)
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Enter a destination IP to see whether your computer sends an ARP directly or forwards to your Default Gateway.
          </p>
          <input
            type="text"
            value={targetIpStr}
            onChange={(e) => setTargetIpStr(e.target.value)}
            className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none focus:border-emerald-500"
          />

          <div
            className={`mt-4 rounded-xl border p-4 text-xs ${
              calc.sameSubnet
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {calc.sameSubnet ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <XCircle className="h-4 w-4 text-amber-400" />
              )}
              {calc.sameSubnet
                ? 'SAME SUBNET -> DIRECT LAN DELIVERY (ARP Target)'
                : 'DIFFERENT SUBNET -> SEND TO DEFAULT GATEWAY'}
            </div>
            <div className="mt-2 font-mono text-[11px] space-y-1">
              <div>My Network    : {intToIp(calc.networkInt)}</div>
              <div>
                Target Network:{' '}
                {calc.targetNetInt !== null ? intToIp(calc.targetNetInt) : 'Invalid IP'}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'vlsm' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-white">VLSM Multi-Department Allocator</div>
              <p className="text-xs text-slate-400">
                Always allocates largest host demand first without overlap.
              </p>
            </div>
            <input
              type="text"
              value={vlsmBase}
              onChange={(e) => setVlsmBase(e.target.value)}
              className="w-32 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 font-mono text-xs text-cyan-300"
            />
          </div>

          <input
            type="text"
            value={vlsmInput}
            onChange={(e) => setVlsmInput(e.target.value)}
            placeholder="Host counts comma-separated (e.g. 60, 25, 10, 2)"
            className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-xs text-white"
          />

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left font-mono text-[11px]">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-1.5 pr-3">Need</th>
                  <th className="py-1.5 pr-3">Subnet / CIDR</th>
                  <th className="py-1.5 pr-3">Usable Range</th>
                  <th className="py-1.5">Broadcast</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {vlsmRows.map((r) => (
                  <tr key={r.dept + r.network}>
                    <td className="py-2 pr-3 text-amber-300">
                      {r.needed} ({r.usable} max)
                    </td>
                    <td className="py-2 pr-3 text-cyan-300">{r.network}</td>
                    <td className="py-2 pr-3 text-emerald-300">{r.range}</td>
                    <td className="py-2 text-slate-400">{r.broadcast}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* IPv6 Zero Compression & EUI-64 */}
      {tab === 'ipv6' && (
        <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="text-sm font-bold text-white">IPv6 :: Zero Compression</div>
          <input
            type="text"
            value={ipv6Raw}
            onChange={(e) => setIpv6Raw(e.target.value)}
            className="mt-2.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
          />
          <div className="mt-2.5 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 font-mono text-xs text-emerald-300">
            Compressed: {compressIpv6(ipv6Raw)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="text-sm font-bold text-white">IPv6 EUI-64 Link-Local Generator (MAC -&gt; fe80::)</div>
          <input
            type="text"
            value={macInput}
            onChange={(e) => setMacInput(e.target.value)}
            className="mt-2.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
          />
          <div className="mt-2.5 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 font-mono text-xs text-cyan-300">
            EUI-64 (7th bit flipped + FFFE): {macToEui64(macInput)}
          </div>
        </div>
        </div>
      )}
    </div>
  );
}
