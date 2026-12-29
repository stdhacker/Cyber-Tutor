import type {
  AiChatMessage,
  AiConfig,
  AiKnowledgeMode,
  AiProviderId,
  BookChapter,
  PinnedQuestion,
  UserStudyContext,
} from '../types/studio';
import { retrieveBookContext } from './bookRag';
import { getEnglishCoachSystemPrompt } from './englishAiCoach';
import { isCapacitorNative } from './platform';
import { formatUserContextForPrompt } from './userContext';

export interface ProviderPresetMeta {
  id: AiProviderId;
  label: string;
  providerType: 'gemini-native' | 'openai-compat';
  defaultBaseUrl: string;
  defaultModel: string;
  suggestedModels: string[];
  requiresKey: boolean;
  keyPlaceholder: string;
  helperNote: string;
}

export const AI_PROVIDER_PRESETS: ProviderPresetMeta[] = [
  {
    id: 'freellmapi-desktop',
    label: 'FreeLLMAPI (Desktop App)',
    providerType: 'openai-compat',
    defaultBaseUrl: 'http://127.0.0.1:31415/v1',
    defaultModel: 'gpt-oss-20b',
    suggestedModels: ['gpt-oss-20b', 'gemma-4-26b-a4b', 'qwen-3.8-27b', 'gpt-oss-120b', 'auto:fast', 'auto'],
    requiresKey: true,
    keyPlaceholder: 'freellmapi-your-unified-key',
    helperNote: 'Local FreeLLMAPI desktop proxy (127.0.0.1:31415). gpt-oss-20b & gemma-4-26b-a4b reply in ~1.5–2.5s.',
  },
  {
    id: 'freellmapi-server',
    label: 'FreeLLMAPI (Server :3001)',
    providerType: 'openai-compat',
    defaultBaseUrl: 'http://localhost:3001/v1',
    defaultModel: 'gpt-oss-20b',
    suggestedModels: ['gpt-oss-20b', 'gemma-4-26b-a4b', 'qwen-3.8-27b', 'auto:fast', 'auto'],
    requiresKey: true,
    keyPlaceholder: 'freellmapi-your-unified-key',
    helperNote: 'Self-hosted FreeLLMAPI /v1/chat/completions proxy server.',
  },
  {
    id: 'gemini',
    label: 'Google Gemini (Native + WWW)',
    providerType: 'gemini-native',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-flash-lite-latest',
    suggestedModels: [
      'gemini-flash-lite-latest',
      'gemini-3.5-flash-lite',
      'gemini-3.5-flash',
      'gemma-4-26b-a4b-it',
      'gemma-4-31b-it',
    ],
    requiresKey: true,
    keyPlaceholder: 'AIzaSy... or AQ.Ab8R...',
    helperNote: 'Direct Gemini API — supports AIzaSy & AQ. keys with auto WWW search + model fallback.',
  },
  {
    id: 'groq',
    label: 'Groq Cloud (Fast Free Tier)',
    providerType: 'openai-compat',
    defaultBaseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'llama-3.3-70b-versatile',
    suggestedModels: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'qwen/qwen3-32b'],
    requiresKey: true,
    keyPlaceholder: 'gsk_...',
    helperNote: 'Ultra-fast OpenAI-compatible inference from console.groq.com.',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter (Multi-Model)',
    providerType: 'openai-compat',
    defaultBaseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'meta-llama/llama-3.3-70b-instruct:free',
    suggestedModels: [
      'meta-llama/llama-3.3-70b-instruct:free',
      'google/gemini-2.0-flash-exp:free',
    ],
    requiresKey: true,
    keyPlaceholder: 'sk-or-v1-...',
    helperNote: 'OpenRouter API supporting `:free` community endpoints.',
  },
  {
    id: 'ollama',
    label: 'Local Ollama (Offline LLM)',
    providerType: 'openai-compat',
    defaultBaseUrl: 'http://localhost:11434/v1',
    defaultModel: 'llama3.2',
    suggestedModels: ['llama3.2', 'qwen2.5:7b', 'mistral'],
    requiresKey: false,
    keyPlaceholder: '(optional / blank for local Ollama)',
    helperNote: '100% private offline LLM running locally via `ollama serve`.',
  },
  {
    id: 'custom',
    label: 'Custom OpenAI-Compatible API',
    providerType: 'openai-compat',
    defaultBaseUrl: 'https://api.example.com/v1',
    defaultModel: 'gpt-4o-mini',
    suggestedModels: ['gpt-4o-mini'],
    requiresKey: true,
    keyPlaceholder: 'sk-... or bearer token',
    helperNote: 'Any OpenAI `/v1/chat/completions` compatible gateway.',
  },
];

export const DEFAULT_AI_CONFIG: AiConfig = {
  engine: 'offline',
  knowledgeMode: 'books',
  replyLang: 'hinglish',
  providerId: 'freellmapi-desktop',
  baseUrl: 'http://127.0.0.1:31415/v1',
  apiKey: '',
  model: 'gpt-oss-20b',
  temperature: 0.3,
  enableWebSearchInWww: true,
  profiles: {},
};

export const AI_STORAGE_KEY = 'stdhacker-ai-config-v1';

export function detectProviderFromKey(rawKey: string): AiProviderId | null {
  const k = rawKey.trim();
  if (!k) return null;
  if (k.startsWith('freellmapi-')) return 'freellmapi-desktop';
  if (k.startsWith('AQ.') || k.startsWith('AIza')) return 'gemini';
  if (k.startsWith('gsk_')) return 'groq';
  if (k.startsWith('sk-or-')) return 'openrouter';
  return null;
}

export function loadAiConfig(): AiConfig {
  try {
    const raw = localStorage.getItem(AI_STORAGE_KEY);
    if (!raw) return DEFAULT_AI_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AiConfig>;
    const cleanProfiles: AiConfig['profiles'] = {};
    if (parsed.profiles && typeof parsed.profiles === 'object') {
      for (const [k, v] of Object.entries(parsed.profiles)) {
        if (v && typeof v === 'object') {
          cleanProfiles[k as AiProviderId] = {
            baseUrl: String((v as { baseUrl?: string }).baseUrl || ''),
            // Never auto-fill API keys from storage
            apiKey: '',
            model: String((v as { model?: string }).model || ''),
          };
        }
      }
    }
    const cfg = {
      ...DEFAULT_AI_CONFIG,
      ...parsed,
      // Enforce zero API key autofill on startup
      apiKey: '',
      profiles: cleanProfiles,
    };
    // Auto-migrate deprecated v1.3.0 Gemini model string
    if (cfg.providerId === 'gemini' && (cfg.model === 'gemini-2.5-flash' || cfg.model === 'gemini-2.0-flash')) {
      cfg.model = 'gemini-flash-lite-latest';
    }
    return cfg;
  } catch {
    return DEFAULT_AI_CONFIG;
  }
}

export function saveAiConfig(cfg: AiConfig): void {
  try {
    // Strip all API keys before persisting — keep only provider, URLs, and models
    const strippedProfiles: AiConfig['profiles'] = {};
    for (const [k, v] of Object.entries(cfg.profiles || {})) {
      if (v) {
        strippedProfiles[k as AiProviderId] = {
          baseUrl: v.baseUrl,
          apiKey: '',
          model: v.model,
        };
      }
    }
    const safeToSave: AiConfig = {
      ...cfg,
      apiKey: '',
      profiles: strippedProfiles,
    };
    localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(safeToSave));
  } catch {
    // ignore storage quota errors
  }
}

export function getPreset(providerId: AiProviderId): ProviderPresetMeta {
  return AI_PROVIDER_PRESETS.find((p) => p.id === providerId) || AI_PROVIDER_PRESETS[0];
}

function formatPinnedQuestionBlock(pinned: PinnedQuestion | null): string {
  if (!pinned) return '';
  if (pinned.kind === 'mcq' && pinned.options) {
    const opts = pinned.options
      .map((o, i) => `  ${String.fromCharCode(65 + i)}) ${o}`)
      .join('\n');
    const correct =
      pinned.correctIndex !== undefined
        ? `${String.fromCharCode(65 + pinned.correctIndex)}) ${pinned.options[pinned.correctIndex]}`
        : 'Not specified';
    return (
      `\nPINNED QUESTION THE STUDENT IS STUDYING:\n` +
      `Question: ${pinned.question}\n` +
      `Options:\n${opts}\n` +
      `Official Answer Key: ${correct}\n` +
      (pinned.explanation ? `Book Explanation: ${pinned.explanation}\n` : '')
    );
  }
  return (
    `\nPINNED INTERVIEW SCENARIO THE STUDENT IS STUDYING:\n` +
    `Question: ${pinned.question}\n` +
    (pinned.answer ? `Book Model Answer: ${pinned.answer}\n` : '')
  );
}

export interface OnlineAiResult {
  ok: boolean;
  text: string;
  modelUsed?: string;
  latencyMs?: number;
  citedChapters: { id: string; code: string; title: string }[];
  webSources?: { title: string; url: string }[];
  error?: string;
}

async function fetchLiveWebSnippetsClient(
  query: string
): Promise<{ title: string; url: string; snippet: string }[]> {
  if (!isCapacitorNative() || !query.trim()) return [];
  const results: { title: string; url: string; snippet: string }[] = [];
  const seen = new Set<string>();
  const stripHtml = (s: string) =>
    String(s || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/\s+/g, ' ')
      .trim();

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    const resp = await fetch(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query.slice(0, 180))}`,
      {
        headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36' },
        signal: ctrl.signal,
      }
    );
    clearTimeout(timer);
    if (resp.ok) {
      const html = await resp.text();
      const blocks = html.split(/class="result__body"/).slice(1, 6);
      for (const blk of blocks) {
        const hrefM = blk.match(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
        const snipM = blk.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/);
        if (hrefM) {
          let url = hrefM[1];
          const uddg = url.match(/uddg=([^&]+)/);
          if (uddg) {
            try {
              url = decodeURIComponent(uddg[1]);
            } catch {
              // keep raw
            }
          }
          const title = stripHtml(hrefM[2]);
          const snippet = snipM ? stripHtml(snipM[1]) : '';
          if (url.startsWith('http') && !seen.has(url)) {
            seen.add(url);
            results.push({ title: title || url, url, snippet });
          }
        }
      }
    }
  } catch {
    // ignore offline/timeout search failures
  }
  return results.slice(0, 4);
}

async function invokeAiTransport(payload: Record<string, unknown>): Promise<{
  ok: boolean;
  text?: string;
  modelUsed?: string;
  latencyMs?: number;
  webSources?: { title: string; url: string }[];
  error?: string;
}> {
  const api = (window as unknown as {
    stdhackerAPI?: { aiChat?: (p: Record<string, unknown>) => Promise<Record<string, unknown>> };
  }).stdhackerAPI;

  if (api?.aiChat) {
    const res = await api.aiChat(payload);
    return res as {
      ok: boolean;
      text?: string;
      modelUsed?: string;
      latencyMs?: number;
      webSources?: { title: string; url: string }[];
      error?: string;
    };
  }

  // Fallback for Vite web browser dev/preview outside Electron
  const t0 = Date.now();
  const providerType = payload.providerType as string;
  const baseUrl = String(payload.baseUrl || '').replace(/\/+$/, '');
  const apiKey = String(payload.apiKey || '').trim();
  const model = String(payload.model || 'auto').trim();
  let systemPrompt = String(payload.systemPrompt || '');
  const messages = (payload.messages as { role: string; content: string }[]) || [];
  const temperature = Number(payload.temperature ?? 0.3);
  const enableWebSearch = Boolean(payload.enableWebSearch);
  const webQuery = String(payload.webQuery || '');
  let webSources: { title: string; url: string }[] = [];

  if (enableWebSearch && providerType !== 'gemini-native' && webQuery && isCapacitorNative()) {
    const hits = await fetchLiveWebSnippetsClient(webQuery);
    if (hits.length > 0) {
      webSources = hits.map((h) => ({ title: h.title, url: h.url }));
      const formatted = hits
        .map((h, i) => `[Web ${i + 1}] ${h.title}\nURL: ${h.url}\nSnippet: ${h.snippet}`)
        .join('\n\n');
      systemPrompt += `\n\nLIVE WEB SEARCH RESULTS (WWW):\n${formatted}\nCite relevant live facts cleanly.`;
    }
  }

  if (providerType === 'gemini-native') {
    const callWebGemini = async (targetModel: string, withSearch: boolean) => {
      const cleanModel = targetModel.replace(/^models\//, '').trim();
      const url = `${baseUrl}/models/${encodeURIComponent(cleanModel)}:generateContent`;
      const body: Record<string, unknown> = {
        systemInstruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
        contents: messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        generationConfig: { temperature, maxOutputTokens: 4096 },
      };
      if (withSearch) body.tools = [{ google_search: {} }];
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 35000);
      try {
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify(body),
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        const d = await r.json().catch(() => ({}));
        return { r, d, cleanModel };
      } catch (err) {
        clearTimeout(timer);
        throw err;
      }
    };

    try {
      let { r, d, cleanModel } = await callWebGemini(model, enableWebSearch);
      if (!r.ok && enableWebSearch && [400, 403, 429].includes(r.status)) {
        ({ r, d, cleanModel } = await callWebGemini(cleanModel, false));
      }
      if (!r.ok && [404, 503].includes(r.status)) {
        for (const fb of ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite'].filter(
          (m) => m !== cleanModel
        )) {
          const next = await callWebGemini(fb, false);
          if (next.r.ok) {
            r = next.r;
            d = next.d;
            cleanModel = next.cleanModel;
            break;
          }
        }
      }
      if (!r.ok) return { ok: false, error: d?.error?.message || `HTTP ${r.status}` };
      const cand = d?.candidates?.[0];
      const parts = cand?.content?.parts || [];
      const text =
        parts
          .filter((p: { thought?: boolean; text?: string }) => !p.thought && typeof p.text === 'string')
          .map((p: { text?: string }) => p.text || '')
          .join('')
          .trim() ||
        parts.map((p: { text?: string }) => p.text || '').join('').trim();
      const chunks = cand?.groundingMetadata?.groundingChunks || [];
      const webSources = chunks
        .filter((c: { web?: { uri?: string } }) => c?.web?.uri)
        .map((c: { web: { title?: string; uri: string } }) => ({
          title: c.web.title || c.web.uri,
          url: c.web.uri,
        }));
      return { ok: true, text, modelUsed: cleanModel, webSources, latencyMs: Date.now() - t0 };
    } catch (err) {
      return { ok: false, error: String((err as Error)?.message || err), latencyMs: Date.now() - t0 };
    }
  }

  const url = baseUrl.endsWith('/chat/completions') ? baseUrl : `${baseUrl}/chat/completions`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;
  const fullMsgs = [
    ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
    ...messages,
  ];
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 45000);
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ model, messages: fullMsgs, temperature, max_tokens: 2048 }),
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return { ok: false, error: d?.error?.message || `HTTP ${r.status}` };
      return {
      ok: true,
      text: d?.choices?.[0]?.message?.content || '',
      modelUsed: d?.model || model,
      webSources,
      latencyMs: Date.now() - t0,
    };
  } catch (err) {
    clearTimeout(timer);
    const msg = String((err as Error)?.message || err);
    if (isCapacitorNative() && /127\.0\.0\.1|localhost/i.test(baseUrl)) {
      return {
        ok: false,
        error:
          'Localhost (127.0.0.1) PC proxy is not reachable on mobile. Open API Setup and pick Gemini, Groq, or OpenRouter (or use your PC LAN IP).',
        latencyMs: Date.now() - t0,
      };
    }
    return { ok: false, error: msg, latencyMs: Date.now() - t0 };
  }
}

export async function queryOnlineAiTutor(params: {
  config: AiConfig;
  userQuery: string;
  history: AiChatMessage[];
  activeChapter: BookChapter | null;
  allChapters: BookChapter[];
  pinnedQuestion: PinnedQuestion | null;
  knowledgeMode: AiKnowledgeMode;
  userContext?: UserStudyContext | null;
  coachMode?: 'cyber' | 'english';
}): Promise<OnlineAiResult> {
  const {
    config,
    userQuery,
    history,
    activeChapter,
    allChapters,
    pinnedQuestion,
    knowledgeMode,
    userContext = null,
    coachMode = 'cyber',
  } = params;
  const preset = getPreset(config.providerId);

  if (preset.requiresKey && !config.apiKey.trim()) {
    return {
      ok: false,
      text: '',
      citedChapters: [],
      error: `Missing API key for ${preset.label}. Open API Setup to paste your key or use Offline Books.`,
    };
  }

  const langInstruction =
    config.replyLang === 'hinglish'
      ? 'Explain in simple, friendly **Hinglish** (Roman Hindi + technical English cybersecurity terms like Zeek, ARP spoofing, SYN-SENT, etc.) so a beginner studying for SOC L1/L2 interviews remembers it effortlessly.'
      : 'Respond in **clean, crisp Technical Interview English** with clear structure, practical SOC/IR terminology, and exact commands where helpful.';

  const userProfileBlock = formatUserContextForPrompt(userContext);
  let citedChapters: { id: string; code: string; title: string }[] = [];
  let systemPrompt = '';

  if (coachMode === 'english') {
    const engChapters = allChapters.filter((c) => c.trackId === 'english');
    const ragPool = engChapters.length > 0 ? engChapters : allChapters;
    const rag =
      knowledgeMode === 'books'
        ? retrieveBookContext(
            `${userQuery} ${pinnedQuestion?.question || ''}`,
            ragPool,
            activeChapter?.trackId === 'english' ? activeChapter : null,
            3
          )
        : null;
    citedChapters = rag?.citedChapters ?? [];
    systemPrompt = getEnglishCoachSystemPrompt({
      replyLang: config.replyLang,
      userContext,
      activeChapter,
      pinnedQuestion,
      bookRagContext: rag?.promptContext,
    });
  } else if (knowledgeMode === 'books') {
    const ragQuery = `${userQuery} ${pinnedQuestion?.question || ''} ${pinnedQuestion?.explanation || ''}`;
    const rag = retrieveBookContext(ragQuery, allChapters, activeChapter, 4);
    citedChapters = rag.citedChapters;

    systemPrompt =
      `You are **StdHacker AI Tutor**, a senior SOC L2 / Incident Response mentor helping ${userContext?.userName || 'the student'} study strictly from their StdHacker curriculum.\n` +
      `MODE: **APP BOOKS & CHAPTER GROUNDED MODE**.\n` +
      `${langInstruction}\n` +
      userProfileBlock +
      `\nSTRICT RULES:\n` +
      `1. Base your explanation FIRST on the provided BOOK EXCERPTS and active chapter context below. Cite exact chapter codes (e.g., Ch 74, Ch 53) when referencing concepts.\n` +
      `2. If a PINNED QUESTION is present, clearly explain: (a) why the correct answer is right, (b) why the incorrect options fail, and (c) how to remember or speak this in a real SOC interview.\n` +
      `3. Include relevant exact CLI/SPL/tshark/Suricata commands when useful, without fabricating nonexistent flags.\n` +
      `4. If the student asks about their progress, weak areas, bookmarks, or personal notes, refer directly to the STUDENT PROFILE & STUDY CONTEXT above.\n` +
      (activeChapter
        ? `\nCURRENTLY OPEN CHAPTER: ${activeChapter.code} — ${activeChapter.title} (${activeChapter.volumeLabel})\n`
        : '') +
      formatPinnedQuestionBlock(pinnedQuestion) +
      `\nRELEVANT BOOK EXCERPTS FROM STDHACKER LIBRARY:\n${rag.promptContext}`;
  } else {
    // Open Web / WWW Global Knowledge Mode
    systemPrompt =
      `You are **StdHacker AI Tutor** operating in **WWW / GLOBAL KNOWLEDGE MODE** helping ${userContext?.userName || 'the student'}.\n` +
      `${langInstruction}\n` +
      userProfileBlock +
      `\nAnswer accurately using your full model knowledge and any attached LIVE WEB SEARCH RESULTS (WWW). ` +
      `Provide clear, up-to-date, practical cybersecurity / networking / OS explanations with real-world examples and commands. ` +
      (activeChapter
        ? `\nContext hint (user currently has open): ${activeChapter.code} — ${activeChapter.title}.`
        : '') +
      formatPinnedQuestionBlock(pinnedQuestion);
  }

  const recentMsgs = history
    .slice(-8)
    .map((m) => ({ role: m.role, content: m.content }));
  recentMsgs.push({ role: 'user', content: userQuery });

  const webQuery =
    knowledgeMode === 'www' && config.enableWebSearchInWww
      ? `${userQuery} ${pinnedQuestion?.question || ''}`.trim()
      : '';

  const res = await invokeAiTransport({
    providerType: preset.providerType,
    baseUrl: config.baseUrl,
    apiKey: config.apiKey,
    model: config.model || preset.defaultModel,
    messages: recentMsgs,
    systemPrompt,
    temperature: config.temperature,
    enableWebSearch: knowledgeMode === 'www' && config.enableWebSearchInWww,
    webQuery,
  });

  if (!res.ok) {
    return {
      ok: false,
      text: '',
      citedChapters,
      error: res.error || 'Online AI request failed.',
    };
  }

  return {
    ok: true,
    text: res.text || '',
    modelUsed: res.modelUsed || config.model,
    latencyMs: res.latencyMs,
    citedChapters,
    webSources: res.webSources,
  };
}

export async function fetchLiveModels(config: AiConfig): Promise<{
  ok: boolean;
  models: string[];
  error?: string;
}> {
  const preset = getPreset(config.providerId);
  if (preset.requiresKey && !config.apiKey.trim()) {
    return { ok: false, models: [], error: 'Enter API key first to fetch live models.' };
  }
  const api = (window as unknown as {
    stdhackerAPI?: { listModels?: (p: Record<string, unknown>) => Promise<{ ok: boolean; models: string[]; error?: string }> };
  }).stdhackerAPI;

  if (api?.listModels) {
    return api.listModels({
      providerType: preset.providerType,
      baseUrl: config.baseUrl,
      apiKey: config.apiKey,
    });
  }

  // Web browser fallback
  try {
    const cleanBase = config.baseUrl.replace(/\/+$/, '');
    if (preset.providerType === 'gemini-native') {
      const r = await fetch(`${cleanBase}/models?key=${encodeURIComponent(config.apiKey.trim())}`);
      const d = await r.json().catch(() => ({}));
      if (!r.ok) return { ok: false, models: [], error: d?.error?.message || `HTTP ${r.status}` };
      const models = (d.models || [])
        .filter(
          (m: { supportedGenerationMethods?: string[]; name?: string }) =>
            m.supportedGenerationMethods?.includes('generateContent') &&
            !/tts|image|embedding|aqa|imagen|veo|lyria/i.test(m.name || '')
        )
        .map((m: { name: string }) => m.name.replace(/^models\//, ''));
      return { ok: true, models };
    }
    const headers: Record<string, string> = {};
    if (config.apiKey.trim()) headers['Authorization'] = `Bearer ${config.apiKey.trim()}`;
    const r = await fetch(`${cleanBase}/models`, { headers });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return { ok: false, models: [], error: d?.error?.message || `HTTP ${r.status}` };
    const list = Array.isArray(d.data) ? d.data : [];
    const models = list
      .filter((m: { available?: boolean }) => m.available !== false)
      .map((m: { id: string }) => m.id);
    return { ok: true, models };
  } catch (err) {
    return { ok: false, models: [], error: String((err as Error)?.message || err) };
  }
}

export async function testAiProviderConnection(config: AiConfig): Promise<{
  ok: boolean;
  message: string;
  modelUsed?: string;
  latencyMs?: number;
}> {
  const preset = getPreset(config.providerId);
  if (preset.requiresKey && !config.apiKey.trim()) {
    return { ok: false, message: 'Please enter an API key first.' };
  }
  const res = await invokeAiTransport({
    providerType: preset.providerType,
    baseUrl: config.baseUrl,
    apiKey: config.apiKey,
    model: config.model || preset.defaultModel,
    messages: [{ role: 'user', content: 'Reply with strictly two words: CONNECTION OK' }],
    systemPrompt: 'Health check probe.',
    temperature: 0,
    enableWebSearch: false,
  });
  if (!res.ok) {
    return { ok: false, message: res.error || 'Connection failed.', latencyMs: res.latencyMs };
  }
  return {
    ok: true,
    modelUsed: res.modelUsed || config.model,
    message: `Connected (${res.modelUsed || config.model}) in ${res.latencyMs ?? 0}ms — "${(res.text || 'OK').slice(0, 40)}"`,
    latencyMs: res.latencyMs,
  };
}
