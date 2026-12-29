import type { StudioState, UserAiPreferences, UserProfile, UserVaultStore } from '../types/studio';
import { EMPTY_RECALL_VAULT, sanitizeRecallVault } from '../features/learning/recall/recallScheduler';

export const VAULT_STORAGE_KEY = 'stdhacker-user-vault-v2';
export const LEGACY_STATE_KEY = 'stdhacker-studio-state-v1';

export const DEFAULT_STUDIO_STATE: StudioState = {
  completedChapters: [],
  bookmarkedChapters: [],
  quizScores: {},
  notes: {},
  samjhoMode: false,
  samjhoDefaultV23Applied: true,
  theme: 'obsidian',
  readerFontSize: 'md',
  readerWidth: 'focused',
  studyDates: [],
  recall: { cards: {}, mistakes: [] },
};

export const DEFAULT_USER_AI_PREFERENCES: UserAiPreferences = {
  engine: 'offline',
  knowledgeMode: 'books',
  replyLang: 'hinglish',
  providerId: 'freellmapi-desktop',
  baseUrl: 'http://127.0.0.1:31415/v1',
  model: 'gpt-oss-20b',
  temperature: 0.3,
  enableWebSearchInWww: true,
  profiles: {},
};

export function sanitizeState(raw?: Partial<StudioState> | null): StudioState {
  if (!raw) return { ...DEFAULT_STUDIO_STATE };
  const theme = raw.theme === 'paper' ? 'paper' : 'obsidian';
  const readerFontSize =
    raw.readerFontSize === 'sm' || raw.readerFontSize === 'md' || raw.readerFontSize === 'lg'
      ? raw.readerFontSize
      : 'md';
  const readerWidth =
    raw.readerWidth === 'focused' || raw.readerWidth === 'wide' ? raw.readerWidth : 'focused';
  const samjhoDefaultV23Applied = Boolean(raw.samjhoDefaultV23Applied);
  return {
    completedChapters: Array.isArray(raw.completedChapters) ? raw.completedChapters : [],
    bookmarkedChapters: Array.isArray(raw.bookmarkedChapters) ? raw.bookmarkedChapters : [],
    quizScores: raw.quizScores && typeof raw.quizScores === 'object' ? raw.quizScores : {},
    notes: raw.notes && typeof raw.notes === 'object' ? raw.notes : {},
    samjhoMode: samjhoDefaultV23Applied ? Boolean(raw.samjhoMode) : false,
    samjhoDefaultV23Applied: true,
    theme,
    readerFontSize,
    readerWidth,
    studyDates: Array.isArray(raw.studyDates)
      ? raw.studyDates.filter((d) => typeof d === 'string').slice(-90)
      : [],
    recall: raw.recall ? sanitizeRecallVault(raw.recall) : { ...EMPTY_RECALL_VAULT },
  };
}

export function sanitizeAiPreferences(raw?: Partial<UserAiPreferences> | null): UserAiPreferences {
  if (!raw) return { ...DEFAULT_USER_AI_PREFERENCES, profiles: {} };
  const cleanProfiles: UserAiPreferences['profiles'] = {};
  if (raw.profiles && typeof raw.profiles === 'object') {
    for (const [k, v] of Object.entries(raw.profiles)) {
      if (v && typeof v === 'object') {
        cleanProfiles[k as keyof typeof cleanProfiles] = {
          baseUrl: String((v as { baseUrl?: string }).baseUrl || ''),
          model: String((v as { model?: string }).model || ''),
        };
      }
    }
  }
  const providerId = raw.providerId || DEFAULT_USER_AI_PREFERENCES.providerId;
  let model = String(raw.model || DEFAULT_USER_AI_PREFERENCES.model);
  if (providerId === 'gemini' && (model === 'gemini-2.5-flash' || model === 'gemini-2.0-flash')) {
    model = 'gemini-flash-lite-latest';
  }
  return {
    engine: raw.engine || 'offline',
    knowledgeMode: raw.knowledgeMode || 'books',
    replyLang: raw.replyLang || 'hinglish',
    providerId,
    baseUrl: String(raw.baseUrl || DEFAULT_USER_AI_PREFERENCES.baseUrl),
    model,
    temperature: typeof raw.temperature === 'number' ? raw.temperature : 0.3,
    enableWebSearchInWww: raw.enableWebSearchInWww ?? true,
    profiles: cleanProfiles,
  };
}

export function createUserProfile(name: string, seedState?: Partial<StudioState>): UserProfile {
  const cleanName = name.trim().replace(/\s+/g, ' ').slice(0, 48);
  const now = new Date().toISOString();
  const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'learner';
  return {
    id: `usr_${slug}_${Date.now().toString(36)}`,
    name: cleanName,
    createdAt: now,
    lastActiveAt: now,
    state: sanitizeState(seedState),
    aiPreferences: { ...DEFAULT_USER_AI_PREFERENCES, profiles: {} },
  };
}

export function getLegacyStudioState(): StudioState | null {
  try {
    const raw = localStorage.getItem(LEGACY_STATE_KEY);
    if (!raw) return null;
    const parsed = sanitizeState(JSON.parse(raw) as Partial<StudioState>);
    const hasData =
      parsed.completedChapters.length > 0 ||
      parsed.bookmarkedChapters.length > 0 ||
      Object.keys(parsed.quizScores).length > 0 ||
      Object.values(parsed.notes).some((n) => n.trim().length > 0);
    return hasData ? parsed : null;
  } catch {
    return null;
  }
}

export function loadLocalVault(): UserVaultStore {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return { version: 2, activeUserId: null, profiles: [] };
    const parsed = JSON.parse(raw) as Partial<UserVaultStore>;
    const profiles = Array.isArray(parsed.profiles)
      ? parsed.profiles
          .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string')
          .map((p) => ({
            id: p.id,
            name: p.name.trim() || 'Student',
            createdAt: p.createdAt || new Date().toISOString(),
            lastActiveAt: p.lastActiveAt || new Date().toISOString(),
            state: sanitizeState(p.state),
            aiPreferences: sanitizeAiPreferences(p.aiPreferences),
          }))
      : [];
    const activeExists = profiles.some((p) => p.id === parsed.activeUserId);
    return {
      version: 2,
      activeUserId: activeExists ? parsed.activeUserId || null : null,
      profiles,
    };
  } catch {
    return { version: 2, activeUserId: null, profiles: [] };
  }
}

export function saveLocalVault(vault: UserVaultStore): void {
  const json = JSON.stringify(vault, null, 2);
  try {
    localStorage.setItem(VAULT_STORAGE_KEY, json);
  } catch {
    // ignore storage quota errors
  }
  window.stdhackerAPI?.saveVaultFile?.(json).catch(() => undefined);
}
