import type {
  LeitnerCardState,
  MistakeBankEntry,
  RecallRating,
  RecallVaultState,
} from '../../../types/learning';

export const EMPTY_RECALL_VAULT: RecallVaultState = {
  cards: {},
  mistakes: [],
};

const BOX_DELAY_DAYS: Record<1 | 2 | 3 | 4, number> = {
  1: 1,
  2: 3,
  3: 7,
  4: 14,
};

function addDaysIso(fromDate: Date, days: number): string {
  const d = new Date(fromDate.getTime());
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function sanitizeRecallVault(raw?: Partial<RecallVaultState> | null): RecallVaultState {
  if (!raw || typeof raw !== 'object') {
    return { cards: {}, mistakes: [] };
  }
  const cleanCards: Record<string, LeitnerCardState> = {};
  if (raw.cards && typeof raw.cards === 'object') {
    for (const [k, v] of Object.entries(raw.cards)) {
      if (v && typeof v === 'object' && typeof v.id === 'string') {
        cleanCards[k] = {
          id: v.id,
          chapterId: String(v.chapterId || ''),
          title: String(v.title || ''),
          prompt: String(v.prompt || ''),
          answer: String(v.answer || ''),
          box: v.box === 2 || v.box === 3 || v.box === 4 ? v.box : 1,
          nextDueIso: String(v.nextDueIso || new Date().toISOString()),
          lastReviewedIso: String(v.lastReviewedIso || new Date().toISOString()),
          correctStreak: Number(v.correctStreak || 0),
        };
      }
    }
  }
  const cleanMistakes: MistakeBankEntry[] = Array.isArray(raw.mistakes)
    ? raw.mistakes
        .filter((m) => m && typeof m.id === 'string' && typeof m.prompt === 'string')
        .slice(-60)
    : [];
  return {
    cards: cleanCards,
    mistakes: cleanMistakes,
  };
}

export function recordPredictOutcome(
  prev: RecallVaultState | undefined,
  params: {
    id: string;
    chapterId: string;
    title: string;
    prompt: string;
    selectedAnswer: string;
    correctAnswer: string;
    why: string;
    isCorrect: boolean;
  }
): RecallVaultState {
  const base = sanitizeRecallVault(prev);
  const now = new Date();
  const existing = base.cards[params.id];

  const nextBox: 1 | 2 | 3 | 4 = params.isCorrect
    ? existing
      ? (Math.min(4, existing.box + 1) as 1 | 2 | 3 | 4)
      : 2
    : 1;

  const updatedCard: LeitnerCardState = {
    id: params.id,
    chapterId: params.chapterId,
    title: params.title,
    prompt: params.prompt,
    answer: `${params.correctAnswer} — ${params.why}`,
    box: nextBox,
    nextDueIso: params.isCorrect ? addDaysIso(now, BOX_DELAY_DAYS[nextBox]) : now.toISOString(),
    lastReviewedIso: now.toISOString(),
    correctStreak: params.isCorrect ? (existing?.correctStreak ?? 0) + 1 : 0,
  };

  let mistakes = [...base.mistakes];
  if (!params.isCorrect) {
    mistakes = mistakes.filter((m) => m.id !== params.id);
    mistakes.push({
      id: params.id,
      chapterId: params.chapterId,
      topicTitle: params.title,
      prompt: params.prompt,
      yourWrongAnswer: params.selectedAnswer,
      correctAnswer: params.correctAnswer,
      why: params.why,
      createdAtIso: now.toISOString(),
      resolved: false,
    });
  } else {
    mistakes = mistakes.map((m) => (m.id === params.id ? { ...m, resolved: true } : m));
  }

  return {
    cards: { ...base.cards, [params.id]: updatedCard },
    mistakes: mistakes.slice(-60),
  };
}

export function gradeRecallCard(
  prev: RecallVaultState | undefined,
  card: {
    id: string;
    chapterId: string;
    title: string;
    prompt: string;
    answer: string;
  },
  rating: RecallRating
): RecallVaultState {
  const base = sanitizeRecallVault(prev);
  const now = new Date();
  const existing = base.cards[card.id];
  const curBox = existing?.box ?? 1;

  let nextBox: 1 | 2 | 3 | 4 = 1;
  if (rating === 'got_it') {
    nextBox = Math.min(4, curBox + 1) as 1 | 2 | 3 | 4;
  } else if (rating === 'shaky') {
    nextBox = Math.max(1, curBox) as 1 | 2 | 3 | 4;
  } else {
    nextBox = 1;
  }

  const delayDays = rating === 'forgot' ? 0 : BOX_DELAY_DAYS[nextBox];

  return {
    cards: {
      ...base.cards,
      [card.id]: {
        id: card.id,
        chapterId: card.chapterId,
        title: card.title,
        prompt: card.prompt,
        answer: card.answer,
        box: nextBox,
        nextDueIso: addDaysIso(now, delayDays),
        lastReviewedIso: now.toISOString(),
        correctStreak: rating === 'got_it' ? (existing?.correctStreak ?? 0) + 1 : 0,
      },
    },
    mistakes:
      rating === 'got_it'
        ? base.mistakes.map((m) => (m.id === card.id ? { ...m, resolved: true } : m))
        : base.mistakes,
  };
}

export function getDueRecallCards(
  vault: RecallVaultState | undefined,
  maxItems = 5
): LeitnerCardState[] {
  const base = sanitizeRecallVault(vault);
  const nowMs = Date.now();
  return Object.values(base.cards)
    .filter((c) => new Date(c.nextDueIso).getTime() <= nowMs)
    .sort((a, b) => a.box - b.box || a.nextDueIso.localeCompare(b.nextDueIso))
    .slice(0, maxItems);
}

export function getActiveMistakes(vault: RecallVaultState | undefined): MistakeBankEntry[] {
  const base = sanitizeRecallVault(vault);
  return base.mistakes.filter((m) => !m.resolved).slice().reverse();
}

export function resolveRecallItem(
  prev: RecallVaultState | undefined,
  itemId: string
): RecallVaultState {
  const base = sanitizeRecallVault(prev);
  const existing = base.cards[itemId];
  const nextCards = existing
    ? {
        ...base.cards,
        [itemId]: {
          ...existing,
          box: Math.min(4, existing.box + 1) as 1 | 2 | 3 | 4,
          nextDueIso: addDaysIso(new Date(), BOX_DELAY_DAYS[Math.min(4, existing.box + 1) as 1 | 2 | 3 | 4]),
          lastReviewedIso: new Date().toISOString(),
          correctStreak: existing.correctStreak + 1,
        },
      }
    : base.cards;
  return {
    cards: nextCards,
    mistakes: base.mistakes.map((m) => (m.id === itemId ? { ...m, resolved: true } : m)),
  };
}
