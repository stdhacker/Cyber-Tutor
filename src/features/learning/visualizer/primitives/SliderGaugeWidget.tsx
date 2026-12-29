import { Activity } from 'lucide-react';
import { useState } from 'react';
import type { CuratedTopicSpec, SliderGaugeConfig } from '../../../../types/learning';
import { PredictGate } from '../shared/PredictGate';
import { VisualizerShell } from '../shared/VisualizerShell';

interface Props {
  spec: CuratedTopicSpec;
  config: SliderGaugeConfig;
  onClose: () => void;
  onRecordPredict?: (res: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

export function SliderGaugeWidget({ spec, config, onClose, onRecordPredict }: Props) {
  const [val, setVal] = useState(config.defaultVal);

  const handleReset = () => setVal(config.defaultVal);

  // Domain-tailored status & explanation calculation
  let statusText = '';
  let statusTone: 'good' | 'warn' | 'bad' = 'good';
  let sampleLines: { label: string; value: string; tone?: 'good' | 'warn' | 'bad' }[] = [];

  if (config.mode === 'dns-entropy') {
    if (val <= 3.1) {
      statusTone = 'good';
      statusText = `Normal Domain Lookup (Entropy ${val.toFixed(1)}): Readable words like api.updates.example.com — short labels, minimal TXT size.`;
      sampleLines = [
        { label: 'Query Example', value: 'auth-edge.cdn-static.com (A / AAAA)', tone: 'good' },
        { label: 'Subdomain Length', value: '9 chars (Normal)', tone: 'good' },
        { label: 'False Positive Guard', value: 'Watch out for long CDN/SPF tracking strings with base32 tokens!', tone: 'warn' },
      ];
    } else if (val <= 3.9) {
      statusTone = 'warn';
      statusText = `DGA Lookalike Zone (Entropy ${val.toFixed(1)}): Unpronounceable random domain name causing high NXDOMAIN responses.`;
      sampleLines = [
        { label: 'Query Example', value: 'xqjkzvmrpw.biz (NXDOMAIN burst)', tone: 'warn' },
        { label: 'Key Zeek Clues', value: 'High unique NXDOMAIN rate from 1 host', tone: 'warn' },
      ];
    } else {
      statusTone = 'bad';
      statusText = `HIGH-CONFIDENCE DNS TUNNELING (Entropy ${val.toFixed(1)}): High-entropy hex/base32 data stuffed into subdomain labels exfiltrating C2 payload!`;
      sampleLines = [
        { label: 'Query Example', value: '6a7b9f01e48c2d7390a4fe12c8b09d44a7.c2.evil.tld (TXT)', tone: 'bad' },
        { label: 'Subdomain Length', value: '42–63 chars per label', tone: 'bad' },
        { label: 'Payload Clue', value: 'Hundreds of queries to 1 single parent domain + large TXT replies', tone: 'bad' },
      ];
    }
  } else if (config.mode === 'beacon-jitter') {
    const jitter = val;
    statusTone = jitter <= 25 ? 'bad' : jitter <= 45 ? 'warn' : 'good';
    statusText =
      jitter === 0
        ? '0% Jitter — Classic robotic C2 callback spike exactly every 60.0s!'
        : jitter <= 25
        ? `${jitter}% Jitter — Still forms a tight statistical cluster around 60s (catchable via Splunk streamstats stdev + rarity!).`
        : `${jitter}% High Variance — Closely resembles irregular human web browsing noise.`;
    sampleLines = [
      { label: 'Beacon Interval Window', value: `${Math.round(60 * (1 - jitter / 100))}s – ${Math.round(60 * (1 + jitter / 100))}s`, tone: statusTone },
      { label: 'SPL Clue', value: 'streamstats current=f window=2 | eval delta=_time-prev_time', tone: 'good' },
    ];
  } else if (config.mode === 'wifi-channels') {
    const nonOverlap = val === 1 || val === 6 || val === 11;
    statusTone = nonOverlap ? 'good' : 'bad';
    statusText = nonOverlap
      ? `Channel ${val} is NON-OVERLAPPING in 2.4 GHz (clean 20 MHz lane free from adjacent Channel ${val === 1 ? '6' : '1'} splatter!).`
      : `Channel ${val} OVERLAPS adjacent Channels ${Math.max(1, val - 2)}–${Math.min(11, val + 2)}! Adjacent interference degrades airtime without CSMA/CA coordination.`;
    sampleLines = [
      { label: 'Best 2.4 GHz Channels', value: 'Strictly 1, 6, and 11 only', tone: 'good' },
      { label: 'Co-Channel vs Adjacent', value: 'Sharing Ch 6 gracefully takes turns; Ch 3 corrupts BOTH Ch 1 & 6!', tone: statusTone },
    ];
  } else if (config.mode === 'amplification') {
    statusTone = val >= 20 ? 'bad' : val >= 5 ? 'warn' : 'good';
    statusText = `Spoofed 64-byte query -> ${64 * val}-byte amplified reply (x${val} factor) blasted at victim IP unless BCP 38 / uRPF blocks spoofed source at ISP edge.`;
    sampleLines = [
      { label: 'Attacker Bandwidth Sent', value: '10 Mbps spoofed queries', tone: 'warn' },
      { label: 'Victim Bandwidth Hit', value: `${10 * val} Mbps flooded replies!`, tone: statusTone },
    ];
  } else if (config.bands && config.bands.length > 0) {
    const matchedBand =
      config.bands.find((b) => val <= b.maxVal) ?? config.bands[config.bands.length - 1];
    statusTone = matchedBand.tone;
    statusText = matchedBand.summary;
    sampleLines = matchedBand.metrics.map((m) => ({ ...m, tone: matchedBand.tone }));
  } else {
    // perf-budget or duplex-collision default
    statusTone = val >= 75 ? 'bad' : val >= 40 ? 'warn' : 'good';
    statusText = `At ${val}${config.unit}: Throughput & user Goodput shift sharply as ${config.sliderLabel} rises past safe thresholds.`;
    sampleLines = [
      { label: 'Selected Setting', value: `${val} ${config.unit}`, tone: statusTone },
      { label: 'Operational Target', value: val >= 75 ? 'Degraded / Saturated' : 'Healthy Margin', tone: statusTone },
    ];
  }

  const toneColor =
    statusTone === 'bad' ? 'var(--viz-bad)' : statusTone === 'warn' ? 'var(--viz-warn)' : 'var(--viz-good)';

  return (
    <VisualizerShell
      title={spec.title}
      objective={spec.objective}
      difficulty={spec.difficulty}
      primitive="slider-gauge"
      anchorRule={spec.anchorRule}
      keyInsight={statusText}
      onReset={handleReset}
      onClose={onClose}
      predictGateNode={
        config.predictGate ? (
          <PredictGate gate={config.predictGate} onAttempt={(res) => onRecordPredict?.(res)} />
        ) : undefined
      }
      controls={
        <div className="flex flex-wrap items-center gap-3 w-full">
          <label className="flex flex-1 min-w-[200px] items-center gap-2 text-xs">
            <span className="visualizer-muted shrink-0">{config.sliderLabel}:</span>
            <input
              type="range"
              min={config.min}
              max={config.max}
              step={config.step}
              value={val}
              onChange={(e) => setVal(Number(e.target.value))}
              className="flex-1 accent-blue-500"
            />
            <span className="font-mono font-bold w-16 text-right" style={{ color: toneColor }}>
              {val}
              {config.unit}
            </span>
          </label>
          {config.presets && (
            <div className="flex flex-wrap gap-1">
              {config.presets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setVal(p.value)}
                  className="visualizer-panel rounded border px-2 py-0.5 font-mono text-[10px]"
                  style={{
                    borderColor: val === p.value ? 'var(--viz-accent)' : 'var(--viz-border)',
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>
      }
    >
      <div className="space-y-3">
        <div className="visualizer-panel rounded-lg border p-3.5 space-y-2" style={{ borderColor: toneColor }}>
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5" style={{ color: toneColor }} />
              Measured Signal / Threshold Meter
            </span>
            <span className="font-mono" style={{ color: toneColor }}>
              {val} {config.unit}
            </span>
          </div>
          <div className="h-3 rounded-full overflow-hidden visualizer-panel-alt">
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${Math.max(4, Math.min(100, ((val - config.min) / Math.max(0.01, config.max - config.min)) * 100))}%`,
                backgroundColor: toneColor,
              }}
            />
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {sampleLines.map((row) => (
            <div key={row.label} className="visualizer-panel rounded-lg border p-2.5 text-xs space-y-0.5">
              <div className="font-mono text-[10px] uppercase visualizer-muted">{row.label}</div>
              <div
                className="font-mono text-[11px] font-semibold break-all"
                style={{
                  color:
                    row.tone === 'bad'
                      ? 'var(--viz-bad)'
                      : row.tone === 'warn'
                      ? 'var(--viz-warn)'
                      : 'var(--viz-good)',
                }}
              >
                {row.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </VisualizerShell>
  );
}
