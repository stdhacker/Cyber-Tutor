export interface CidrComputation {
  ipInt: number;
  ipStr: string;
  cidr: number;
  maskInt: number;
  maskStr: string;
  wildcardStr: string;
  networkInt: number;
  networkStr: string;
  broadcastInt: number;
  broadcastStr: string;
  firstHostStr: string;
  lastHostStr: string;
  totalIps: number;
  usableHosts: number;
  blockSizeOctet: number;
  activeOctetIndex: number;
  ipBits: string;
  maskBits: string;
  netBits: string;
}

export function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let val = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    val = ((val << 8) | n) >>> 0;
  }
  return val >>> 0;
}

export function intToIp(n: number): string {
  const u = n >>> 0;
  return [
    (u >>> 24) & 255,
    (u >>> 16) & 255,
    (u >>> 8) & 255,
    u & 255,
  ].join('.');
}

export function maskFromCidr(cidr: number): number {
  const c = Math.max(0, Math.min(32, Math.floor(cidr)));
  if (c === 0) return 0;
  return (0xffffffff << (32 - c)) >>> 0;
}

export function intToBinary32(n: number): string {
  return (n >>> 0).toString(2).padStart(32, '0');
}

export function computeCidrInfo(ipStr: string, cidrRaw: number): CidrComputation {
  const ipInt = ipToInt(ipStr) ?? (ipToInt('192.168.1.42') as number);
  const cidr = Math.max(0, Math.min(32, Math.floor(cidrRaw)));
  const maskInt = maskFromCidr(cidr);
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const hostBits = 32 - cidr;
  const totalIps = Math.pow(2, hostBits);
  const usableHosts = cidr === 32 ? 1 : cidr === 31 ? 2 : Math.max(0, totalIps - 2);

  const firstHostInt = cidr >= 31 ? networkInt : (networkInt + 1) >>> 0;
  const lastHostInt = cidr >= 31 ? broadcastInt : (broadcastInt - 1) >>> 0;

  const activeOctetIndex = cidr === 32 ? 3 : Math.floor(cidr / 8);
  const remBitsInOctet = cidr === 32 ? 8 : cidr % 8;
  const octetMaskVal = remBitsInOctet === 0 ? 0 : (0xff << (8 - remBitsInOctet)) & 0xff;
  const blockSizeOctet = cidr === 32 ? 1 : 256 - octetMaskVal;

  return {
    ipInt,
    ipStr: intToIp(ipInt),
    cidr,
    maskInt,
    maskStr: intToIp(maskInt),
    wildcardStr: intToIp(wildcardInt),
    networkInt,
    networkStr: intToIp(networkInt),
    broadcastInt,
    broadcastStr: intToIp(broadcastInt),
    firstHostStr: intToIp(firstHostInt),
    lastHostStr: intToIp(lastHostInt),
    totalIps,
    usableHosts,
    blockSizeOctet,
    activeOctetIndex,
    ipBits: intToBinary32(ipInt),
    maskBits: intToBinary32(maskInt),
    netBits: intToBinary32(networkInt),
  };
}

export interface VlsmAssignment {
  label: string;
  hostsNeeded: number;
  assignedCidr: number;
  startOffset: number; // 0..255 relative to parent /24
  size: number;
  usable: number;
  networkIp: string;
  rangeIp: string;
  overlaps: boolean;
  tooSmall: boolean;
}

export function evaluateVlsmPlan(
  parentBaseIp: string,
  items: { label: string; hostsNeeded: number; cidr: number; startOffset: number }[]
): {
  assignments: VlsmAssignment[];
  usedIps: number;
  wastePct: number;
  hasConflict: boolean;
} {
  const baseInt = (ipToInt(parentBaseIp) ?? (ipToInt('192.168.10.0') as number)) & 0xffffff00;
  const sortedForCheck = items.map((item) => {
    const c = Math.max(24, Math.min(30, item.cidr));
    const size = Math.pow(2, 32 - c);
    const alignedStart = Math.floor(item.startOffset / size) * size;
    const usable = Math.max(0, size - 2);
    return {
      ...item,
      assignedCidr: c,
      startOffset: alignedStart,
      endOffset: alignedStart + size - 1,
      size,
      usable,
      tooSmall: usable < item.hostsNeeded,
    };
  });

  let usedIps = 0;
  let totalRequired = 0;
  let hasConflict = false;

  const assignments: VlsmAssignment[] = sortedForCheck.map((cur, idx) => {
    const overlaps =
      cur.endOffset > 255 ||
      sortedForCheck.some(
        (other, j) =>
          j !== idx &&
          Math.max(cur.startOffset, other.startOffset) <= Math.min(cur.endOffset, other.endOffset)
      );
    if (overlaps || cur.tooSmall) hasConflict = true;
    usedIps += cur.size;
    totalRequired += cur.hostsNeeded + 2;
    const net = (baseInt + cur.startOffset) >>> 0;
    const bcast = (baseInt + Math.min(255, cur.endOffset)) >>> 0;
    return {
      label: cur.label,
      hostsNeeded: cur.hostsNeeded,
      assignedCidr: cur.assignedCidr,
      startOffset: cur.startOffset,
      size: cur.size,
      usable: cur.usable,
      networkIp: `${intToIp(net)}/${cur.assignedCidr}`,
      rangeIp: `${intToIp((net + 1) >>> 0)} – ${intToIp((bcast - 1) >>> 0)}`,
      overlaps,
      tooSmall: cur.tooSmall,
    };
  });

  const wastePct = usedIps > 0 ? Math.max(0, Math.round(((usedIps - totalRequired) / usedIps) * 100)) : 0;
  return { assignments, usedIps, wastePct, hasConflict };
}

export interface LpmRouteResult {
  prefix: string;
  maskBits: number;
  matches: boolean;
  isWinner: boolean;
  nextHop: string;
  iface: string;
  protocol: string;
  ipBinaryPrefix: string;
}

export function resolveLongestPrefixMatch(
  dstIp: string,
  routes: { prefix: string; maskBits: number; nextHop: string; iface: string; protocol: string }[]
): { dstIpValid: boolean; dstInt: number; results: LpmRouteResult[]; winner: LpmRouteResult | null } {
  const dstInt = ipToInt(dstIp);
  if (dstInt === null) {
    return { dstIpValid: false, dstInt: 0, results: [], winner: null };
  }

  let bestBits = -1;
  let winnerIdx = -1;

  const evals = routes.map((r, idx) => {
    const netStr = r.prefix.split('/')[0];
    const netInt = ipToInt(netStr) ?? 0;
    const mask = maskFromCidr(r.maskBits);
    const matches = (dstInt & mask) >>> 0 === (netInt & mask) >>> 0;
    if (matches && r.maskBits > bestBits) {
      bestBits = r.maskBits;
      winnerIdx = idx;
    }
    return {
      prefix: r.prefix,
      maskBits: r.maskBits,
      matches,
      isWinner: false,
      nextHop: r.nextHop,
      iface: r.iface,
      protocol: r.protocol,
      ipBinaryPrefix: intToBinary32(netInt).slice(0, r.maskBits || 1),
    };
  });

  if (winnerIdx >= 0) {
    evals[winnerIdx].isWinner = true;
  }

  return {
    dstIpValid: true,
    dstInt,
    results: evals,
    winner: winnerIdx >= 0 ? evals[winnerIdx] : null,
  };
}
