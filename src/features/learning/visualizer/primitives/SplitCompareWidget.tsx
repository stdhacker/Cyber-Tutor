import { AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import { useState } from 'react';
import type { CuratedTopicSpec, SplitCompareConfig } from '../../../../types/learning';
import { PredictGate } from '../shared/PredictGate';
import { VisualizerShell } from '../shared/VisualizerShell';

interface Props {
  spec: CuratedTopicSpec;
  config: SplitCompareConfig;
  onClose: () => void;
  onRecordPredict?: (res: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

export function SplitCompareWidget({ spec, config, onClose, onRecordPredict }: Props) {
  const [underAttack, setUnderAttack] = useState(false);
  const [defenseOn, setDefenseOn] = useState(false);
  const [tamperedCertId, setTamperedCertId] = useState<string | null>(null);

  const handleReset = () => {
    setUnderAttack(false);
    setDefenseOn(false);
    setTamperedCertId(null);
  };

  if (config.mode === 'pki-chain' && config.pkiLinks) {
    const failedIdx = config.pkiLinks.findIndex((l) => l.id === tamperedCertId);
    const broken = failedIdx >= 0;

    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="split-compare"
        anchorRule="Browser trusts Root CA -> validates Intermediate -> verifies Leaf signature, date & SAN hostname"
        keyInsight={
          broken
            ? `CHAIN FAILED at "${config.pkiLinks[failedIdx].label}": Browser aborts TLS with certificate trust warning!`
            : 'Valid PKI trust chain: Root CA signs Intermediate CA, which signs server Leaf certificate matching SAN hostname.'
        }
        onReset={handleReset}
        onClose={onClose}
        predictGateNode={
          config.predictGate ? (
            <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
          ) : undefined
        }
      >
        <div className="space-y-2">
          {config.pkiLinks.map((link, idx) => {
            const isBroken = tamperedCertId === link.id;
            const downstreamBroken = broken && idx > failedIdx;
            return (
              <div
                key={link.id}
                className="visualizer-panel flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-xs"
                style={{
                  borderColor: isBroken
                    ? 'var(--viz-bad)'
                    : downstreamBroken
                    ? 'var(--viz-warn)'
                    : 'var(--viz-good)',
                  backgroundColor: isBroken ? 'rgba(218,119,119,0.12)' : 'var(--viz-surface)',
                }}
              >
                <div>
                  <div className="font-semibold">{link.label}</div>
                  <div className="visualizer-muted text-[11px]">{link.detail}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setTamperedCertId((prev) => (prev === link.id ? null : link.id))}
                  className="visualizer-panel-alt rounded border px-2.5 py-1 font-mono text-[10px]"
                  style={{
                    borderColor: isBroken ? 'var(--viz-bad)' : 'var(--viz-border)',
                    color: isBroken ? 'var(--viz-bad)' : 'var(--viz-text)',
                  }}
                >
                  {isBroken ? 'Restore Link' : 'Tamper / Expire'}
                </button>
              </div>
            );
          })}
        </div>
      </VisualizerShell>
    );
  }

  if (config.mode === 'parser-desync') {
    const insight = defenseOn
      ? config.defenseExplanation || 'Strict HTTP normalization + end-to-end HTTP/2 framing prevents smuggling desync.'
      : underAttack
      ? config.attackExplanation
      : config.normalExplanation;

    return (
      <VisualizerShell
        title={spec.title}
        objective={spec.objective}
        difficulty={spec.difficulty}
        primitive="split-compare"
        anchorRule="Conflicting Content-Length vs Transfer-Encoding makes Proxy & Origin disagree on message boundary"
        keyInsight={insight}
        onReset={handleReset}
        onClose={onClose}
        predictGateNode={
          config.predictGate ? (
            <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
          ) : undefined
        }
        controls={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setUnderAttack((a) => !a);
                setDefenseOn(false);
              }}
              className="visualizer-panel rounded border px-2.5 py-1 text-[11px] font-medium"
              style={{ borderColor: underAttack ? 'var(--viz-bad)' : 'var(--viz-border)' }}
            >
              {config.attackToggleLabel}
            </button>
            {config.defenseToggleLabel && (
              <button
                type="button"
                onClick={() => setDefenseOn((d) => !d)}
                className="visualizer-panel rounded border px-2.5 py-1 text-[11px] font-medium"
                style={{ borderColor: defenseOn ? 'var(--viz-good)' : 'var(--viz-border)' }}
              >
                {config.defenseToggleLabel}
              </button>
            )}
          </div>
        }
      >
        <div className="space-y-3">
          {config.parserRawBlock && (
            <pre className="visualizer-panel-alt rounded-lg border p-3 font-mono text-[11px] overflow-x-auto">
              {config.parserRawBlock}
            </pre>
          )}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="visualizer-panel rounded-lg border p-3 space-y-1.5 text-xs">
              <div className="font-semibold">{config.leftTitle}</div>
              {(config.frontendParse || []).map((line) => (
                <div key={line} className="font-mono text-[11px] visualizer-muted">
                  • {line}
                </div>
              ))}
            </div>
            <div
              className="visualizer-panel rounded-lg border p-3 space-y-1.5 text-xs"
              style={{ borderColor: underAttack && !defenseOn ? 'var(--viz-bad)' : 'var(--viz-border)' }}
            >
              <div className="font-semibold">{config.rightTitle}</div>
              {(config.backendParse || []).map((line) => (
                <div
                  key={line}
                  className="font-mono text-[11px]"
                  style={{ color: underAttack && !defenseOn ? 'var(--viz-bad)' : 'var(--viz-muted)' }}
                >
                  • {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      </VisualizerShell>
    );
  }

  // Default: Resource Exhaustion / Attack vs Defense Gauges
  const curExplain = defenseOn
    ? config.defenseExplanation || 'Mitigation active — service stays resilient.'
    : underAttack
    ? config.attackExplanation
    : config.normalExplanation;

  return (
    <VisualizerShell
      title={spec.title}
      objective={spec.objective}
      difficulty={spec.difficulty}
      primitive="split-compare"
      anchorRule={spec.anchorRule}
      keyInsight={curExplain}
      onReset={handleReset}
      onClose={onClose}
      predictGateNode={
        config.predictGate ? (
          <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
        ) : undefined
      }
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setUnderAttack((a) => !a);
              if (underAttack) setDefenseOn(false);
            }}
            className="visualizer-panel inline-flex items-center gap-1.5 rounded border px-3 py-1 text-[11px] font-semibold"
            style={{
              borderColor: underAttack ? 'var(--viz-bad)' : 'var(--viz-border)',
              color: underAttack ? 'var(--viz-bad)' : 'var(--viz-text)',
            }}
          >
            <Zap className="h-3 w-3" />
            {underAttack ? 'Stop Attack' : config.attackToggleLabel}
          </button>
          {config.defenseToggleLabel && (
            <button
              type="button"
              onClick={() => setDefenseOn((d) => !d)}
              className="visualizer-panel inline-flex items-center gap-1.5 rounded border px-3 py-1 text-[11px] font-semibold"
              style={{
                borderColor: defenseOn ? 'var(--viz-good)' : 'var(--viz-border)',
                color: defenseOn ? 'var(--viz-good)' : 'var(--viz-text)',
              }}
            >
              <ShieldCheck className="h-3 w-3" />
              {defenseOn ? `✓ ${config.defenseToggleLabel}` : config.defenseToggleLabel}
            </button>
          )}
        </div>
      }
    >
      <div className="grid gap-3 md:grid-cols-2">
        <div className="visualizer-panel rounded-lg border p-3.5 space-y-2.5">
          <div className="text-xs font-bold">{config.leftTitle} (Baseline)</div>
          {config.defaultLeftGauges.map((g) => (
            <div key={g.label} className="space-y-1 text-xs">
              <div className="flex justify-between font-mono text-[11px]">
                <span>{g.label}</span>
                <span style={{ color: 'var(--viz-good)' }}>{g.normalPct}%</span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden visualizer-panel-alt">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${g.normalPct}%`, backgroundColor: 'var(--viz-good)' }}
                />
              </div>
            </div>
          ))}
        </div>

        <div
          className="visualizer-panel rounded-lg border p-3.5 space-y-2.5"
          style={{
            borderColor: underAttack && !defenseOn ? 'var(--viz-bad)' : 'var(--viz-border)',
          }}
        >
          <div className="flex items-center justify-between text-xs font-bold">
            <span>{config.rightTitle}</span>
            {underAttack && !defenseOn && (
              <span className="inline-flex items-center gap-1 font-mono text-[10px]" style={{ color: 'var(--viz-bad)' }}>
                <AlertTriangle className="h-3 w-3" /> EXHAUSTED
              </span>
            )}
          </div>
          {config.defaultLeftGauges.map((g) => {
            const pct = defenseOn ? Math.min(35, g.normalPct + 12) : underAttack ? g.attackPct : g.normalPct;
            const col = pct >= 85 ? 'var(--viz-bad)' : pct >= 55 ? 'var(--viz-warn)' : 'var(--viz-good)';
            return (
              <div key={g.label} className="space-y-1 text-xs">
                <div className="flex justify-between font-mono text-[11px]">
                  <span>{g.label}</span>
                  <span style={{ color: col }}>{pct}%</span>
                </div>
                <div className="h-2.5 rounded-full overflow-hidden visualizer-panel-alt">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: col }}
                  />
                </div>
                <div className="font-mono text-[10px] visualizer-muted">{g.limitNote}</div>
              </div>
            );
          })}
        </div>
      </div>
    </VisualizerShell>
  );
}
