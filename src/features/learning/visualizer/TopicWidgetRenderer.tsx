import type { CuratedTopicSpec, TopicWidgetConfig } from '../../../types/learning';
import { BitStripWidget } from './primitives/BitStripWidget';
import { ByteMapWidget } from './primitives/ByteMapWidget';
import { EventLanesWidget } from './primitives/EventLanesWidget';
import { HopDiffTableWidget } from './primitives/HopDiffTableWidget';
import { LinkFailGraphWidget } from './primitives/LinkFailGraphWidget';
import { RuleFunnelWidget } from './primitives/RuleFunnelWidget';
import { SequenceLadderWidget } from './primitives/SequenceLadderWidget';
import { SliderGaugeWidget } from './primitives/SliderGaugeWidget';
import { SplitCompareWidget } from './primitives/SplitCompareWidget';
import { StateMachineWidget } from './primitives/StateMachineWidget';
import { TableWalkerWidget } from './primitives/TableWalkerWidget';

interface TopicWidgetRendererProps {
  spec: CuratedTopicSpec;
  config: TopicWidgetConfig;
  onClose: () => void;
  onRecordPredict?: (res: {
    gateId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
  }) => void;
}

export function TopicWidgetRenderer({
  spec,
  config,
  onClose,
  onRecordPredict,
}: TopicWidgetRendererProps) {
  switch (config.primitive) {
    case 'bit-strip':
      return <BitStripWidget spec={spec} config={config} onClose={onClose} onRecordPredict={onRecordPredict} />;
    case 'byte-map':
      return <ByteMapWidget spec={spec} config={config} onClose={onClose} onRecordPredict={onRecordPredict} />;
    case 'sequence-ladder':
      return <SequenceLadderWidget spec={spec} config={config} onClose={onClose} onRecordPredict={onRecordPredict} />;
    case 'state-machine':
      return <StateMachineWidget spec={spec} config={config} onClose={onClose} onRecordPredict={onRecordPredict} />;
    case 'table-walker':
      return <TableWalkerWidget spec={spec} config={config} onClose={onClose} onRecordPredict={onRecordPredict} />;
    case 'rule-funnel':
      return <RuleFunnelWidget spec={spec} config={config} onClose={onClose} onRecordPredict={onRecordPredict} />;
    case 'link-fail-graph':
      return <LinkFailGraphWidget spec={spec} config={config} onClose={onClose} onRecordPredict={onRecordPredict} />;
    case 'split-compare':
      return <SplitCompareWidget spec={spec} config={config} onClose={onClose} onRecordPredict={onRecordPredict} />;
    case 'slider-gauge':
      return <SliderGaugeWidget spec={spec} config={config} onClose={onClose} onRecordPredict={onRecordPredict} />;
    case 'hop-diff-table':
      return <HopDiffTableWidget spec={spec} config={config} onClose={onClose} onRecordPredict={onRecordPredict} />;
    case 'event-lanes':
      return <EventLanesWidget spec={spec} config={config} onClose={onClose} onRecordPredict={onRecordPredict} />;
  }
}
