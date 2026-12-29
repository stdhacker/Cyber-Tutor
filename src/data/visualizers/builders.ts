import type {
  EnglishComicSnapshot,
  ExplorerCompareMatrix,
  ExplorerInspectorField,
  ExplorerInspectorLayer,
  ExplorerInteractiveMode,
  ExplorerKind,
  ExplorerNode,
  ExplorerScenario,
  ExplorerStep,
  ExplorerTone,
  ExplorerTraceRow,
  MemorySnapshot,
} from '../../types/visualExplorer';

export const NET_CLIENT_SERVER_NODES: ExplorerNode[] = [
  { id: 'c', label: 'Client', sublabel: '192.168.1.10', kind: 'client', x: 120, y: 170 },
  { id: 'r', label: 'Router / Gateway', sublabel: '192.168.1.1', kind: 'router', x: 390, y: 170 },
  { id: 's', label: 'Server', sublabel: '203.0.113.10', kind: 'server', x: 670, y: 170 },
];

export const NET_SOC_NODES: ExplorerNode[] = [
  { id: 'atk', label: 'Source / Attacker', sublabel: '198.51.100.45', kind: 'attacker', x: 120, y: 120 },
  { id: 'fw', label: 'Sensor / Firewall', sublabel: 'IDS / Zeek / FW', kind: 'firewall', x: 395, y: 170 },
  { id: 'srv', label: 'Target Host', sublabel: '10.10.20.15', kind: 'server', x: 670, y: 120 },
  { id: 'siem', label: 'SOC SIEM', sublabel: 'Splunk / Alerts', kind: 'dns', x: 670, y: 260 },
];

export const SYS_HOST_NODES: ExplorerNode[] = [
  { id: 'u', label: 'User / Shell', sublabel: 'Process Input', kind: 'client', x: 125, y: 170 },
  { id: 'k', label: 'OS Kernel / Auth', sublabel: 'Policy Check', kind: 'kernel', x: 400, y: 170 },
  { id: 'd', label: 'System / Logs', sublabel: 'Audit & State', kind: 'disk', x: 670, y: 170 },
];

export const MEM_CODE_NODES: ExplorerNode[] = [
  { id: 'in', label: 'Code / Formula', sublabel: 'Source Line', kind: 'client', x: 125, y: 145 },
  { id: 'ex', label: 'Runtime / CPU', sublabel: 'Evaluate', kind: 'kernel', x: 400, y: 145 },
  { id: 'mem', label: 'RAM / Output', sublabel: 'State / Cell', kind: 'memory', x: 670, y: 145 },
];

export const ENG_STORY_NODES: ExplorerNode[] = [
  { id: 'hi', label: 'Hindi Thought', sublabel: 'Meaning', kind: 'speaker', x: 125, y: 145 },
  { id: 'gr', label: 'Structure Slot', sublabel: 'Grammar Rule', kind: 'memory', x: 400, y: 145 },
  { id: 'en', label: 'Natural English', sublabel: 'Spoken Output', kind: 'client', x: 670, y: 145 },
];

export interface CompactStepSpec {
  title: string;
  subtitle: string;
  detail: string;
  samjho: string;
  from: string;
  to: string;
  linkLabel?: string;
  encrypted?: boolean;
  attack?: boolean;
  proto: string;
  tone: ExplorerTone;
  size?: string;
  time?: string;
  inspector?: {
    summary: string;
    layers: ExplorerInspectorLayer[];
    fields: ExplorerInspectorField[];
    hexDump?: string[];
  };
}

export function buildScenario(cfg: {
  id: string;
  tabLabel: string;
  isMixed?: boolean;
  isImportant?: boolean;
  matchKeywords?: string[];
  kind: ExplorerKind;
  acronym: string;
  fullName: string;
  osiLayer?: number;
  layerBadge?: string;
  overview: string;
  specs: { label: string; value: string }[];
  nodes?: ExplorerNode[];
  links?: { from: string; to: string; dashed?: boolean }[];
  steps: CompactStepSpec[];
  compareMatrix?: ExplorerCompareMatrix;
  interactiveModes?: ExplorerInteractiveMode[];
  codeLines?: string[];
  memorySnapshots?: Record<number, MemorySnapshot>;
  englishCards?: Record<number, EnglishComicSnapshot>;
}): ExplorerScenario {
  const nodes =
    cfg.nodes ??
    (cfg.kind === 'packet'
      ? NET_CLIENT_SERVER_NODES
      : cfg.kind === 'system'
      ? SYS_HOST_NODES
      : cfg.kind === 'memory'
      ? MEM_CODE_NODES
      : ENG_STORY_NODES);

  const links =
    cfg.links ??
    nodes.slice(0, -1).map((n, i) => ({
      from: n.id,
      to: nodes[i + 1].id,
    }));

  const steps: ExplorerStep[] = cfg.steps.map((s, idx) => ({
    stepNo: idx + 1,
    title: s.title,
    subtitle: s.subtitle,
    detail: s.detail,
    samjho: s.samjho,
    highlightNodes: [s.from, s.to],
    activeLink: {
      from: s.from,
      to: s.to,
      label: s.linkLabel,
      encrypted: s.encrypted,
      attack: s.attack,
    },
    activeRowNo: idx + 1,
  }));

  const traceRows: ExplorerTraceRow[] = cfg.steps.map((s, idx) => {
    const srcNode = nodes.find((n) => n.id === s.from);
    const dstNode = nodes.find((n) => n.id === s.to);
    return {
      no: idx + 1,
      time: s.time ?? `0.0${idx * 14}`.slice(0, 5) + 's',
      source: srcNode?.label ?? s.from,
      destination: dstNode?.label ?? s.to,
      protocol: s.proto,
      tone: s.tone,
      info: s.subtitle,
      size: s.size ?? '64 B',
      inspector: s.inspector,
    };
  });

  const seenLabels = new Set<string>();
  const colorKey: { label: string; tone: ExplorerTone }[] = [];
  for (const s of cfg.steps) {
    if (!seenLabels.has(s.proto)) {
      seenLabels.add(s.proto);
      colorKey.push({ label: s.proto, tone: s.tone });
    }
  }

  return {
    id: cfg.id,
    tabLabel: cfg.tabLabel,
    isMixed: cfg.isMixed,
    isImportant: cfg.isImportant,
    matchKeywords: cfg.matchKeywords,
    kind: cfg.kind,
    acronym: cfg.acronym,
    fullName: cfg.fullName,
    osiLayer: cfg.osiLayer,
    layerBadge: cfg.layerBadge,
    overview: cfg.overview,
    specs: cfg.specs,
    colorKey,
    nodes,
    links,
    steps,
    traceRows,
    compareMatrix: cfg.compareMatrix,
    interactiveModes: cfg.interactiveModes,
    codeLines: cfg.codeLines,
    memorySnapshots: cfg.memorySnapshots,
    englishCards: cfg.englishCards,
  };
}
