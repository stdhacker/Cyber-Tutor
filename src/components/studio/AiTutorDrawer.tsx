import {
  ArrowLeft,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Cpu,
  Eye,
  EyeOff,
  ExternalLink,
  Globe,
  Languages,
  Maximize2,
  Minimize2,
  PinOff,
  RefreshCw,
  RotateCcw,
  Send,
  Settings,
  Terminal,
  Trash2,
  Volume2,
  Wifi,
  WifiOff,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { copyTextToClipboard, openExternalUrl } from '../../utils/platform';
import type {
  AiChatMessage,
  AiConfig,
  AiProviderId,
  BookChapter,
  PinnedQuestion,
  UserAiPreferences,
  UserStudyContext,
} from '../../types/studio';
import {
  AI_PROVIDER_PRESETS,
  DEFAULT_AI_CONFIG,
  detectProviderFromKey,
  fetchLiveModels,
  getPreset,
  loadAiConfig,
  queryOnlineAiTutor,
  saveAiConfig,
  testAiProviderConnection,
} from '../../utils/aiClient';
import { generateOfflineEnglishCoachReply } from '../../utils/englishAiCoach';
import { generateOfflineTutorReply } from '../../utils/offlineTutor';
import { detectTextSpeechLang, speakAudioText } from '../../utils/audioPlayer';
import { MarkdownContent } from './MarkdownContent';

interface AiTutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeChapter: BookChapter | null;
  allChapters: BookChapter[];
  pinnedQuestion: PinnedQuestion | null;
  autoPrompt?: string | null;
  onConsumeAutoPrompt: () => void;
  onUnpinQuestion: () => void;
  onOpenChapter: (chapterId: string) => void;
  userContext?: UserStudyContext | null;
  initialAiPreferences?: UserAiPreferences;
  onSaveAiPreferences?: (prefs: UserAiPreferences) => void;
  coachMode: 'cyber' | 'english';
  onChangeCoachMode: (mode: 'cyber' | 'english') => void;
  allowEnglishAi?: boolean;
  allowSpeech?: boolean;
  samjhoMode?: boolean;
}

const PROVIDER_SHORT_BADGE: Record<AiProviderId, string> = {
  'freellmapi-desktop': 'Local :31415',
  'freellmapi-server': 'Proxy :3001',
  gemini: 'Google AI + WWW',
  groq: 'Fast Free Tier',
  openrouter: 'Multi-Model',
  ollama: '100% Local',
  custom: 'Custom OpenAI',
};

export function AiTutorDrawer({
  isOpen,
  onClose,
  activeChapter,
  allChapters,
  pinnedQuestion,
  autoPrompt,
  onConsumeAutoPrompt,
  onUnpinQuestion,
  onOpenChapter,
  userContext = null,
  initialAiPreferences,
  onSaveAiPreferences,
  coachMode,
  onChangeCoachMode,
  allowEnglishAi = true,
  allowSpeech = true,
  samjhoMode = false,
}: AiTutorDrawerProps) {
  const [config, setConfig] = useState<AiConfig>(() => {
    const fallback = loadAiConfig();
    if (!initialAiPreferences) return { ...fallback, apiKey: '' };
    const mergedProfiles: AiConfig['profiles'] = {};
    for (const [k, v] of Object.entries(initialAiPreferences.profiles || {})) {
      if (v) {
        mergedProfiles[k as AiProviderId] = { baseUrl: v.baseUrl, model: v.model, apiKey: '' };
      }
    }
    return {
      ...DEFAULT_AI_CONFIG,
      ...initialAiPreferences,
      apiKey: '', // Never auto-fill API keys
      profiles: mergedProfiles,
    };
  });
  const [viewMode, setViewMode] = useState<'chat' | 'settings'>('chat');
  const [wideView, setWideView] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [showPinnedOptions, setShowPinnedOptions] = useState(false);
  const [detectedHint, setDetectedHint] = useState<string | null>(null);

  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const [liveModels, setLiveModels] = useState<string[]>([]);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [modelsError, setModelsError] = useState<string | null>(null);

  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    saveAiConfig(config);
    if (onSaveAiPreferences) {
      const strippedProfiles: UserAiPreferences['profiles'] = {};
      for (const [k, v] of Object.entries(config.profiles || {})) {
        if (v) strippedProfiles[k as AiProviderId] = { baseUrl: v.baseUrl, model: v.model };
      }
      onSaveAiPreferences({
        engine: config.engine,
        knowledgeMode: config.knowledgeMode,
        replyLang: config.replyLang,
        providerId: config.providerId,
        baseUrl: config.baseUrl,
        model: config.model,
        temperature: config.temperature,
        enableWebSearchInWww: config.enableWebSearchInWww,
        profiles: strippedProfiles,
      });
    }
  }, [
    config.engine,
    config.knowledgeMode,
    config.replyLang,
    config.providerId,
    config.baseUrl,
    config.model,
    config.temperature,
    config.enableWebSearchInWww,
    config.profiles,
  ]);

  useEffect(() => {
    if (isOpen && viewMode === 'chat') {
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        inputRef.current?.focus();
      }, 80);
    }
  }, [messages.length, isOpen, viewMode]);

  const activePreset = getPreset(config.providerId);

  const switchProvider = (nextId: AiProviderId, preservePastedKey?: string) => {
    const preset = getPreset(nextId);
    setConfig((prev) => {
      const updatedProfiles = {
        ...prev.profiles,
        [prev.providerId]: {
          baseUrl: prev.baseUrl,
          apiKey: prev.apiKey,
          model: prev.model,
        },
      };
      const saved = updatedProfiles[nextId];
      return {
        ...prev,
        providerId: nextId,
        baseUrl: saved?.baseUrl || preset.defaultBaseUrl,
        apiKey: preservePastedKey !== undefined ? preservePastedKey : saved?.apiKey || '',
        model: saved?.model || preset.defaultModel,
        profiles: updatedProfiles,
      };
    });
    setTestResult(null);
    setLiveModels([]);
    setModelsError(null);
  };

  const handleApiKeyChange = (val: string) => {
    const detected = detectProviderFromKey(val);
    if (detected && detected !== config.providerId) {
      const targetPreset = getPreset(detected);
      setDetectedHint(`Auto-detected ${targetPreset.label} key — switched provider automatically.`);
      switchProvider(detected, val);
      return;
    }
    setDetectedHint(null);
    setConfig((c) => ({ ...c, apiKey: val }));
  };

  const handleFetchModels = async () => {
    setFetchingModels(true);
    setModelsError(null);
    const res = await fetchLiveModels(config);
    if (res.ok && res.models.length > 0) {
      setLiveModels(res.models.slice(0, 24));
      // If current model isn't in live models, keep or select the recommended first one if empty
      if (!config.model.trim() && res.models[0]) {
        setConfig((c) => ({ ...c, model: res.models[0] }));
      }
    } else {
      setModelsError(res.error || 'No live models returned.');
    }
    setFetchingModels(false);
  };

  const handleTestAndSave = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testAiProviderConnection(config);
    setTestResult({ ok: res.ok, message: res.message });
    if (res.ok) {
      setConfig((c) => ({
        ...c,
        engine: 'online',
        model: res.modelUsed || c.model,
      }));
    }
    setTesting(false);
  };

  const runPrompt = async (q: string, baseHistory: AiChatMessage[]) => {
    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...baseHistory, userMsg];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const t0 = performance.now();
      if (config.engine === 'online') {
        const res = await queryOnlineAiTutor({
          config,
          userQuery: q,
          history: baseHistory,
          activeChapter,
          allChapters,
          pinnedQuestion,
          knowledgeMode: config.knowledgeMode,
          userContext,
          coachMode,
        });

        if (res.ok && res.text.trim()) {
          const aiMsg: AiChatMessage = {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: res.text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            meta: {
              engineLabel: `${activePreset.label.split(' ')[0]} • ${res.modelUsed || config.model}`,
              knowledgeMode: config.knowledgeMode,
              latencyMs: res.latencyMs,
              citedChapters: res.citedChapters,
              webSources: res.webSources,
            },
          };
          setMessages([...nextHistory, aiMsg]);
          setLoading(false);
          return;
        }

        // Graceful fallback to Engine 1 Offline Smart Tutor (or Offline English Coach)
        const off =
          coachMode === 'english'
            ? generateOfflineEnglishCoachReply({
                userQuery: q,
                activeChapter,
                allChapters,
                pinnedQuestion,
                userContext,
              })
            : generateOfflineTutorReply({
                userQuery: q,
                activeChapter,
                allChapters,
                pinnedQuestion,
                replyLang: config.replyLang,
                knowledgeMode: config.knowledgeMode,
                userContext,
              });
        const fallbackBanner = `> **Online AI Note:** ${res.error}\n> Automatically answered offline below.\n\n`;
        const aiMsg: AiChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: fallbackBanner + off.content,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          meta: {
            engineLabel:
              coachMode === 'english'
                ? 'Offline English Coach (Fallback)'
                : 'Offline Book Tutor (Fallback)',
            knowledgeMode: 'books',
            latencyMs: Math.round(performance.now() - t0),
            citedChapters: off.citedChapters,
            fallbackUsed: true,
          },
        };
        setMessages([...nextHistory, aiMsg]);
        setLoading(false);
        return;
      }

      // Engine 1: 100% Offline Smart Tutor or Special English Coach
      const off =
        coachMode === 'english'
          ? generateOfflineEnglishCoachReply({
              userQuery: q,
              activeChapter,
              allChapters,
              pinnedQuestion,
              userContext,
            })
          : generateOfflineTutorReply({
              userQuery: q,
              activeChapter,
              allChapters,
              pinnedQuestion,
              replyLang: config.replyLang,
              knowledgeMode: config.knowledgeMode,
              userContext,
            });
      const aiMsg: AiChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: off.content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        meta: {
          engineLabel: coachMode === 'english' ? 'Offline English Coach' : 'Offline Book Tutor',
          knowledgeMode: 'books',
          latencyMs: Math.max(4, Math.round(performance.now() - t0)),
          citedChapters: off.citedChapters,
        },
      };
      setMessages([...nextHistory, aiMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (overrideText?: string) => {
    const q = (overrideText ?? input).trim();
    if (!q || loading) return;
    if (!overrideText) setInput('');
    if (viewMode !== 'chat') setViewMode('chat');
    await runPrompt(q, messages);
  };

  const handleRegenerate = async (assistantIdx: number) => {
    if (loading) return;
    // Find the user message immediately before this assistant message
    for (let i = assistantIdx - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        const prompt = messages[i].content;
        const prior = messages.slice(0, i);
        await runPrompt(prompt, prior);
        return;
      }
    }
  };

  // Auto-run prompt when user clicks "Ask AI" on any specific question
  useEffect(() => {
    if (isOpen && autoPrompt) {
      const promptToRun = autoPrompt;
      onConsumeAutoPrompt();
      setViewMode('chat');
      void handleSend(promptToRun);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, autoPrompt]);

  if (!isOpen) return null;

  const activeBrainMode: 'offline' | 'online-books' | 'online-www' =
    config.engine === 'offline'
      ? 'offline'
      : config.knowledgeMode === 'www'
      ? 'online-www'
      : 'online-books';

  const selectBrainMode = (mode: 'offline' | 'online-books' | 'online-www') => {
    if (mode === 'offline') {
      setConfig((c) => ({ ...c, engine: 'offline', knowledgeMode: 'books' }));
      return;
    }
    const nextKnowledge = mode === 'online-www' ? 'www' : 'books';
    setConfig((c) => ({ ...c, engine: 'online', knowledgeMode: nextKnowledge }));
    if (activePreset.requiresKey && !config.apiKey.trim()) {
      setViewMode('settings');
    }
  };

  const quickChips = pinnedQuestion
    ? [
        'Give a simple step-by-step breakdown',
        'Why are the other options incorrect?',
        'Give a 30-sec spoken interview answer',
        'Share a real SOC incident example',
      ]
    : coachMode === 'english'
    ? [
        "Check: Myself Nitesh, I didn't saw alert yesterday night",
        'Give a crisp self-introduction script',
        'How should I explain security concepts in interviews?',
        'Quiz me with 1 English test',
      ]
    : [
        activeChapter
          ? `Summarize key takeaways of ${activeChapter.code}`
          : 'Outline the SOC L2 interview roadmap',
        'Review my progress & weak topics',
        'Explain key CLI commands and flags',
        'Quiz me with 1 question',
      ];

  const statusPillText =
    config.engine === 'offline'
      ? `Offline • ${allChapters.length} Ch`
      : `${activePreset.label.split(' ')[0]} • ${config.model || activePreset.defaultModel}`;

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-black/75 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-testid="ai-tutor-drawer"
        className={`flex h-full w-full flex-col border-l border-zinc-800 bg-[#0b0b0e] shadow-2xl transition-all duration-200 ${
          wideView ? 'max-w-4xl' : 'max-w-2xl'
        }`}
      >
        {/* Top Studio Header */}
        <div className="border-b border-zinc-800 bg-[#111114] px-4 py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950">
                <Bot className="h-4 w-4 text-zinc-200" />
                <span
                  className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-[#111114] ${
                    config.engine === 'online' ? 'bg-emerald-400' : 'bg-zinc-400'
                  }`}
                />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[14px] font-semibold tracking-tight text-white">
                    {coachMode === 'english' ? 'English AI Coach' : 'StdHacker AI Tutor'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewMode((v) => (v === 'settings' ? 'chat' : 'settings'))}
                    title="Configure Gemini / FreeLLMAPI / Groq / Ollama"
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] transition ${
                      config.engine === 'online'
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    <span className="max-w-[160px] truncate">{statusPillText}</span>
                  </button>
                </div>
                <div className="truncate text-[11px] text-zinc-500">
                  {userContext ? `${userContext.userName} (${userContext.completionPct}%) • ` : ''}
                  {activeChapter
                    ? `${activeChapter.code} — ${activeChapter.title}`
                    : `${allChapters.length} Chapters indexed`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setWideView((w) => !w)}
                title={wideView ? 'Compact Width' : 'Expand Wide View'}
                className="hidden sm:inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 transition hover:border-zinc-700 hover:text-white"
              >
                {wideView ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setViewMode((v) => (v === 'settings' ? 'chat' : 'settings'))}
                title="API & Provider Setup (Gemini, FreeLLMAPI, Groq, Ollama)"
                className={`inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition ${
                  viewMode === 'settings'
                    ? 'sidebar-active-pill font-semibold'
                    : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700 hover:text-white'
                }`}
              >
                <Settings className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">API Setup</span>
              </button>
              {messages.length > 0 && viewMode === 'chat' && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  title="Clear Chat History"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI Tutor"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 transition hover:border-zinc-700 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Minimal Segmented Controls: Track + Engine + Language */}
          {viewMode === 'chat' && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => onChangeCoachMode('cyber')}
                    className={`rounded-md px-2 py-1 font-medium transition ${
                      coachMode === 'cyber'
                        ? 'bg-zinc-800 text-white font-semibold'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Cyber
                  </button>
                  {allowEnglishAi && (
                    <button
                      type="button"
                      onClick={() => onChangeCoachMode('english')}
                      className={`rounded-md px-2 py-1 font-medium transition ${
                        coachMode === 'english'
                          ? 'bg-zinc-800 text-white font-semibold'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      English Coach
                    </button>
                  )}
                </div>

                <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => selectBrainMode('offline')}
                    title="Offline search across local indexed book chapters"
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition ${
                      activeBrainMode === 'offline'
                        ? 'bg-white text-black font-semibold'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <WifiOff className="h-3 w-3" />
                    Offline
                  </button>
                  <button
                    type="button"
                    onClick={() => selectBrainMode('online-books')}
                    title="Online model grounded strictly on StdHacker book notes"
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition ${
                      activeBrainMode === 'online-books'
                        ? 'bg-white text-black font-semibold'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <BookOpen className="h-3 w-3" />
                    App Books
                  </button>
                  <button
                    type="button"
                    onClick={() => selectBrainMode('online-www')}
                    title="Online model with open WWW grounding"
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition ${
                      activeBrainMode === 'online-www'
                        ? 'bg-white text-black font-semibold'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Globe className="h-3 w-3" />
                    WWW
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setConfig((c) => ({
                    ...c,
                    replyLang: c.replyLang === 'hinglish' ? 'english' : 'hinglish',
                  }))
                }
                title="Switch reply language between Hinglish and Technical English"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
              >
                <Languages className="h-3 w-3 text-zinc-400" />
                {config.replyLang === 'hinglish' ? 'Hinglish' : 'English'}
              </button>
            </div>
          )}
        </div>

        {/* VIEW 1: Dedicated Clean API Setup Screen */}
        {viewMode === 'settings' ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 text-xs">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setViewMode('chat')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Chat
              </button>
              <span className="font-mono text-[10px] text-zinc-500">
                Local Vault • Session Key Only
              </span>
            </div>

            {/* Provider Card Picker */}
            <div className="space-y-2">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                1. Choose AI Provider
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {AI_PROVIDER_PRESETS.map((p) => {
                  const selected = config.providerId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => switchProvider(p.id)}
                      className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                        selected
                          ? 'sidebar-active-row font-semibold'
                          : 'border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-700 hover:text-white'
                      }`}
                    >
                      <span className="font-semibold text-xs leading-tight">
                        {p.label.split(' (')[0]}
                      </span>
                      <span className="mt-1 rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                        {PROVIDER_SHORT_BADGE[p.id]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Key & Endpoint Card */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <Cpu className="h-4 w-4 text-zinc-400" />
                  2. Credentials &amp; Model ({activePreset.label})
                </span>
              </div>

              {detectedHint && (
                <div className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-[11px] text-zinc-300">
                  {detectedHint}
                </div>
              )}

              <label className="block space-y-1.5">
                <span className="text-[11px] font-medium text-zinc-300">
                  API Key{' '}
                  {activePreset.requiresKey
                    ? '(No autofill • session-only; URLs & models stay saved)'
                    : '(Optional for local Ollama)'}
                </span>
                <div className="flex gap-1.5">
                  <input
                    type={showKey ? 'text' : 'password'}
                    name="stdhacker-session-key"
                    autoComplete="new-password"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    value={config.apiKey}
                    onChange={(e) => handleApiKeyChange(e.target.value)}
                    placeholder={activePreset.keyPlaceholder}
                    className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-zinc-100 outline-none focus:border-zinc-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((s) => !s)}
                    className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-zinc-400 hover:text-white"
                  >
                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1.5">
                  <span className="text-[11px] font-medium text-zinc-300">Model ID</span>
                  <input
                    value={config.model}
                    onChange={(e) => setConfig((c) => ({ ...c, model: e.target.value }))}
                    placeholder={activePreset.defaultModel}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-zinc-100 outline-none focus:border-zinc-500"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="text-[11px] font-medium text-zinc-300">API Base URL</span>
                  <input
                    value={config.baseUrl}
                    onChange={(e) => setConfig((c) => ({ ...c, baseUrl: e.target.value }))}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-zinc-200 outline-none focus:border-zinc-500"
                  />
                </label>
              </div>

              {/* Suggested + Live Fetched Model Chips */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-zinc-400">Recommended Fast Models</span>
                  <button
                    type="button"
                    disabled={fetchingModels}
                    onClick={() => void handleFetchModels()}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3 w-3 ${fetchingModels ? 'animate-spin' : ''}`} />
                    {fetchingModels ? 'Fetching...' : 'Fetch Live Models'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(liveModels.length > 0 ? liveModels : activePreset.suggestedModels).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setConfig((c) => ({ ...c, model: m }))}
                      className={`rounded-md border px-2.5 py-1 font-mono text-[10px] transition ${
                        config.model === m
                          ? 'sidebar-active-pill font-semibold'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-white'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                {modelsError && (
                  <div className="text-[11px] text-amber-300">{modelsError}</div>
                )}
              </div>

              <label className="flex items-center gap-2 pt-1 text-[11px] text-zinc-300">
                <input
                  type="checkbox"
                  checked={config.enableWebSearchInWww}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, enableWebSearchInWww: e.target.checked }))
                  }
                  className="rounded border-zinc-700"
                />
                Enable Live WWW Search Grounding when using WWW Mode
              </label>

              <div className="text-[11px] text-zinc-500">{activePreset.helperNote}</div>

              {testResult && (
                <div
                  className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-[11px] ${
                    testResult.ok
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                  }`}
                >
                  {testResult.ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <span className="leading-relaxed">{testResult.message}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => {
                    setConfig((c) => ({ ...c, engine: 'offline', knowledgeMode: 'books' }));
                    setViewMode('chat');
                  }}
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2 font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
                >
                  Use Offline Tutor
                </button>
                <button
                  type="button"
                  disabled={testing}
                  onClick={() => void handleTestAndSave()}
                  className="btn-primary-mono inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-semibold transition disabled:opacity-50"
                >
                  <Wifi className="h-3.5 w-3.5" />
                  {testing ? 'Testing Connection...' : 'Test & Enable Online AI'}
                </button>
                {testResult?.ok && (
                  <button
                    type="button"
                    onClick={() => setViewMode('chat')}
                    className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                  >
                    Start Chatting -&gt;
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* VIEW 2: Polished Study Chat Interface */
          <>
            {/* Rich Pinned Question Card */}
            {pinnedQuestion && (
              <div className="border-b border-zinc-800 bg-zinc-900/70 px-4 py-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-zinc-700 bg-zinc-950 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-zinc-300">
                        {pinnedQuestion.kind === 'mcq' ? 'Pinned MCQ' : 'Interview Q&A'}
                      </span>
                      {pinnedQuestion.chapterCode && (
                        <span className="font-mono text-[10px] text-zinc-500">
                          {pinnedQuestion.chapterCode}
                        </span>
                      )}
                      {pinnedQuestion.options && (
                        <button
                          type="button"
                          onClick={() => setShowPinnedOptions((s) => !s)}
                          className="inline-flex items-center gap-0.5 text-[10px] text-zinc-400 hover:text-white hover:underline"
                        >
                          {showPinnedOptions ? 'Hide Options' : 'See Options'}
                          {showPinnedOptions ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          )}
                        </button>
                      )}
                    </div>
                    <div className="text-zinc-100 font-medium leading-snug">
                      {pinnedQuestion.question}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onUnpinQuestion}
                    title="Unpin Question"
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 px-2 py-1 text-[10px] text-zinc-300 transition hover:border-zinc-700 hover:text-white"
                  >
                    <PinOff className="h-3 w-3" />
                    Unpin
                  </button>
                </div>

                {showPinnedOptions && pinnedQuestion.options && (
                  <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2 pt-2.5 border-t border-zinc-800">
                    {pinnedQuestion.options.map((opt, idx) => {
                      const isRight = idx === pinnedQuestion.correctIndex;
                      return (
                        <div
                          key={opt}
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] ${
                            isRight
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 font-medium'
                              : 'border-zinc-800 bg-zinc-950/70 text-zinc-400'
                          }`}
                        >
                          <span className="font-mono mr-1.5 text-zinc-500">
                            {String.fromCharCode(65 + idx)})
                          </span>
                          {opt}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Chat Feed */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {messages.length === 0 && (
                <div className="space-y-3 py-1">
                  {/* Editorial Context Card */}
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3.5 space-y-1">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      {coachMode === 'english'
                        ? 'Spoken English & Grammar Coach'
                        : activeChapter
                        ? `Context • ${activeChapter.code}`
                        : `Local Study Index • ${allChapters.length} Chapters`}
                    </div>
                    <div className="text-[13px] font-semibold text-white">
                      {coachMode === 'english'
                        ? 'Fix grammar, tighten interview answers, or drill daily sentences'
                        : activeChapter
                        ? activeChapter.title
                        : 'Ask across all books, CLI commands, and interview scenarios'}
                    </div>
                    <p className="text-[11px] leading-relaxed text-zinc-400">
                      {config.engine === 'offline'
                        ? 'Offline engine searches indexed StdHacker chapters and commands locally with zero internet dependency.'
                        : config.knowledgeMode === 'www'
                        ? 'Online mode with live WWW search grounding via your configured API provider.'
                        : 'Online mode grounded strictly on StdHacker curriculum material.'}
                    </p>
                  </div>

                  {/* Clean Starter Action Grid */}
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() =>
                        void handleSend(
                          coachMode === 'english'
                            ? "Check & fix this sentence: Myself Nitesh, I didn't saw the alert yesterday night."
                            : activeChapter
                            ? `Explain ${activeChapter.code} (${activeChapter.title}) with a simple real-world intuition.`
                            : 'Explain core SOC L1 vs L2 analyst responsibilities clearly.'
                        )
                      }
                      className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5 text-left transition hover:border-zinc-600 hover:bg-zinc-900"
                    >
                      <BookOpen className="h-4 w-4 text-zinc-300 mb-2" />
                      <div className="text-xs font-semibold text-white">
                        {coachMode === 'english' ? 'Fix My English' : 'Simple Summary'}
                      </div>
                      <div className="mt-0.5 text-[11px] text-zinc-400 leading-snug">
                        {coachMode === 'english' ? 'Sentence mistakes & fixes' : 'Core concept intuition'}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void handleSend(
                          coachMode === 'english'
                            ? 'Write a clean 45-second interview self-introduction script.'
                            : activeChapter
                            ? `List essential CLI commands and flags from ${activeChapter.code}.`
                            : 'Summarize essential commands across Zeek, Suricata, tshark, and Windows Event IDs.'
                        )
                      }
                      className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5 text-left transition hover:border-zinc-600 hover:bg-zinc-900"
                    >
                      <Terminal className="h-4 w-4 text-zinc-300 mb-2" />
                      <div className="text-xs font-semibold text-white">
                        {coachMode === 'english' ? 'Self-Intro Script' : 'CLI & Syntax'}
                      </div>
                      <div className="mt-0.5 text-[11px] text-zinc-400 leading-snug">
                        {coachMode === 'english' ? 'Ready interview intro' : 'Commands & flags'}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void handleSend(
                          coachMode === 'english'
                            ? 'Quiz me with 1 English practice test'
                            : 'Quiz me with 1 interview practice question'
                        )
                      }
                      className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5 text-left transition hover:border-zinc-600 hover:bg-zinc-900"
                    >
                      <Bot className="h-4 w-4 text-zinc-300 mb-2" />
                      <div className="text-xs font-semibold text-white">
                        {coachMode === 'english' ? 'English Test Drill' : 'Interview Drill'}
                      </div>
                      <div className="mt-0.5 text-[11px] text-zinc-400 leading-snug">
                        {coachMode === 'english' ? 'No-jargon sentence drill' : 'Practice quiz'}
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {messages.map((m, idx) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`rounded-xl border px-4 py-3 ${
                      m.role === 'user'
                        ? 'max-w-[82%] border-zinc-700 bg-zinc-800 text-[13px] text-white'
                        : 'w-full border-zinc-800/90 bg-[#0e0e12] text-zinc-200'
                    }`}
                  >
                    {m.role === 'user' ? (
                      <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                    ) : (
                      <MarkdownContent markdown={m.content} showSamjho={samjhoMode} compact={true} />
                    )}
                  </div>

                  {m.role === 'assistant' && m.meta && (
                    <div className="mt-1.5 flex w-full flex-wrap items-center justify-between gap-2 px-0.5 text-[10px] text-zinc-500">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 font-mono text-zinc-400">
                          {m.meta.engineLabel}
                          {m.meta.latencyMs !== undefined ? ` • ${m.meta.latencyMs}ms` : ''}
                        </span>
                        <span className="rounded-md border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 font-mono text-zinc-300">
                          {m.meta.knowledgeMode === 'www' ? 'WWW' : 'Books'}
                        </span>
                        {m.meta.fallbackUsed && (
                          <button
                            type="button"
                            onClick={() => setViewMode('settings')}
                            className="rounded-md border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-amber-300 hover:bg-amber-500/20"
                          >
                            Fix API Setup
                          </button>
                        )}
                        {m.meta.citedChapters?.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onOpenChapter(c.id)}
                            className="rounded-md border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-zinc-200 transition hover:border-zinc-500 hover:text-white"
                          >
                            Open {c.code} -&gt;
                          </button>
                        ))}
                        {m.meta.webSources?.map((w, wIdx) => (
                          <a
                            key={wIdx}
                            href={w.url}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => {
                              e.preventDefault();
                              void openExternalUrl(w.url);
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-zinc-300 transition hover:border-zinc-600 hover:text-white"
                          >
                            <ExternalLink className="h-2.5 w-2.5" />
                            {w.title.slice(0, 26)}
                          </a>
                        ))}
                      </div>

                      <div className="flex items-center gap-1">
                        {allowSpeech && (
                          <button
                            type="button"
                            onClick={() => {
                              const quoted = m.content.match(/"([^"\n]{8,180})"/);
                              const cleanSpeech = quoted
                                ? quoted[1]
                                : m.content.replace(/[*`#>-]/g, ' ').slice(0, 260);
                              const lang = detectTextSpeechLang(cleanSpeech);
                              void speakAudioText(cleanSpeech, { lang, rate: 0.92 });
                            }}
                            title="Listen Aloud (Hindi / English Audio)"
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-zinc-300 transition hover:border-zinc-700 hover:text-white"
                          >
                            <Volume2 className="h-2.5 w-2.5" />
                            Listen
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            void copyTextToClipboard(m.content);
                            setCopiedId(m.id);
                            setTimeout(() => setCopiedId(null), 1200);
                          }}
                          title="Copy Answer"
                          className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-zinc-400 transition hover:border-zinc-700 hover:text-white"
                        >
                          {copiedId === m.id ? (
                            <Check className="h-2.5 w-2.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-2.5 w-2.5" />
                          )}
                          {copiedId === m.id ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => void handleRegenerate(idx)}
                          title="Regenerate Answer"
                          className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-zinc-400 transition hover:border-zinc-700 hover:text-white disabled:opacity-40"
                        >
                          <RotateCcw className="h-2.5 w-2.5" />
                          Retry
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs text-zinc-300">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  {config.engine === 'online'
                    ? config.knowledgeMode === 'www'
                      ? `Searching WWW & querying ${config.model || activePreset.defaultModel}...`
                      : `Reading your books & asking ${config.model || activePreset.defaultModel}...`
                    : `Searching ${allChapters.length} book chapters offline...`}
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick Prompt Strip + Composer */}
            <div className="border-t border-zinc-800 bg-[#0b0b0e] px-4 py-3 space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
                {quickChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => void handleSend(chip)}
                    disabled={loading}
                    className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 text-[11px] text-zinc-300 transition hover:border-zinc-600 hover:text-white disabled:opacity-50"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <div className="flex items-end gap-2 rounded-xl border border-zinc-700/80 bg-zinc-950 p-2 transition focus-within:border-zinc-500">
                <textarea
                  ref={inputRef}
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void handleSend();
                    }
                  }}
                  placeholder={
                    coachMode === 'english'
                      ? 'Paste or type an English sentence to inspect (e.g., I didn\'t saw the alert)...'
                      : activeBrainMode === 'online-www'
                      ? 'Ask anything across WWW / global model (Enter to send)...'
                      : 'Ask a question about this chapter or concept...'
                  }
                  className="flex-1 resize-none bg-transparent px-2 py-1 text-xs text-white placeholder-zinc-500 outline-none"
                />
                <button
                  type="button"
                  disabled={!input.trim() || loading}
                  onClick={() => void handleSend()}
                  aria-label="Send Message"
                  className="btn-primary-mono inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition disabled:opacity-35"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
