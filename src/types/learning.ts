export type VisualizerPrimitive =
  | 'bit-strip'
  | 'byte-map'
  | 'sequence-ladder'
  | 'state-machine'
  | 'table-walker'
  | 'rule-funnel'
  | 'link-fail-graph'
  | 'split-compare'
  | 'slider-gauge'
  | 'hop-diff-table'
  | 'event-lanes';

export interface PredictGateQuestion {
  id: string;
  triggerLabel?: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  why: string;
  conceptTag: string;
}

/* ── 1. BitStrip Config (Binary, CIDR Slider, AND Stack, VLSM, IPv6 Compress) ── */
export type BitStripMode = 'cidr-and' | 'vlsm-bin' | 'ipv6-compress' | 'bit-grid';

export interface BitStripConfig {
  primitive: 'bit-strip';
  mode: BitStripMode;
  defaultIp?: string;
  defaultCidr?: number;
  compareCidr?: number;
  vlsmParentCidr?: string;
  vlsmRequirements?: { label: string; hosts: number }[];
  defaultIpv6?: string;
  predictGate?: PredictGateQuestion;
}

/* ── 2. ByteMap Config (Frames, Headers, Onion Encapsulation, MTU Fragment) ── */
export interface ByteMapField {
  id: string;
  name: string;
  bitsOrBytes: string;
  value: string;
  role: string;
  mutatesPerHop?: boolean;
  layer?: 'L1' | 'L2' | 'L3' | 'L4' | 'L7' | 'Tunnel';
  hexSample?: string;
  securityNote?: string;
}

export type ByteMapMode = 'header-dissector' | 'encapsulation-onion' | 'mtu-fragment' | 'tcp-flags';

export interface ByteMapConfig {
  primitive: 'byte-map';
  mode: ByteMapMode;
  fields: ByteMapField[];
  mtuDefault?: number;
  payloadDefault?: number;
  dfDefault?: boolean;
  predictGate?: PredictGateQuestion;
}

/* ── 3. SequenceLadder Config (Handshakes, DORA, DNS, TLS, Drop-a-Packet) ── */
export interface SequenceMessage {
  stepNo: number;
  from: string;
  to: string;
  label: string;
  meta?: string;
  detail: string;
  insight: string;
  tone: 'blue' | 'green' | 'amber' | 'red' | 'teal';
  actorStates?: Record<string, string>;
  droppable?: boolean;
  dropOutcome?: string;
  observerView?: string;
}

export interface SequenceLadderConfig {
  primitive: 'sequence-ladder';
  actors: string[];
  messages: SequenceMessage[];
  supportsDrop?: boolean;
  supportsObserverToggle?: boolean;
  predictGate?: PredictGateQuestion;
}

/* ── 4. StateMachine Config (TCP Socket States, OSPF States, Sliding Window + cwnd) ── */
export type StateMachineMode = 'fsm' | 'cwnd-sawtooth';

export interface FsmStateNode {
  id: string;
  label: string;
  summary: string;
}

export interface FsmTransition {
  from: string;
  event: string;
  to: string;
  reason: string;
}

export interface StateMachineConfig {
  primitive: 'state-machine';
  mode: StateMachineMode;
  initialState?: string;
  states?: FsmStateNode[];
  transitions?: FsmTransition[];
  initialCwnd?: number;
  ssthresh?: number;
  rwndLimit?: number;
  predictGate?: PredictGateQuestion;
}

/* ── 5. TableWalker Config (Switch CAM Learning, Routing LPM, Live NAT/Conntrack) ── */
export type TableWalkerMode = 'switch-cam' | 'routing-lpm' | 'nat-conntrack' | 'lookup-table';

export interface GenericLookupScenario {
  id: string;
  label: string;
  query: string;
  insight: string;
  columns: string[];
  rows: { cells: string[]; status: 'hit' | 'miss' | 'warn' }[];
}

export interface RouteEntry {
  prefix: string;
  maskBits: number;
  networkInt: number;
  nextHop: string;
  iface: string;
  protocol: string;
}

export interface SwitchFramePreset {
  id: string;
  label: string;
  srcHost: string;
  srcMac: string;
  srcPort: string;
  dstHost: string;
  dstMac: string;
  vlan?: number;
  isAttackFlood?: boolean;
}

export interface TableWalkerConfig {
  primitive: 'table-walker';
  mode: TableWalkerMode;
  routes?: RouteEntry[];
  testIps?: string[];
  switchHosts?: { id: string; label: string; mac: string; port: string; vlan: number }[];
  framePresets?: SwitchFramePreset[];
  natMode?: 'snat-pat' | 'dnat' | 'cgnat';
  lookupScenarios?: GenericLookupScenario[];
  predictGate?: PredictGateQuestion;
}

/* ── 6. RuleFunnel Config (ACL First-Match, SG vs NACL Two-Door, Netfilter Hooks) ── */
export interface FirewallRuleSpec {
  id: string;
  action: 'ALLOW' | 'DENY';
  proto: 'TCP' | 'UDP' | 'ICMP' | 'ANY';
  src: string;
  dstPort: string;
  note: string;
}

export type RuleFunnelMode = 'acl-reorder' | 'sg-vs-nacl' | 'netfilter-hooks';

export interface RuleFunnelConfig {
  primitive: 'rule-funnel';
  mode: RuleFunnelMode;
  rules?: FirewallRuleSpec[];
  testPacket?: { proto: 'TCP' | 'UDP' | 'ICMP'; src: string; dstPort: string };
  testPackets?: { label: string; pkt: { proto: 'TCP' | 'UDP' | 'ICMP'; src: string; dstPort: string } }[];
  naclReturnRulePresent?: boolean;
  hookPathChoices?: { id: string; label: string; chain: string[]; explanation: string }[];
  predictGate?: PredictGateQuestion;
}

/* ── 7. LinkFailGraph Config (Topology Faults, STP, LACP, OSPF, ECMP, BGP Hijack) ── */
export interface GraphNode {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  role: 'pc' | 'switch' | 'router' | 'server' | 'sensor' | 'attacker';
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  cost: number;
  label?: string;
  stpState?: 'FWD' | 'BLK';
}

export interface LinkFailGraphConfig {
  primitive: 'link-fail-graph';
  mode: 'topology-cut' | 'stp-election' | 'ospf-cost' | 'bgp-hijack' | 'ecmp-blindspot' | 'lacp-bundle';
  nodes: GraphNode[];
  edges: GraphEdge[];
  srcNodeId: string;
  dstNodeId: string;
  faultPresets: {
    id: string;
    label: string;
    brokenEdgeIds?: string[];
    hijackBanner?: string;
    insight: string;
    blockedOrDropped?: boolean;
  }[];
  predictGate?: PredictGateQuestion;
}

/* ── 8. SplitCompare Config (Normal vs Attack Gauges, Parser CL.TE, Defense Slots, PKI Chain) ── */
export interface SplitCompareConfig {
  primitive: 'split-compare';
  mode: 'resource-exhaustion' | 'parser-desync' | 'defense-slot' | 'pki-chain' | 'table-poison';
  leftTitle: string;
  rightTitle: string;
  defaultLeftGauges: { label: string; normalPct: number; attackPct: number; limitNote: string }[];
  attackToggleLabel: string;
  defenseToggleLabel?: string;
  normalExplanation: string;
  attackExplanation: string;
  defenseExplanation?: string;
  parserRawBlock?: string;
  frontendParse?: string[];
  backendParse?: string[];
  pkiLinks?: { id: string; label: string; detail: string; status: 'valid' | 'expired' | 'mismatch' }[];
  predictGate?: PredictGateQuestion;
}

/* ── 9. SliderGauge Config (Metrics, Spectrum, DNS Entropy, Beacon Jitter) ── */
export interface SliderGaugeConfig {
  primitive: 'slider-gauge';
  mode: 'perf-budget' | 'wifi-channels' | 'dns-entropy' | 'beacon-jitter' | 'duplex-collision' | 'amplification';
  sliderLabel: string;
  min: number;
  max: number;
  step: number;
  defaultVal: number;
  unit: string;
  presets?: { label: string; value: number; note: string }[];
  bands?: {
    maxVal: number;
    tone: 'good' | 'warn' | 'bad';
    summary: string;
    metrics: { label: string; value: string }[];
  }[];
  predictGate?: PredictGateQuestion;
}

/* ── 10. HopDiffTable Config (L2 Rewrites vs L3 End-to-End & TTL) ── */
export interface HopRow {
  hop: string;
  role: string;
  srcMac: string;
  dstMac: string;
  srcIp: string;
  dstIp: string;
  ttl: number;
  changedFields: ('srcMac' | 'dstMac' | 'srcIp' | 'dstIp' | 'ttl')[];
  note: string;
}

export interface HopDiffTableConfig {
  primitive: 'hop-diff-table';
  rows: HopRow[];
  predictGate?: PredictGateQuestion;
}

/* ── 11. EventLanes Config (SOC Telemetry: Zeek UID, SPL Pipeline, Attribution, Flowbits, Scans) ── */
export interface EventLaneRecord {
  id: string;
  lane: string;
  time: string;
  summary: string;
  correlationKey: string;
  fields: Record<string, string>;
  suspicious?: boolean;
}

export interface EventLanesConfig {
  primitive: 'event-lanes';
  mode: 'zeek-uid' | 'spl-pipeline' | 'attribution-chain' | 'scan-matrix' | 'flowbits';
  lanes: string[];
  records: EventLaneRecord[];
  splStages?: { pipe: string; rowsOut: number; preview: string[]; note: string }[];
  flowbitRules?: { id: string; name: string; action: string; description: string }[];
  scanMatrixModes?: {
    id: string;
    label: string;
    summary: string;
    hosts: string[];
    ports: string[];
    hits: string[]; // "host|port"
  }[];
  predictGate?: PredictGateQuestion;
}

export type TopicWidgetConfig =
  | BitStripConfig
  | ByteMapConfig
  | SequenceLadderConfig
  | StateMachineConfig
  | TableWalkerConfig
  | RuleFunnelConfig
  | LinkFailGraphConfig
  | SplitCompareConfig
  | SliderGaugeConfig
  | HopDiffTableConfig
  | EventLanesConfig;

export interface CuratedTopicSpec {
  id: string;
  chapterId: string;
  sectionTokens: string[];
  title: string;
  objective: string;
  difficulty: 'Learn' | 'Explore' | 'Analyst';
  primitive: VisualizerPrimitive;
  anchorRule?: string;
}

/* ── 12. Recall & Spaced Learning Types ── */
export type RecallConfidence = 'guess' | 'somewhat' | 'sure';
export type RecallRating = 'got_it' | 'shaky' | 'forgot';

export interface LeitnerCardState {
  id: string;
  chapterId: string;
  title: string;
  prompt: string;
  answer: string;
  box: 1 | 2 | 3 | 4;
  nextDueIso: string;
  lastReviewedIso: string;
  correctStreak: number;
}

export interface MistakeBankEntry {
  id: string;
  chapterId: string;
  topicTitle: string;
  prompt: string;
  yourWrongAnswer: string;
  correctAnswer: string;
  why: string;
  createdAtIso: string;
  resolved?: boolean;
}

export interface RecallVaultState {
  cards: Record<string, LeitnerCardState>;
  mistakes: MistakeBankEntry[];
}

export interface ConfusePairItem {
  id: string;
  chapterId: string;
  title: string;
  leftName: string;
  rightName: string;
  discriminatorQuestion: string;
  rows: { label: string; left: string; right: string }[];
  chips: { label: string; belongsTo: 'left' | 'right' }[];
}

export interface SpotBugDrill {
  id: string;
  chapterId: string;
  title: string;
  prompt: string;
  lines: { num: number; text: string; isBug?: boolean }[];
  why: string;
  fixLine: string;
}
