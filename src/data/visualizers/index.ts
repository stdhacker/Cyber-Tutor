import type { CuratedTopicSpec, TopicWidgetConfig } from '../../types/learning';
import type { BookChapter } from '../../types/studio';
import type { ChapterVisualizerPack, ExplorerScenario } from '../../types/visualExplorer';
import { findCuratedSpecForHeading, getCuratedSpecsForChapter } from '../../features/learning/data/curatedVisualTopics';
import { PILOT_TOPIC_WIDGETS } from '../../features/learning/data/pilotConfigs';
import { SYSTEMS_CONFIGS } from '../../features/learning/data/systemsConfigs';
import { VOL1_WIDGETS } from '../../features/learning/data/vol1Configs';
import { VOL2_WIDGETS } from '../../features/learning/data/vol2Configs';
import { VOL3_WIDGETS } from '../../features/learning/data/vol3Configs';
import { VOL4_WIDGETS } from '../../features/learning/data/vol4Configs';
import { CODING_ENGLISH_EXTRA_PACKS } from './codingEnglishExtraPacks';
import { CODING_ENGLISH_PACKS } from './codingEnglishPacks';
import { FLAGSHIP_VISUAL_PACKS } from './flagshipPacks';
import { LINUX_WINDOWS_EXTRA_PACKS } from './linuxWindowsExtraPacks';
import { LINUX_WINDOWS_PACKS } from './linuxWindowsPacks';
import { NETWORKING_SOC_PACKS } from './networkingSocPacks';
import { NETWORKING_VOL1_CH3_PACK } from './networkingVol1Ch3Pack';
import { NETWORKING_VOL1_PACKS } from './networkingVol1Packs';
import { NETWORKING_VOL2_PACKS } from './networkingVol2Packs';

const ALL_HANDCRAFTED_PACKS: Record<string, ChapterVisualizerPack> = {
  ...FLAGSHIP_VISUAL_PACKS,
  ...NETWORKING_VOL1_PACKS,
  [NETWORKING_VOL1_CH3_PACK.chapterId]: NETWORKING_VOL1_CH3_PACK,
  ...NETWORKING_VOL2_PACKS,
  ...NETWORKING_SOC_PACKS,
  ...LINUX_WINDOWS_PACKS,
  ...LINUX_WINDOWS_EXTRA_PACKS,
  ...CODING_ENGLISH_PACKS,
  ...CODING_ENGLISH_EXTRA_PACKS,
};

export const ALL_NATIVE_TOPIC_WIDGETS: Record<string, TopicWidgetConfig> = {
  ...VOL1_WIDGETS,
  ...VOL2_WIDGETS,
  ...VOL3_WIDGETS,
  ...VOL4_WIDGETS,
  ...SYSTEMS_CONFIGS,
  ...PILOT_TOPIC_WIDGETS,
};

export function getVisualScenariosForChapter(chapter: BookChapter): ExplorerScenario[] {
  const custom = ALL_HANDCRAFTED_PACKS[chapter.id];
  if (custom && custom.scenarios.length > 0) {
    return custom.scenarios;
  }
  return [];
}

export function getNativeTopicsForChapter(
  chapterId: string
): { spec: CuratedTopicSpec; config: TopicWidgetConfig }[] {
  return getCuratedSpecsForChapter(chapterId)
    .map((spec) => {
      const config = ALL_NATIVE_TOPIC_WIDGETS[spec.id];
      return config ? { spec, config } : null;
    })
    .filter((x): x is { spec: CuratedTopicSpec; config: TopicWidgetConfig } => x !== null);
}

export function resolveScenarioForHeading(
  _chapter: BookChapter,
  headingText: string,
  chapterScenarios: ExplorerScenario[]
): { scenarios: ExplorerScenario[]; activeScenarioId: string } {
  const clean = headingText.toLowerCase().trim();
  const numMatch = clean.match(/\b(\d+\.\d+|\bq\d+\.\d+)\b/);
  const secToken = numMatch ? numMatch[1] : '';

  const tokens = clean
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'with', 'how', 'what', 'why'].includes(w));

  let bestScore = 0;
  let bestScenario: ExplorerScenario | null = null;

  for (const sc of chapterScenarios) {
    let score = 0;
    const hay = `${sc.tabLabel} ${sc.fullName} ${sc.overview}`.toLowerCase();
    if (secToken && hay.includes(secToken)) score += 10;
    if (sc.matchKeywords) {
      for (const kw of sc.matchKeywords) {
        if (clean.includes(kw.toLowerCase())) score += 6;
      }
    }
    for (const tk of tokens) {
      if (hay.includes(tk)) score += 2;
    }
    if (sc.isMixed && score > 0) score -= 1;
    if (score > bestScore) {
      bestScore = score;
      bestScenario = sc;
    }
  }

  if (bestScenario && bestScore >= 4) {
    // Strictly isolate to the single matched topic scenario (no cross-topic chrome)
    return { scenarios: [bestScenario], activeScenarioId: bestScenario.id };
  }

  return { scenarios: [], activeScenarioId: '' };
}

export type ResolvedHeadingVisual =
  | { kind: 'native'; spec: CuratedTopicSpec; config: TopicWidgetConfig }
  | { kind: 'legacy'; spec: CuratedTopicSpec | null; scenario: ExplorerScenario };

export function resolveCuratedHeadingVisual(
  chapter: BookChapter,
  headingText: string,
  chapterScenarios: ExplorerScenario[]
): ResolvedHeadingVisual | null {
  const spec = findCuratedSpecForHeading(chapter.id, headingText);
  if (!spec) return null;

  const nativeConfig = ALL_NATIVE_TOPIC_WIDGETS[spec.id];
  if (nativeConfig) {
    return { kind: 'native', spec, config: nativeConfig };
  }

  if (chapter.trackId === 'networking') {
    const legacy = resolveScenarioForHeading(chapter, headingText, chapterScenarios);
    if (legacy.scenarios.length > 0) {
      return { kind: 'legacy', spec, scenario: legacy.scenarios[0] };
    }
  }

  return null;
}

export function canShowTopicVisual(
  chapter: BookChapter,
  headingText: string,
  chapterScenarios: ExplorerScenario[]
): boolean {
  return resolveCuratedHeadingVisual(chapter, headingText, chapterScenarios) !== null;
}
