import {
  Activity,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Eye,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  Lightbulb,
  Lock,
  Maximize2,
  MessageSquare,
  Minimize2,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Server,
  Shield,
  ShieldAlert,
  SkipForward,
  Wifi,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type {
  ExplorerNode,
  ExplorerNodeKind,
  ExplorerScenario,
  ExplorerTone,
  ExplorerTraceRow,
} from '../../types/visualExplorer';

interface ChapterVisualExplorerProps {
  chapterCode: string;
  chapterTitle: string;
  scenarios: ExplorerScenario[];
  initialScenarioId?: string;
  embedded?: boolean;
  onCloseEmbedded?: () => void;
}

const TONE_BADGE: Record<ExplorerTone, string> = {
  blue: 'bg-blue-500 text-white',
  green: 'bg-emerald-500 text-slate-950',
  amber: 'bg-amber-400 text-slate-950',
  purple: 'bg-violet-500 text-white',
  teal: 'bg-teal-400 text-slate-950',
  rose: 'bg-rose-500 text-white',
};

const TONE_DOT: Record<ExplorerTone, string> = {
  blue: 'bg-blue-500',
  green: 'bg-emerald-500',
  amber: 'bg-amber-400',
  purple: 'bg-violet-500',
  teal: 'bg-teal-400',
  rose: 'bg-rose-500',
};

const TONE_BAR: Record<ExplorerTone, string> = {
  blue: 'bg-blue-500',
  green: 'bg-emerald-500',
  amber: 'bg-amber-400',
  purple: 'bg-violet-500',
  teal: 'bg-teal-400',
  rose: 'bg-rose-500',
};

function NodeGlyph({ kind, active, isAttack }: { kind: ExplorerNodeKind; active: boolean; isAttack?: boolean }) {
  const cls = `h-5 w-5 ${
    isAttack
      ? 'text-rose-400'
      : active
      ? 'text-blue-400'
      : 'text-slate-400'
  }`;
  switch (kind) {
    case 'client':
      return <Monitor className={cls} />;
    case 'switch':
      return <GitBranch className={cls} />;
    case 'router':
      return <Wifi className={cls} />;
    case 'firewall':
      return <Shield className={cls} />;
    case 'dns':
      return <Activity className={cls} />;
    case 'server':
      return <Server className={cls} />;
    case 'cloud':
      return <Globe className={cls} />;
    case 'attacker':
      return <ShieldAlert className="h-5 w-5 text-rose-400" />;
    case 'kernel':
      return <Cpu className={cls} />;
    case 'disk':
      return <HardDrive className={cls} />;
    case 'memory':
      return <Layers className={cls} />;
    case 'speaker':
      return <MessageSquare className={cls} />;
  }
}

export function ChapterVisualExplorer({
  chapterCode,
  chapterTitle,
  scenarios,
  initialScenarioId,
  embedded = false,
  onCloseEmbedded,
}: ChapterVisualExplorerProps) {
  const resolveIdx = (id?: string) => {
    if (!id) return 0;
    const found = scenarios.findIndex((s) => s.id === id);
    return found >= 0 ? found : 0;
  };
  const [scenarioIdx, setScenarioIdx] = useState(() => resolveIdx(initialScenarioId));
  const [currentStep, setCurrentStep] = useState(0); // 0 = Overview, 1..N = Steps
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5 | 2>(1);
  const [canvasMode, setCanvasMode] = useState<'flow' | 'sequence'>('flow');
  const [inspectedRowNo, setInspectedRowNo] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [activeModeId, setActiveModeId] = useState<string | null>(null);

  const scenario = scenarios[Math.min(scenarioIdx, Math.max(0, scenarios.length - 1))] ?? scenarios[0];
  const totalSteps = scenario?.steps.length ?? 0;
  const activeInteractiveMode =
    scenario?.interactiveModes?.find((m) => m.id === activeModeId) ?? null;

  useEffect(() => {
    if (!initialScenarioId) return;
    const idx = scenarios.findIndex((s) => s.id === initialScenarioId);
    if (idx >= 0) setScenarioIdx(idx);
  }, [initialScenarioId, scenarios]);

  // Reset playback state when switching scenarios or chapters
  useEffect(() => {
    setCurrentStep(0);
    setPlaying(false);
    setInspectedRowNo(null);
    setCanvasMode('flow');
    setActiveModeId(null);
  }, [scenario?.id]);

  useEffect(() => {
    setScenarioIdx(resolveIdx(initialScenarioId));
    setCurrentStep(0);
    setPlaying(false);
    setInspectedRowNo(null);
    setActiveModeId(null);
  }, [chapterCode]);

  // Auto-play timer
  useEffect(() => {
    if (!playing || !scenario) return;
    const ms = Math.round(1800 / speed);
    const id = window.setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= scenario.steps.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [playing, speed, scenario]);

  if (!scenario) return null;

  const activeStepObj =
    currentStep >= 1 && currentStep <= totalSteps ? scenario.steps[currentStep - 1] : null;
  const isComplete = currentStep >= totalSteps && totalSteps > 0;

  const visibleTraceRows: ExplorerTraceRow[] = useMemo(() => {
    if (currentStep === 0) return scenario.traceRows;
    const maxRow = activeStepObj?.activeRowNo ?? currentStep;
    return scenario.traceRows.filter((r) => r.no <= maxRow);
  }, [scenario.traceRows, currentStep, activeStepObj]);

  const inspectedRow = useMemo(
    () =>
      inspectedRowNo !== null
        ? scenario.traceRows.find((r) => r.no === inspectedRowNo) ?? null
        : null,
    [scenario.traceRows, inspectedRowNo]
  );

  const handlePlayPause = () => {
    setActiveModeId(null);
    if (currentStep >= totalSteps) {
      setCurrentStep(1);
      setPlaying(true);
      return;
    }
    if (currentStep === 0) {
      setCurrentStep(1);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  };

  const handleStepForward = () => {
    setPlaying(false);
    setActiveModeId(null);
    setCurrentStep((s) => Math.min(totalSteps, s + 1));
  };

  const handleStepBack = () => {
    setPlaying(false);
    setActiveModeId(null);
    setCurrentStep((s) => Math.max(0, s - 1));
  };

  const handleReset = () => {
    setPlaying(false);
    setActiveModeId(null);
    setCurrentStep(0);
    setInspectedRowNo(null);
  };

  const renderNodeLookup = (id: string): ExplorerNode | undefined =>
    scenario.nodes.find((n) => n.id === id);

  const memorySnap =
    scenario.kind === 'memory' && scenario.memorySnapshots
      ? scenario.memorySnapshots[currentStep] ?? scenario.memorySnapshots[1]
      : undefined;

  const englishSnap =
    scenario.kind === 'english' && scenario.englishCards
      ? scenario.englishCards[currentStep] ?? scenario.englishCards[1]
      : undefined;

  return (
    <div
      data-testid="chapter-visual-explorer"
      className={`${
        expanded
          ? 'fixed inset-3 z-50 flex flex-col shadow-2xl'
          : 'flex flex-col'
      } overflow-hidden rounded-xl border border-zinc-800 bg-[#0b1020] text-slate-100`}
    >
      {/* Top Scenario & Layer Strip */}
      <div
        title={chapterTitle}
        className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-[#090d1a] px-3.5 py-2.5"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <Eye className="h-3.5 w-3.5 text-blue-400" />
            {embedded ? `${chapterCode} • ${scenario.fullName}` : `${chapterCode} Visuals:`}
          </span>
          {!embedded && scenarios.length > 1 && scenarios.map((sc, idx) => {
            const active = idx === scenarioIdx;
            return (
              <button
                key={sc.id}
                type="button"
                data-testid={`explorer-topic-pill-${idx}`}
                onClick={() => setScenarioIdx(idx)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                  active
                    ? 'border-blue-500 bg-blue-600 font-semibold text-white'
                    : sc.isMixed
                    ? 'border-amber-500/35 bg-amber-500/10 text-amber-200 hover:border-amber-400'
                    : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                {sc.isMixed && <Layers className="h-3 w-3" />}
                <span>{sc.tabLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {scenario.osiLayer ? (
            <div
              className="hidden sm:flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-950/70 px-2 py-1"
              title={`Active OSI Layer: L${scenario.osiLayer}`}
            >
              <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
                OSI
              </span>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5, 6, 7].map((l) => (
                  <span
                    key={l}
                    className={`flex h-4 w-4 items-center justify-center rounded-[3px] font-mono text-[9px] font-bold ${
                      scenario.osiLayer === l
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-900 text-slate-500'
                    }`}
                  >
                    {l}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            scenario.layerBadge && (
              <span className="hidden sm:inline-flex rounded border border-slate-800 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                {scenario.layerBadge}
              </span>
            )
          )}

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            title={expanded ? 'Exit Expanded View' : 'Expand Visual Explorer'}
            className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600 hover:text-white"
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{expanded ? 'Exit' : 'Expand'}</span>
          </button>

          {embedded && onCloseEmbedded && !expanded && (
            <button
              type="button"
              onClick={onCloseEmbedded}
              title="Close Inline Visual"
              aria-label="Close Inline Visual"
              className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:border-rose-500/50 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main 3-Column Stage (Left Timeline | Center Diagram + Inspector | Right Details) */}
      <div className="grid min-h-[380px] flex-1 grid-cols-1 lg:grid-cols-[245px_1fr_285px]">
        {/* ZONE 1: Left Vertical Step Timeline */}
        <div className="border-b border-slate-800/90 bg-[#0a0f1d] p-3 lg:border-b-0 lg:border-r">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {scenario.acronym} • STEPS
            </span>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setActiveModeId(null);
                setCurrentStep(0);
              }}
              className={`rounded px-1.5 py-0.5 font-mono text-[10px] transition ${
                currentStep === 0
                  ? 'bg-blue-600/25 text-blue-300'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Overview
            </button>
          </div>

          <div className="relative space-y-1.5">
            {scenario.steps.map((st) => {
              const done = currentStep > st.stepNo;
              const active = currentStep === st.stepNo;
              return (
                <button
                  key={st.stepNo}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setActiveModeId(null);
                    setCurrentStep(st.stepNo);
                    if (st.activeRowNo) {
                      setInspectedRowNo(null);
                    }
                  }}
                  className={`relative flex w-full items-start gap-2.5 rounded-lg border p-2 text-left transition ${
                    active
                      ? 'border-blue-500/70 bg-blue-600/15 text-white'
                      : done
                      ? 'border-emerald-500/25 bg-emerald-500/[0.05] text-slate-200 hover:border-emerald-500/40'
                      : 'border-slate-800/70 bg-slate-900/35 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                      done
                        ? 'bg-emerald-500 text-slate-950'
                        : active
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-700 bg-slate-950 text-slate-400'
                    }`}
                  >
                    {done ? <Check className="h-3 w-3 stroke-[3]" /> : st.stepNo}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-[10px] font-bold uppercase tracking-wide">
                      {st.title}
                    </div>
                    <div className="line-clamp-1 text-[11px] text-slate-400">{st.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ZONE 2: Center Interactive Canvas + Inline Packet/Field Inspector */}
        <div className="explorer-canvas relative flex min-h-[340px] flex-col overflow-hidden bg-[#0b1020]">
          {/* Floating FLOW | SEQUENCE switcher */}
          <div className="z-10 flex items-center justify-between px-3.5 pt-3">
            <div className="inline-flex rounded-lg border border-slate-800 bg-[#090d1a]/90 p-0.5 text-[10px] font-mono font-semibold">
              <button
                type="button"
                onClick={() => setCanvasMode('flow')}
                className={`rounded-md px-2.5 py-1 transition ${
                  canvasMode === 'flow'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {scenario.kind === 'packet'
                  ? 'NETWORK'
                  : scenario.kind === 'system'
                  ? 'SYSTEM FLOW'
                  : scenario.kind === 'memory'
                  ? 'CODE & MEMORY'
                  : 'COMIC & SLOTS'}
              </button>
              <button
                type="button"
                onClick={() => setCanvasMode('sequence')}
                className={`rounded-md px-2.5 py-1 transition ${
                  canvasMode === 'sequence'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                SEQUENCE
              </button>
            </div>

            {activeInteractiveMode ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                  activeInteractiveMode.status === 'fault'
                    ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                    : activeInteractiveMode.status === 'compare'
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                    : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                }`}
              >
                {activeInteractiveMode.badge || activeInteractiveMode.label}
              </span>
            ) : activeStepObj?.activeLink ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                  activeStepObj.activeLink.attack
                    ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                    : activeStepObj.activeLink.encrypted
                    ? 'border-teal-500/50 bg-teal-500/15 text-teal-300'
                    : 'border-blue-500/40 bg-blue-500/15 text-blue-200'
                }`}
              >
                {activeStepObj.activeLink.encrypted && <Lock className="h-3 w-3" />}
                {activeStepObj.activeLink.attack && <ShieldAlert className="h-3 w-3" />}
                {activeStepObj.activeLink.label || 'Active Hop'}
              </span>
            ) : null}
          </div>

          {/* Interactive Fault / State Sandbox Strip */}
          {scenario.interactiveModes && scenario.interactiveModes.length > 0 && (
            <div className="z-10 mx-3.5 mt-2 flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-800 bg-[#090d1a]/90 px-2.5 py-1.5">
              <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                SIMULATE:
              </span>
              <button
                type="button"
                onClick={() => setActiveModeId(null)}
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-medium transition ${
                  activeModeId === null
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-300 hover:text-white'
                }`}
              >
                Step Trace
              </button>
              {scenario.interactiveModes.map((m) => {
                const selectedMode = activeModeId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`explorer-mode-${m.id}`}
                    onClick={() => {
                      setPlaying(false);
                      setActiveModeId(m.id);
                    }}
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] font-medium transition ${
                      selectedMode
                        ? m.status === 'fault'
                          ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                          : m.status === 'compare'
                          ? 'border-amber-500 bg-amber-500/20 text-amber-200'
                          : 'border-emerald-500 bg-emerald-500/20 text-emerald-200'
                        : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Canvas Body: FLOW vs SEQUENCE */}
          <div className="relative flex-1 p-3">
            {canvasMode === 'flow' ? (
              <div className="flex h-full flex-col gap-3">
                {/* Topology / Node Graph */}
                <svg
                  viewBox="0 0 800 340"
                  className="w-full flex-1 select-none"
                  aria-label={`${scenario.fullName} interactive diagram`}
                >
                  <defs>
                    <pattern
                      id={`iso-grid-${scenario.id}`}
                      width="36"
                      height="36"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 36 0 L 0 0 0 36"
                        fill="none"
                        stroke="rgba(148,163,184,0.08)"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="800" height="340" fill={`url(#iso-grid-${scenario.id})`} />

                  {/* Links */}
                  {scenario.links.map((lnk, idx) => {
                    const a = renderNodeLookup(lnk.from);
                    const b = renderNodeLookup(lnk.to);
                    if (!a || !b) return null;

                    const brokenMatch = activeInteractiveMode?.brokenLinks?.find(
                      (bl) =>
                        (bl.from === a.id && bl.to === b.id) ||
                        (bl.from === b.id && bl.to === a.id)
                    );
                    const modeActiveMatch = activeInteractiveMode?.activeLinks?.find(
                      (al) =>
                        (al.from === a.id && al.to === b.id) ||
                        (al.from === b.id && al.to === a.id)
                    );

                    const isActiveLink = activeInteractiveMode
                      ? Boolean(modeActiveMatch)
                      : Boolean(
                          activeStepObj?.activeLink &&
                            ((activeStepObj.activeLink.from === a.id &&
                              activeStepObj.activeLink.to === b.id) ||
                              (activeStepObj.activeLink.from === b.id &&
                                activeStepObj.activeLink.to === a.id))
                        );

                    const linkMeta = modeActiveMatch ?? (!activeInteractiveMode ? activeStepObj?.activeLink : undefined);

                    const strokeColor = brokenMatch
                      ? '#ef4444'
                      : isActiveLink
                      ? linkMeta?.attack
                        ? '#f43f5e'
                        : linkMeta?.encrypted
                        ? '#14b8a6'
                        : '#3b82f6'
                      : 'rgba(148, 163, 184, 0.28)';

                    return (
                      <g key={`${lnk.from}-${lnk.to}-${idx}`}>
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={strokeColor}
                          strokeWidth={brokenMatch || isActiveLink ? 2.8 : 1.6}
                          strokeDasharray={brokenMatch ? '4 4' : lnk.dashed || isActiveLink ? '6 5' : undefined}
                          className={isActiveLink && !brokenMatch ? 'animate-packet-dash' : undefined}
                        />
                        {brokenMatch && (
                          <g transform={`translate(${(a.x + b.x) / 2}, ${(a.y + b.y) / 2})`}>
                            <circle r="10" fill="#450a0a" stroke="#ef4444" strokeWidth="1.8" />
                            <text x="0" y="3.5" textAnchor="middle" fill="#fecaca" fontSize="11" fontWeight="700" fontFamily="monospace">
                              ✕
                            </text>
                            {brokenMatch.label && (
                              <g transform="translate(0, -20)">
                                <rect x="-58" y="-10" width="116" height="18" rx="5" fill="#1f0808" stroke="#ef4444" strokeWidth="1.1" />
                                <text x="0" y="2.5" textAnchor="middle" fill="#fecaca" fontSize="9" fontFamily="monospace" fontWeight="700">
                                  {brokenMatch.label.slice(0, 20)}
                                </text>
                              </g>
                            )}
                          </g>
                        )}
                        {!brokenMatch && isActiveLink && linkMeta && (
                          <g>
                            <circle cx={(a.x + b.x) / 2} cy={(a.y + b.y) / 2} r="5" fill={strokeColor} />
                            {linkMeta.label && (
                              <g transform={`translate(${(a.x + b.x) / 2}, ${(a.y + b.y) / 2 - 18})`}>
                                <rect
                                  x="-64"
                                  y="-11"
                                  width="128"
                                  height="20"
                                  rx="6"
                                  fill="#090d1a"
                                  stroke={strokeColor}
                                  strokeWidth="1.2"
                                />
                                <text
                                  x="0"
                                  y="3"
                                  textAnchor="middle"
                                  fill="#f8fafc"
                                  fontSize="9.5"
                                  fontFamily="monospace"
                                  fontWeight="700"
                                >
                                  {linkMeta.label.slice(0, 22)}
                                </text>
                              </g>
                            )}
                          </g>
                        )}
                      </g>
                    );
                  })}

                  {/* Nodes */}
                  {scenario.nodes.map((n) => {
                    const isActive = activeInteractiveMode?.highlightNodes
                      ? activeInteractiveMode.highlightNodes.includes(n.id)
                      : activeStepObj?.highlightNodes.includes(n.id) ?? false;
                    const isAttackNode = n.kind === 'attacker';
                    return (
                      <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                        <rect
                          x="-58"
                          y="-34"
                          width="116"
                          height="68"
                          rx="11"
                          fill={isActive ? '#111b36' : '#0d1324'}
                          stroke={
                            isAttackNode
                              ? '#f43f5e'
                              : isActive
                              ? '#3b82f6'
                              : 'rgba(148,163,184,0.28)'
                          }
                          strokeWidth={isActive ? 2.2 : 1.3}
                        />
                        <foreignObject x="-12" y="-26" width="24" height="24">
                          <div className="flex h-full w-full items-center justify-center">
                            <NodeGlyph kind={n.kind} active={isActive} isAttack={isAttackNode} />
                          </div>
                        </foreignObject>
                        <text
                          x="0"
                          y="10"
                          textAnchor="middle"
                          fill="#f8fafc"
                          fontSize="11"
                          fontWeight="700"
                          fontFamily="sans-serif"
                        >
                          {n.label}
                        </text>
                        {n.sublabel && (
                          <text
                            x="0"
                            y="24"
                            textAnchor="middle"
                            fill="#94a3b8"
                            fontSize="9"
                            fontFamily="monospace"
                          >
                            {n.sublabel}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>

                {/* Optional Side-by-Side Comparison Matrix */}
                {scenario.compareMatrix && scenario.compareMatrix.rows.length > 0 && (
                  <div className="rounded-lg border border-slate-800 bg-[#090d1a] p-2.5 text-[11px]">
                    {scenario.compareMatrix.title && (
                      <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {scenario.compareMatrix.title}
                      </div>
                    )}
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left">
                        <thead>
                          <tr className="border-b border-slate-800 font-mono text-[10px] text-slate-400">
                            {scenario.compareMatrix.headers.map((h) => (
                              <th key={h} className="px-2 py-1">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70 text-slate-200">
                          {scenario.compareMatrix.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-900/50">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-2 py-1 ${
                                    cIdx === 0 ? 'font-mono font-semibold text-blue-300' : ''
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Optional Memory/Code Live State Strip */}
                {memorySnap && scenario.codeLines && (
                  <div className="grid gap-2.5 rounded-lg border border-slate-800 bg-[#090d1a]/95 p-3 text-[11px] sm:grid-cols-2">
                    <div className="space-y-0.5 font-mono">
                      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Execution Line
                      </div>
                      {scenario.codeLines.map((ln, idx) => {
                        const isLine = memorySnap.activeLine === idx + 1;
                        return (
                          <div
                            key={idx}
                            className={`rounded px-2 py-0.5 ${
                              isLine ? 'bg-blue-600/25 text-white font-semibold' : 'text-slate-400'
                            }`}
                          >
                            <span className="mr-2 text-slate-600">{idx + 1}</span>
                            {ln}
                          </div>
                        );
                      })}
                    </div>
                    <div className="space-y-1.5 font-mono">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Stack / State Snapshot
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {memorySnap.stack.map((v, idx) => (
                          <div
                            key={idx}
                            className="rounded border border-slate-800 bg-slate-950 px-2 py-1"
                          >
                            <div className="text-[9px] text-slate-500">{v.name}</div>
                            <div className="font-bold text-emerald-300">{v.val}</div>
                          </div>
                        ))}
                      </div>
                      {memorySnap.heap && memorySnap.heap.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {memorySnap.heap.map((h, i) => (
                            <span
                              key={i}
                              className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-200"
                            >
                              {h.addr}: {h.val} ({h.status})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Optional English Comic + Slot Strip */}
                {englishSnap && (
                  <div className="space-y-2 rounded-lg border border-slate-800 bg-[#090d1a]/95 p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Hindi Thought: “{englishSnap.hindiThought}”
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {englishSnap.slots.map((sl, i) => (
                        <div
                          key={i}
                          className="rounded-md border border-blue-500/35 bg-blue-600/15 px-2.5 py-1"
                        >
                          <div className="font-mono text-[9px] uppercase text-blue-300">
                            {sl.role}
                          </div>
                          <div className="font-semibold text-white">{sl.text}</div>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px]">
                      {englishSnap.mistake && (
                        <span className="rounded border border-rose-500/35 bg-rose-500/10 px-2 py-0.5 text-rose-300">
                          ❌ Avoid: {englishSnap.mistake}
                        </span>
                      )}
                      <span className="rounded border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                        ✅ Natural: {englishSnap.natural}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* SEQUENCE DIAGRAM VIEW (Sloped Latency Arrows across Lifelines) */
              <div className="h-full overflow-auto rounded-lg border border-slate-800/80 bg-[#090d1a]/80 p-3">
                <div
                  className="grid gap-2 border-b border-slate-800 pb-2 text-center font-mono text-[10px] font-bold text-slate-300"
                  style={{
                    gridTemplateColumns: `repeat(${Math.max(2, scenario.nodes.length)}, minmax(90px, 1fr))`,
                  }}
                >
                  {scenario.nodes.map((n) => (
                    <div key={n.id} className="truncate rounded bg-slate-900 px-1.5 py-1">
                      {n.label}
                    </div>
                  ))}
                </div>
                <div className="mt-2 space-y-2">
                  {scenario.traceRows.map((row) => {
                    const visible = currentStep === 0 || row.no <= (activeStepObj?.activeRowNo ?? currentStep);
                    const isActive =
                      activeStepObj?.activeRowNo === row.no || inspectedRowNo === row.no;
                    return (
                      <button
                        key={row.no}
                        type="button"
                        onClick={() => {
                          setInspectedRowNo(row.no);
                          const matchStep = scenario.steps.find((s) => s.activeRowNo === row.no);
                          if (matchStep) setCurrentStep(matchStep.stepNo);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left text-[11px] transition ${
                          !visible
                            ? 'opacity-30 border-slate-800/40 bg-slate-950/30'
                            : isActive
                            ? 'border-blue-500 bg-blue-600/20 text-white'
                            : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-bold ${TONE_BADGE[row.tone]}`}
                          >
                            {row.no}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">{row.time}</span>
                          <span className="truncate font-semibold">
                            {row.source} ↘ {row.destination}
                          </span>
                        </span>
                        <span className="truncate font-mono text-[10px] text-slate-300">
                          {row.info}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* INLINE PACKET / FIELD INSPECTOR OVERLAY */}
            {inspectedRow && inspectedRow.inspector && (
              <div
                data-testid="explorer-packet-inspector"
                className="absolute inset-3 z-20 flex flex-col overflow-hidden rounded-xl border border-blue-500/40 bg-[#090d1a] shadow-2xl"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-4 py-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${TONE_BADGE[inspectedRow.tone]}`}
                    >
                      {inspectedRow.no}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-white">
                        {inspectedRow.protocol} • {inspectedRow.info}
                      </div>
                      <div className="truncate font-mono text-[10px] text-slate-400">
                        {inspectedRow.time} • {inspectedRow.source} → {inspectedRow.destination} •{' '}
                        {inspectedRow.size}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={inspectedRow.no <= 1}
                      onClick={() => setInspectedRowNo((n) => (n && n > 1 ? n - 1 : n))}
                      className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white disabled:opacity-35"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={inspectedRow.no >= scenario.traceRows.length}
                      onClick={() =>
                        setInspectedRowNo((n) =>
                          n && n < scenario.traceRows.length ? n + 1 : n
                        )
                      }
                      className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white disabled:opacity-35"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectedRowNo(null)}
                      aria-label="Close Inspector"
                      className="ml-1 rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  <p className="text-xs text-slate-300">{inspectedRow.inspector.summary}</p>

                  {/* Proportional Byte / Layer Bar */}
                  {inspectedRow.inspector.layers.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
                        {inspectedRow.inspector.layers.map((ly, i) => (
                          <div
                            key={i}
                            className={`${TONE_BAR[ly.color]} h-full border-r border-[#090d1a] last:border-r-0`}
                            style={{ flexGrow: Math.max(1, ly.bytes) }}
                            title={`${ly.name}: ${ly.bytes} B`}
                          />
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-3 font-mono text-[10px]">
                        {inspectedRow.inspector.layers.map((ly, i) => (
                          <span key={i} className="inline-flex items-center gap-1 text-slate-300">
                            <span className={`h-2 w-2 rounded-full ${TONE_DOT[ly.color]}`} />
                            {ly.name} <span className="text-slate-500">{ly.bytes}B</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Field Decoder + Optional Hex/ASCII Dump */}
                  <div
                    className={`grid gap-3 ${
                      inspectedRow.inspector.hexDump?.length ? 'md:grid-cols-2' : ''
                    }`}
                  >
                    <div className="space-y-1.5">
                      {inspectedRow.inspector.fields.map((f, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-slate-800 bg-slate-950/90 px-3 py-2 text-[11px]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-semibold text-blue-300">
                              {f.layer} • {f.name}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono text-white">
                              {f.value}
                              {f.isExample && (
                                <span className="rounded bg-amber-500/20 px-1 py-0.5 text-[8px] font-bold text-amber-300">
                                  E.G.
                                </span>
                              )}
                            </span>
                          </div>
                          <p className="mt-0.5 text-slate-400">{f.note}</p>
                        </div>
                      ))}
                    </div>

                    {inspectedRow.inspector.hexDump && inspectedRow.inspector.hexDump.length > 0 && (
                      <div className="rounded-lg border border-slate-800 bg-[#050811] p-3 font-mono text-[10px] leading-relaxed text-blue-300 overflow-x-auto">
                        <div className="mb-1.5 text-[9px] uppercase tracking-wider text-slate-500">
                          FRAME BYTES (HEX • ASCII)
                        </div>
                        {inspectedRow.inspector.hexDump.map((line, i) => (
                          <div key={i} className="whitespace-pre">
                            {line}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ZONE 3: Right Concept Overview / Step Details Panel */}
        <div className="flex flex-col justify-between border-t border-slate-800/90 bg-[#0a0f1d] p-4 lg:border-l lg:border-t-0">
          {activeInteractiveMode ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  SIMULATION MODE
                </span>
                <span
                  className={`rounded px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                    activeInteractiveMode.status === 'fault'
                      ? 'bg-rose-500/20 text-rose-300'
                      : activeInteractiveMode.status === 'compare'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  {activeInteractiveMode.status}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-white">
                  {activeInteractiveMode.label}
                </h3>
                {activeInteractiveMode.badge && (
                  <p className="font-mono text-[10px] text-slate-400">{activeInteractiveMode.badge}</p>
                )}
              </div>
              <p className="text-xs leading-relaxed text-slate-200">{activeInteractiveMode.summary}</p>
              {activeInteractiveMode.samjho && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11px] text-amber-100">
                  <div className="mb-1 flex items-center gap-1 font-bold text-amber-300">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Samjho (Hinglish)
                  </div>
                  <p className="leading-relaxed">{activeInteractiveMode.samjho}</p>
                </div>
              )}
            </div>
          ) : currentStep === 0 ? (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  CONCEPT OVERVIEW
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                  ● ACTIVE
                </span>
              </div>
              <div>
                <h3 className="text-xl font-extrabold tracking-tight text-white">
                  {scenario.acronym}
                </h3>
                <p className="text-xs text-slate-400">{scenario.fullName}</p>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">{scenario.overview}</p>
              <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-slate-950/60 text-[11px]">
                {scenario.specs.map((sp) => (
                  <div key={sp.label} className="grid grid-cols-[105px_1fr] gap-2 px-3 py-1.5">
                    <span className="font-mono text-[10px] uppercase text-slate-500">
                      {sp.label}
                    </span>
                    <span className="font-medium text-slate-200">{sp.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : activeStepObj ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setCurrentStep(0);
                  }}
                  className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-slate-400 hover:text-white"
                >
                  <ChevronLeft className="h-3 w-3" />
                  OVERVIEW
                </button>
                <span className="font-mono text-[10px] font-bold text-blue-400">
                  STEP {currentStep} OF {totalSteps}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-white">
                  {activeStepObj.title}
                </h3>
                <p className="text-[11px] text-slate-400">{activeStepObj.subtitle}</p>
              </div>

              <p className="text-xs leading-relaxed text-slate-200">{activeStepObj.detail}</p>

              {activeStepObj.callout && (
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-2.5 text-[11px] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-amber-400 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-950">
                      {activeStepObj.callout.badge}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 truncate">
                      {activeStepObj.callout.route}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-200">
                    {activeStepObj.callout.summary}
                  </div>
                  {activeStepObj.callout.metrics && (
                    <div className="grid grid-cols-2 gap-1.5 border-t border-slate-800 pt-1.5">
                      {activeStepObj.callout.metrics.map((m) => (
                        <div key={m.label}>
                          <div className="font-mono text-[9px] uppercase text-slate-500">
                            {m.label}
                          </div>
                          <div className="font-mono text-[10px] text-slate-200">{m.value}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11px] text-amber-100">
                <div className="mb-1 flex items-center gap-1 font-bold text-amber-300">
                  <Lightbulb className="h-3.5 w-3.5" />
                  Samjho (Hinglish)
                </div>
                <p className="leading-relaxed">{activeStepObj.samjho}</p>
              </div>
            </div>
          ) : null}

          <div className="mt-3 border-t border-slate-800 pt-2.5 text-[10px] text-slate-500 flex items-center justify-between">
            <span>{isComplete ? 'Topic Complete!' : 'Tip: Click any row below to inspect'}</span>
            {isComplete && (
              <button
                type="button"
                onClick={handlePlayPause}
                className="font-mono font-bold text-blue-400 hover:text-blue-300"
              >
                REPLAY
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ZONE 4: Bottom PACKET / TRACE FLOW Table + Transport Controls */}
      <div className="border-t border-slate-800/90 bg-[#080c17]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-3.5 py-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-300">
              {scenario.kind === 'packet' ? 'PACKET FLOW' : 'TRACE FLOW'}
            </span>
            <div className="flex flex-wrap items-center gap-2.5 text-[10px] text-slate-400">
              {scenario.colorKey.map((ck) => (
                <span key={ck.label} className="inline-flex items-center gap-1">
                  <span className={`h-2 w-2 rounded-full ${TONE_DOT[ck.tone]}`} />
                  {ck.label}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <select
              aria-label="Playback Speed"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value) as 0.5 | 1 | 1.5 | 2)}
              className="rounded border border-slate-800 bg-slate-950 px-1.5 py-1 font-mono text-[10px] text-slate-300"
            >
              <option value={0.5}>0.5×</option>
              <option value={1}>1×</option>
              <option value={1.5}>1.5×</option>
              <option value={2}>2×</option>
            </select>

            <button
              type="button"
              onClick={handleStepBack}
              disabled={currentStep <= 0}
              aria-label="Previous Step"
              className="rounded border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:text-white disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              data-testid="explorer-play-btn"
              onClick={handlePlayPause}
              className="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1 font-mono text-[11px] font-bold text-white transition hover:bg-blue-500"
            >
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {playing ? 'PAUSE' : isComplete ? 'REPLAY' : 'PLAY'}
            </button>

            <button
              type="button"
              data-testid="explorer-step-btn"
              onClick={handleStepForward}
              disabled={currentStep >= totalSteps}
              className="inline-flex items-center gap-1 rounded border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-200 hover:text-white disabled:opacity-35"
            >
              <SkipForward className="h-3 w-3" />
              STEP
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset Explorer"
              title="Reset"
              className="rounded border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="max-h-44 overflow-y-auto">
          <table className="w-full border-collapse text-left font-mono text-[11px]">
            <thead className="sticky top-0 bg-[#0a0f1d] text-[9px] uppercase tracking-wider text-slate-500">
              <tr className="border-b border-slate-800/80">
                <th className="px-3 py-1.5">NO.</th>
                <th className="px-3 py-1.5">TIME</th>
                <th className="px-3 py-1.5">SOURCE</th>
                <th className="px-3 py-1.5">DESTINATION</th>
                <th className="px-3 py-1.5">PROTOCOL</th>
                <th className="px-3 py-1.5">INFO</th>
                <th className="px-3 py-1.5 text-right">SIZE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {visibleTraceRows.map((r) => {
                const isActive =
                  inspectedRowNo === r.no || activeStepObj?.activeRowNo === r.no;
                return (
                  <tr
                    key={r.no}
                    onClick={() => {
                      if (r.inspector) setInspectedRowNo(r.no);
                      const matching = scenario.steps.find((s) => s.activeRowNo === r.no);
                      if (matching) {
                        setPlaying(false);
                        setCurrentStep(matching.stepNo);
                      }
                    }}
                    className={`cursor-pointer transition ${
                      isActive
                        ? 'bg-blue-600/15 text-white'
                        : 'text-slate-300 hover:bg-slate-900/70'
                    }`}
                  >
                    <td className="px-3 py-1.5">
                      <span
                        className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold ${TONE_BADGE[r.tone]}`}
                      >
                        {r.no}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-slate-400">{r.time}</td>
                    <td className="px-3 py-1.5">{r.source}</td>
                    <td className="px-3 py-1.5">{r.destination}</td>
                    <td className="px-3 py-1.5 font-semibold">{r.protocol}</td>
                    <td className="px-3 py-1.5 text-slate-200">{r.info}</td>
                    <td className="px-3 py-1.5 text-right text-slate-400">{r.size}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
