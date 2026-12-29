import type { RecallVaultState } from './learning';

export type TrackId =
  | 'networking'
  | 'linux'
  | 'windows'
  | 'python'
  | 'c-lang'
  | 'excel'
  | 'english'
  | 'roadmap';

export type WorkbenchId =
  | 'net-topology'
  | 'net-routing-vlan'
  | 'net-subnet'
  | 'net-tcp'
  | 'net-dns-dhcp'
  | 'net-tls-vpn-email'
  | 'net-http-wlan'
  | 'net-defence'
  | 'net-cloud-k8s-proxy'
  | 'net-pcap-host-ir'
  | 'net-tunnel-triage'
  | 'net-soc-siem'
  | 'net-splunk-hunting'
  | 'net-web-forensics'
  | 'net-l2-ddos-lateral'
  | 'linux-terminal'
  | 'linux-perms'
  | 'linux-bash'
  | 'linux-systemd-logs'
  | 'win-events'
  | 'win-cli-reg'
  | 'win-ad-kerberos'
  | 'python-sec'
  | 'c-memory'
  | 'excel-lab'
  | 'eng-coach-lab';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  bookRef?: string;
}

export interface LessonStep {
  num: string;
  title: string;
  practicalTakeaway: string;
  samjho?: string;
  commandOrSnippet?: string;
  tryIt?: {
    id: string;
    label: string;
    prompt: string;
    actionHint: string;
  };
}

export interface ChapterItem {
  id: string;
  trackId: TrackId;
  volumeOrPart: string;
  code: string;
  title: string;
  subtitle: string;
  bookPages?: string;
  recommendedWorkbench: WorkbenchId;
  workbenchPresetLabel: string;
  workbenchPreset?: Record<string, string | number | boolean>;
  keyTools: string[];
  steps: LessonStep[];
  quiz: QuizQuestion[];
}

export interface RawBookChapter {
  id: string;
  trackId: TrackId;
  volumeId: string;
  volumeLabel: string;
  code: string;
  title: string;
  bookPages?: string;
  markdown: string;
}

export interface InterviewQA {
  id: string;
  tag: 'Interview' | 'Real-World Scenario' | 'Troubleshooting' | 'Security Trap';
  question: string;
  answer: string;
}

export interface BookChapter extends RawBookChapter {
  recommendedWorkbench: WorkbenchId;
  codeSnippets: { lang: string; code: string }[];
  quiz: QuizQuestion[];
  interviewQAs: InterviewQA[];
}

export interface TrackMeta {
  id: TrackId;
  name: string;
  shortName: string;
  badge: string;
  bookTitle: string;
  accentColor: 'cyan' | 'emerald' | 'sky' | 'amber' | 'violet' | 'rose' | 'slate';
  description: string;
  status: 'ready' | 'coming-soon';
  workbenches: WorkbenchId[];
}

export interface WorkbenchMeta {
  id: WorkbenchId;
  trackId: TrackId;
  volumeIds?: string[];
  title: string;
  shortTitle: string;
  tagline: string;
  badge: string;
}

export type StudioThemeId = 'obsidian' | 'paper';
export type ReaderFontSize = 'sm' | 'md' | 'lg';
export type ReaderWidthMode = 'focused' | 'wide';

export type AccessTierId = 'full' | 'preview';

export interface AccessPolicy {
  tierId: AccessTierId;
  badge: string;
  label: string;
  summary: string;
  allowAi: boolean;
  allowEnglishAi: boolean;
  allowSpeech: boolean;
  allowedTracks: TrackId[];
  /** Optional per-track unlocked volume whitelist (locked volumes remain visible with lock badge) */
  allowedVolumesByTrack?: Partial<Record<TrackId, string[]>>;
  /** Optional cap on unlocked chapters inside each unlocked volume (e.g. 3 in Preview mode) */
  maxChaptersPerVolume?: number;
  /** Optional whitelist of unlocked lab workbenches (1 per book in Preview mode) */
  unlockedWorkbenches?: WorkbenchId[];
}

export interface StudioState {
  completedChapters: string[];
  bookmarkedChapters: string[];
  quizScores: Record<string, { correct: number; total: number }>;
  notes: Record<string, string>;
  samjhoMode: boolean;
  samjhoDefaultV23Applied?: boolean;
  theme?: StudioThemeId;
  readerFontSize?: ReaderFontSize;
  readerWidth?: ReaderWidthMode;
  studyDates?: string[];
  recall?: RecallVaultState;
}

export type AiProviderId =
  | 'freellmapi-desktop'
  | 'freellmapi-server'
  | 'gemini'
  | 'groq'
  | 'openrouter'
  | 'ollama'
  | 'custom';

export type AiEngineMode = 'offline' | 'online';
export type AiKnowledgeMode = 'books' | 'www';
export type AiReplyLanguage = 'hinglish' | 'english';

export interface AiProviderProfile {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface AiConfig {
  engine: AiEngineMode;
  knowledgeMode: AiKnowledgeMode;
  replyLang: AiReplyLanguage;
  providerId: AiProviderId;
  baseUrl: string;
  apiKey: string;
  model: string;
  temperature: number;
  enableWebSearchInWww: boolean;
  profiles: Partial<Record<AiProviderId, AiProviderProfile>>;
}

export interface PinnedQuestion {
  id: string;
  kind: 'mcq' | 'interview';
  question: string;
  options?: string[];
  correctIndex?: number;
  explanation?: string;
  answer?: string;
  tag?: string;
  chapterId?: string;
  chapterCode?: string;
  chapterTitle?: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  meta?: {
    engineLabel: string;
    knowledgeMode: AiKnowledgeMode;
    latencyMs?: number;
    citedChapters?: { id: string; code: string; title: string }[];
    webSources?: { title: string; url: string }[];
    fallbackUsed?: boolean;
  };
}

export interface UserAiPreferences {
  engine: AiEngineMode;
  knowledgeMode: AiKnowledgeMode;
  replyLang: AiReplyLanguage;
  providerId: AiProviderId;
  baseUrl: string;
  model: string;
  temperature: number;
  enableWebSearchInWww: boolean;
  profiles?: Partial<Record<AiProviderId, Omit<AiProviderProfile, 'apiKey'>>>;
}

export interface UserProfile {
  id: string;
  name: string;
  createdAt: string;
  lastActiveAt: string;
  state: StudioState;
  aiPreferences: UserAiPreferences;
}

export interface UserVaultStore {
  version: 2;
  activeUserId: string | null;
  profiles: UserProfile[];
}

export interface UserStudyContext {
  userName: string;
  totalChapters: number;
  completedCount: number;
  completionPct: number;
  completedCodes: string[];
  bookmarkedChapters: { id: string; code: string; title: string }[];
  weakQuizzes: { id: string; code: string; title: string; scoreText: string; pct: number }[];
  strongQuizzes: { id: string; code: string; title: string; scoreText: string; pct: number }[];
  trackSummary: string;
  activeChapterNote?: string;
  notesCount: number;
}
