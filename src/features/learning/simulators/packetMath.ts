import type { FirewallRuleSpec } from '../../../types/learning';

export interface ComputedFragment {
  index: number;
  dataBytes: number;
  totalBytes: number;
  offsetBytes: number;
  offsetUnits8: number;
  mf: boolean;
}

export interface FragmentPlan {
  payloadBytes: number;
  mtu: number;
  ipHeaderBytes: number;
  maxDataPerFrag: number;
  fragments: ComputedFragment[];
  droppedDfBlackHole: boolean;
  icmpHint: string;
}

export function computeIpv4Fragments(
  payloadBytesRaw: number,
  mtuRaw: number,
  dfSet: boolean
): FragmentPlan {
  const ipHeaderBytes = 20;
  const payloadBytes = Math.max(64, Math.min(4800, Math.round(payloadBytesRaw)));
  const mtu = Math.max(256, Math.min(1500, Math.round(mtuRaw)));
  const rawMax = Math.max(8, mtu - ipHeaderBytes);
  const maxDataPerFrag = Math.max(8, Math.floor(rawMax / 8) * 8);

  const needsFrag = payloadBytes + ipHeaderBytes > mtu;
  if (needsFrag && dfSet) {
    return {
      payloadBytes,
      mtu,
      ipHeaderBytes,
      maxDataPerFrag,
      fragments: [],
      droppedDfBlackHole: true,
      icmpHint: `DF=1 prevents fragmentation (${payloadBytes + ipHeaderBytes}B > MTU ${mtu}B). Router drops packet & sends ICMP Type 3 Code 4 ("Frag Needed").`,
    };
  }

  const fragments: ComputedFragment[] = [];
  let offset = 0;
  let idx = 1;
  while (offset < payloadBytes) {
    const remaining = payloadBytes - offset;
    const isLast = remaining <= maxDataPerFrag;
    const chunk = isLast ? remaining : maxDataPerFrag;
    fragments.push({
      index: idx++,
      dataBytes: chunk,
      totalBytes: chunk + ipHeaderBytes,
      offsetBytes: offset,
      offsetUnits8: offset / 8,
      mf: !isLast,
    });
    offset += chunk;
  }

  return {
    payloadBytes,
    mtu,
    ipHeaderBytes,
    maxDataPerFrag,
    fragments,
    droppedDfBlackHole: false,
    icmpHint:
      fragments.length === 1
        ? `Packet (${payloadBytes + ipHeaderBytes}B) fits inside MTU ${mtu}B with 0 fragments.`
        : `Split into ${fragments.length} fragments. Every non-final fragment is 8-byte aligned (${maxDataPerFrag}B data, Offset = Bytes/8).`,
  };
}

export interface AclEvalStep {
  ruleId: string;
  ruleIndex: number;
  status: 'HIT' | 'MISS' | 'SHADOWED';
}

export function evaluateAclTrace(
  rules: FirewallRuleSpec[],
  pkt: { proto: 'TCP' | 'UDP' | 'ICMP'; src: string; dstPort: string }
): {
  steps: AclEvalStep[];
  matchedRuleId: string | 'IMPLICIT_DENY';
  finalVerdict: 'ALLOW' | 'DENY';
} {
  let matched = false;
  let matchedRuleId: string | 'IMPLICIT_DENY' = 'IMPLICIT_DENY';
  let finalVerdict: 'ALLOW' | 'DENY' = 'DENY';

  const matchesField = (ruleVal: string, pktVal: string) => {
    const r = ruleVal.trim().toUpperCase();
    const p = pktVal.trim().toUpperCase();
    if (r === 'ANY' || r === '*') return true;
    if (r.endsWith('.0/24') && p.startsWith(r.slice(0, r.lastIndexOf('.')) + '.')) return true;
    return r === p;
  };

  const steps: AclEvalStep[] = rules.map((rule, idx) => {
    if (matched) {
      return { ruleId: rule.id, ruleIndex: idx, status: 'SHADOWED' };
    }
    const protoMatch = rule.proto === 'ANY' || rule.proto === pkt.proto;
    const srcMatch = matchesField(rule.src, pkt.src);
    const portMatch = matchesField(rule.dstPort, pkt.dstPort);
    if (protoMatch && srcMatch && portMatch) {
      matched = true;
      matchedRuleId = rule.id;
      finalVerdict = rule.action;
      return { ruleId: rule.id, ruleIndex: idx, status: 'HIT' };
    }
    return { ruleId: rule.id, ruleIndex: idx, status: 'MISS' };
  });

  return { steps, matchedRuleId, finalVerdict };
}
