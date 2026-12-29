export type ExplorerKind = 'packet' | 'system' | 'memory' | 'english';

export type ExplorerTone = 'blue' | 'green' | 'amber' | 'purple' | 'teal' | 'rose';

export type ExplorerNodeKind =
  | 'client'
  | 'switch'
  | 'router'
  | 'firewall'
  | 'dns'
  | 'server'
  | 'cloud'
  | 'attacker'
  | 'kernel'
  | 'disk'
  | 'memory'
  | 'speaker';

export interface ExplorerNode {
  id: string;
  label: string;
  sublabel?: string;
  kind: ExplorerNodeKind;
  /** SVG coordinate in 0..800 space */
  x: number;
  /** SVG coordinate in 0..380 space */
  y: number;
}

export interface ExplorerLink {
  from: string;
  to: string;
  dashed?: boolean;
}

export interface ExplorerStepCallout {
  badge: string;
  route: string;
  summary: string;
  metrics?: { label: string; value: string }[];
}

export interface ExplorerStep {
  stepNo: number;
  title: string;
  subtitle: string;
  detail: string;
  samjho: string;
  highlightNodes: string[];
  activeLink?: {
    from: string;
    to: string;
    label?: string;
    encrypted?: boolean;
    attack?: boolean;
  };
  callout?: ExplorerStepCallout;
  /** Row numbers (`no`) in traceRows revealed / active up to this step */
  activeRowNo?: number;
}

export interface ExplorerInspectorLayer {
  name: string;
  bytes: number;
  color: ExplorerTone;
}

export interface ExplorerInspectorField {
  layer: string;
  name: string;
  value: string;
  note: string;
  isExample?: boolean;
}

export interface ExplorerTraceRow {
  no: number;
  time: string;
  source: string;
  destination: string;
  protocol: string;
  tone: ExplorerTone;
  info: string;
  size: string;
  inspector?: {
    summary: string;
    layers: ExplorerInspectorLayer[];
    fields: ExplorerInspectorField[];
    hexDump?: string[];
  };
}

export interface MemorySnapshot {
  stack: { name: string; val: string; addr?: string }[];
  heap?: { addr: string; val: string; status: string }[];
  activeLine?: number;
}

export interface EnglishComicSnapshot {
  hindiThought: string;
  slots: { role: string; text: string }[];
  mistake?: string;
  natural: string;
  speakerLine?: string;
}

export interface ExplorerInteractiveMode {
  id: string;
  label: string;
  status: 'healthy' | 'fault' | 'compare';
  badge?: string;
  summary: string;
  samjho?: string;
  highlightNodes?: string[];
  brokenLinks?: { from: string; to: string; label?: string }[];
  activeLinks?: { from: string; to: string; label?: string; encrypted?: boolean; attack?: boolean }[];
}

export interface ExplorerCompareMatrix {
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface ExplorerScenario {
  id: string;
  tabLabel: string;
  isMixed?: boolean;
  isImportant?: boolean;
  matchKeywords?: string[];
  kind: ExplorerKind;
  acronym: string;
  fullName: string;
  layerBadge?: string;
  osiLayer?: number;
  overview: string;
  specs: { label: string; value: string }[];
  colorKey: { label: string; tone: ExplorerTone }[];
  nodes: ExplorerNode[];
  links: ExplorerLink[];
  steps: ExplorerStep[];
  traceRows: ExplorerTraceRow[];
  compareMatrix?: ExplorerCompareMatrix;
  interactiveModes?: ExplorerInteractiveMode[];
  codeLines?: string[];
  memorySnapshots?: Record<number, MemorySnapshot>;
  englishCards?: Record<number, EnglishComicSnapshot>;
}

export interface ChapterVisualizerPack {
  chapterId: string;
  scenarios: ExplorerScenario[];
}
