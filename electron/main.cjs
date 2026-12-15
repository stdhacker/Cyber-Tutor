const { app, BrowserWindow, shell, ipcMain } = require('electron');
const { execFile } = require('child_process');
const crypto = require('crypto');
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const path = require('path');
const fs = require('fs');

const isDev = !app.isPackaged;
let mainWindow = null;

function getNotesFilePath() {
  return path.join(app.getPath('userData'), 'stdhacker-studio-state.json');
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1120,
    minHeight: 720,
    backgroundColor: '#06090f',
    icon: path.join(__dirname, '../public/icon.png'),
    title: 'StdHacker v2.1 — Study & Fluency Studio (@n1tesh_0x)',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('stdhacker:getAppInfo', () => ({
  name: 'StdHacker',
  version: app.getVersion(),
  owner: 'Nitesh',
  instagram: '@n1tesh_0x',
  isPackaged: app.isPackaged,
  platform: process.platform,
  arch: process.arch,
  userDataPath: app.getPath('userData'),
}));

function getVaultFilePath() {
  return path.join(app.getPath('userData'), 'stdhacker-user-vault-v2.json');
}

ipcMain.handle('stdhacker:saveStateFile', (_event, jsonString) => {
  try {
    fs.writeFileSync(getNotesFilePath(), jsonString, 'utf8');
    return { ok: true, path: getNotesFilePath() };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
});

ipcMain.handle('stdhacker:loadStateFile', () => {
  try {
    const file = getNotesFilePath();
    if (!fs.existsSync(file)) return { ok: true, data: null };
    return { ok: true, data: fs.readFileSync(file, 'utf8') };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
});

ipcMain.handle('stdhacker:saveVaultFile', (_event, jsonString) => {
  try {
    fs.writeFileSync(getVaultFilePath(), jsonString, 'utf8');
    return { ok: true, path: getVaultFilePath() };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
});

ipcMain.handle('stdhacker:loadVaultFile', () => {
  try {
    const file = getVaultFilePath();
    if (!fs.existsSync(file)) return { ok: true, data: null };
    return { ok: true, data: fs.readFileSync(file, 'utf8') };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
});

// Lightweight live WWW snippet search helper for Open Web / WWW Chatbot Mode
async function fetchLiveWebSnippets(query) {
  const cleanQ = String(query || '').trim().slice(0, 220);
  if (!cleanQ) return [];
  const results = [];
  const seenUrls = new Set();

  // 1. DuckDuckGo HTML lightweight search (no API key needed)
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    const resp = await fetch(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(cleanQ)}`,
      {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        signal: ctrl.signal,
      }
    );
    clearTimeout(timer);
    if (resp.ok) {
      const html = await resp.text();
      const blocks = html.split(/class="result__body"/g).slice(1, 6);
      for (const blk of blocks) {
        const hrefM = blk.match(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
        const snipM = blk.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/(?:a|div|span)>/);
        if (hrefM) {
          let url = hrefM[1].replace(/&amp;/g, '&');
          const uddg = url.match(/[?&]uddg=([^&]+)/);
          if (uddg) url = decodeURIComponent(uddg[1]);
          const stripTags = (s) =>
            s.replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
          const title = stripTags(hrefM[2]);
          const snippet = snipM ? stripTags(snipM[1]) : '';
          if (url.startsWith('http') && !seenUrls.has(url)) {
            seenUrls.add(url);
            results.push({ title: title || url, url, snippet });
          }
        }
      }
    }
  } catch {
    // Ignore search timeout offline
  }

  return results.slice(0, 4);
}

async function callGeminiOnce({
  cleanBase,
  apiKey,
  modelName,
  contents,
  systemText,
  temperature,
  useGoogleSearch,
  signal,
}) {
  const cleanModel = String(modelName || 'gemini-flash-lite-latest')
    .replace(/^models\//, '')
    .trim();
  const url = `${cleanBase}/models/${encodeURIComponent(cleanModel)}:generateContent`;

  const body = {
    systemInstruction: systemText ? { parts: [{ text: systemText }] } : undefined,
    contents,
    generationConfig: {
      temperature: Number(temperature) || 0.3,
      maxOutputTokens: 4096,
    },
  };
  if (useGoogleSearch) {
    body.tools = [{ google_search: {} }];
  }

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': String(apiKey || '').trim(),
    },
    body: JSON.stringify(body),
    signal,
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    return {
      ok: false,
      status: resp.status,
      error: data?.error?.message || `Gemini HTTP ${resp.status}`,
    };
  }

  const cand = data?.candidates?.[0];
  const parts = cand?.content?.parts || [];
  const visibleText = parts
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('')
    .trim();
  const anyText = visibleText || parts.map((p) => p.text || '').join('').trim();

  const sources = [];
  const chunks = cand?.groundingMetadata?.groundingChunks || [];
  for (const ch of chunks) {
    if (ch?.web?.uri) {
      sources.push({ title: ch.web.title || ch.web.uri, url: ch.web.uri });
    }
  }

  return {
    ok: Boolean(anyText),
    status: resp.status,
    text: anyText || 'No response text returned from Gemini.',
    modelUsed: cleanModel,
    webSources: sources,
    error: anyText ? undefined : 'Empty candidate response from Gemini.',
  };
}

ipcMain.handle('stdhacker:listModels', async (_event, payload) => {
  try {
    const { providerType, baseUrl, apiKey } = payload || {};
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);

    if (providerType === 'gemini-native') {
      const cleanBase = String(
        baseUrl || 'https://generativelanguage.googleapis.com/v1beta'
      ).replace(/\/+$/, '');
      const cleanKey = String(apiKey || '').trim();
      const resp = await fetch(
        `${cleanBase}/models?key=${encodeURIComponent(cleanKey)}`,
        { signal: ctrl.signal }
      );
      clearTimeout(timer);
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        return { ok: false, models: [], error: data?.error?.message || `HTTP ${resp.status}` };
      }
      const models = (data.models || [])
        .filter(
          (m) =>
            Array.isArray(m.supportedGenerationMethods) &&
            m.supportedGenerationMethods.includes('generateContent') &&
            !/tts|image|embedding|aqa|imagen|veo|lyria/i.test(m.name || '')
        )
        .map((m) => String(m.name || '').replace(/^models\//, ''))
        .filter(Boolean);
      return { ok: true, models };
    }

    const cleanBase = String(baseUrl || 'http://127.0.0.1:31415/v1').replace(/\/+$/, '');
    const headers = {};
    if (apiKey && String(apiKey).trim()) {
      headers['Authorization'] = `Bearer ${String(apiKey).trim()}`;
    }
    const resp = await fetch(`${cleanBase}/models`, { headers, signal: ctrl.signal });
    clearTimeout(timer);
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      return { ok: false, models: [], error: data?.error?.message || `HTTP ${resp.status}` };
    }
    const rawList = Array.isArray(data.data) ? data.data : Array.isArray(data.models) ? data.models : [];
    const models = rawList
      .filter((m) => m.available !== false)
      .map((m) => String(m.id || m.name || '').trim())
      .filter(Boolean);
    return { ok: true, models };
  } catch (err) {
    return { ok: false, models: [], error: String(err?.message || err) };
  }
});

ipcMain.handle('stdhacker:aiChat', async (_event, payload) => {
  const start = Date.now();
  try {
    const {
      providerType, // 'gemini-native' | 'openai-compat'
      baseUrl,
      apiKey,
      model,
      messages,
      systemPrompt,
      temperature = 0.3,
      enableWebSearch = false,
      webQuery = '',
    } = payload || {};

    let webSources = [];
    let finalSystem = String(systemPrompt || '');

    if (enableWebSearch && providerType !== 'gemini-native' && webQuery) {
      const hits = await fetchLiveWebSnippets(webQuery);
      if (hits.length > 0) {
        webSources = hits.map((h) => ({ title: h.title, url: h.url }));
        const formatted = hits
          .map((h, i) => `[Web ${i + 1}] ${h.title}\nURL: ${h.url}\nSnippet: ${h.snippet}`)
          .join('\n\n');
        finalSystem += `\n\nLIVE WEB SEARCH RESULTS (WWW):\n${formatted}\nCite relevant live facts cleanly.`;
      }
    }

    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 75000);

    if (providerType === 'gemini-native') {
      const cleanBase = String(baseUrl || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, '');
      const cleanModel = String(model || 'gemini-flash-lite-latest').replace(/^models\//, '').trim();

      const contents = (messages || []).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '') }],
      }));

      let res = await callGeminiOnce({
        cleanBase,
        apiKey,
        modelName: cleanModel,
        contents,
        systemText: finalSystem,
        temperature,
        useGoogleSearch: Boolean(enableWebSearch),
        signal: ctrl.signal,
      });

      // Fallback 1: If native Google Search grounding hits quota (429) or permission/tool error, use DuckDuckGo live snippets instead
      if (!res.ok && enableWebSearch && [400, 403, 429].includes(res.status)) {
        let geminiSystem = finalSystem;
        if (webQuery) {
          const hits = await fetchLiveWebSnippets(webQuery);
          if (hits.length > 0) {
            webSources = hits.map((h) => ({ title: h.title, url: h.url }));
            const formatted = hits
              .map((h, i) => `[Web ${i + 1}] ${h.title}\nURL: ${h.url}\nSnippet: ${h.snippet}`)
              .join('\n\n');
            geminiSystem += `\n\nLIVE WEB SEARCH RESULTS (WWW):\n${formatted}\nCite relevant live facts cleanly.`;
          }
        }
        res = await callGeminiOnce({
          cleanBase,
          apiKey,
          modelName: cleanModel,
          contents,
          systemText: geminiSystem,
          temperature,
          useGoogleSearch: false,
          signal: ctrl.signal,
        });
      }

      // Fallback 2: If chosen model is retired (404) or overloaded (503), auto-switch to working Gemini flash-lite models
      if (!res.ok && [404, 503].includes(res.status)) {
        const fallbacks = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3.5-flash'].filter(
          (m) => m !== cleanModel
        );
        for (const fb of fallbacks) {
          const attempt = await callGeminiOnce({
            cleanBase,
            apiKey,
            modelName: fb,
            contents,
            systemText: finalSystem,
            temperature,
            useGoogleSearch: false,
            signal: ctrl.signal,
          });
          if (attempt.ok) {
            res = attempt;
            break;
          }
        }
      }

      clearTimeout(timeout);
      if (!res.ok) {
        return {
          ok: false,
          error: res.error || `Gemini HTTP ${res.status}`,
          latencyMs: Date.now() - start,
        };
      }

      return {
        ok: true,
        text: res.text,
        modelUsed: res.modelUsed,
        webSources: res.webSources?.length ? res.webSources : webSources,
        latencyMs: Date.now() - start,
      };
    }

    // OpenAI-compatible (FreeLLMAPI Desktop/Server, Groq, OpenRouter, Ollama, Custom)
    const cleanBase = String(baseUrl || 'http://127.0.0.1:31415/v1').replace(/\/+$/, '');
    const url = cleanBase.endsWith('/chat/completions')
      ? cleanBase
      : `${cleanBase}/chat/completions`;

    const headers = { 'Content-Type': 'application/json' };
    if (apiKey && String(apiKey).trim()) {
      headers['Authorization'] = `Bearer ${String(apiKey).trim()}`;
    }

    const fullMessages = [];
    if (finalSystem) fullMessages.push({ role: 'system', content: finalSystem });
    for (const m of messages || []) {
      fullMessages.push({ role: m.role, content: String(m.content || '') });
    }

    const runOpenAiOnce = async (targetModel) => {
      const r = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: String(targetModel || 'gpt-oss-20b').trim(),
          messages: fullMessages,
          temperature: Number(temperature) || 0.3,
          max_tokens: 2048,
        }),
        signal: ctrl.signal,
      });
      const d = await r.json().catch(() => ({}));
      return { r, d };
    };

    const primaryModel = String(model || 'gpt-oss-20b').trim();
    let { r: resp, d: data } = await runOpenAiOnce(primaryModel);

    // If local FreeLLMAPI upstream returns 502/503 on a pinned failing route or slow auto, fall back to reliable fast models
    const isFreeLlmApi = /127\.0\.0\.1:31415|localhost:3001/i.test(cleanBase);
    if (!resp.ok && isFreeLlmApi && [502, 503, 504].includes(resp.status)) {
      for (const fb of ['gpt-oss-20b', 'gemma-4-26b-a4b', 'qwen-3.8-27b'].filter((m) => m !== primaryModel)) {
        const next = await runOpenAiOnce(fb);
        if (next.r.ok) {
          resp = next.r;
          data = next.d;
          break;
        }
      }
    }

    clearTimeout(timeout);

    if (!resp.ok) {
      return {
        ok: false,
        error: data?.error?.message || data?.message || `HTTP ${resp.status} from ${cleanBase}`,
        latencyMs: Date.now() - start,
      };
    }

    const text =
      data?.choices?.[0]?.message?.content ||
      data?.message?.content ||
      'Empty response returned from endpoint.';

    return {
      ok: true,
      text,
      modelUsed: data?.model || primaryModel,
      webSources,
      latencyMs: Date.now() - start,
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.name === 'AbortError' ? 'Request timed out (75s).' : String(err?.message || err),
      latencyMs: Date.now() - start,
    };
  }
});

// ================= BILINGUAL NEURAL AUDIO & HINDI CONCEPT TRANSLATOR ENGINE =================
const EDGE_VOICE_MAP = {
  swara: 'hi-IN-SwaraNeural',
  madhur: 'hi-IN-MadhurNeural',
  neerja: 'en-IN-NeerjaNeural',
  prabhat: 'en-IN-PrabhatNeural',
  aria: 'en-US-AriaNeural',
  guy: 'en-US-GuyNeural',
};
const ttsAudioCache = new Map();
const hindiTranslateCache = new Map();

function setBoundedCache(map, key, val, limit = 150) {
  if (map.size >= limit) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
  map.set(key, val);
}

function cleanTextForTts(raw) {
  return String(raw || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[#>*_~|]/g, ' ')
    .replace(/->/g, ' to ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSpeechChunks(text, maxLen = 170) {
  const clean = cleanTextForTts(text);
  if (!clean) return [];
  const sentences = clean.split(/(?<=[.!?।;])\s+|\n+/);
  const chunks = [];
  let buf = '';
  for (const s of sentences) {
    if (!s) continue;
    if ((buf + ' ' + s).trim().length <= maxLen) {
      buf = (buf + ' ' + s).trim();
    } else {
      if (buf) chunks.push(buf);
      if (s.length <= maxLen) {
        buf = s;
      } else {
        // Hard-wrap long clauses by words
        const words = s.split(/\s+/);
        let wBuf = '';
        for (const w of words) {
          if ((wBuf + ' ' + w).trim().length <= maxLen) {
            wBuf = (wBuf + ' ' + w).trim();
          } else {
            if (wBuf) chunks.push(wBuf);
            wBuf = w.slice(0, maxLen);
          }
        }
        buf = wBuf;
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks.slice(0, 28);
}

function synthesizeWindowsSapiWav(text, targetLang) {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') {
      resolve({ ok: false, error: 'Offline SAPI TTS is only available on Windows.' });
      return;
    }
    const safeText = cleanTextForTts(text).slice(0, 2400);
    if (!safeText) {
      resolve({ ok: false, error: 'Nothing to speak.' });
      return;
    }
    const preferCulture = targetLang === 'hi' ? 'hi-' : 'en-';
    const b64Text = Buffer.from(safeText, 'utf8').toString('base64');
    const psScript = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$txt = [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String('${b64Text}'))
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices = $s.GetInstalledVoices() | Where-Object { $_.Enabled }
$picked = $voices | Where-Object { $_.VoiceInfo.Culture.Name -like '${preferCulture}*' } | Select-Object -First 1
if (-not $picked) { $picked = $voices | Where-Object { $_.VoiceInfo.Culture.Name -like 'en-*' } | Select-Object -First 1 }
if ($picked) { $s.SelectVoice($picked.VoiceInfo.Name) }
$ms = New-Object System.IO.MemoryStream
$s.SetOutputToWaveStream($ms)
$s.Speak($txt)
[System.Convert]::ToBase64String($ms.ToArray())
$ms.Dispose()
$s.Dispose()
`;
    const encodedCmd = Buffer.from(psScript, 'utf16le').toString('base64');
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-EncodedCommand', encodedCmd],
      { maxBuffer: 25 * 1024 * 1024, timeout: 25000 },
      (err, stdout) => {
        if (err || !stdout || !stdout.trim()) {
          resolve({ ok: false, error: err ? String(err.message || err) : 'SAPI returned empty audio.' });
          return;
        }
        resolve({
          ok: true,
          mime: 'audio/wav',
          dataUrls: [`data:audio/wav;base64,${stdout.trim()}`],
          source: 'windows-sapi-offline',
        });
      }
    );
  });
}

async function synthesizeEdgeNeural(text, voiceShortName) {
  const chunks = splitSpeechChunks(text, 650);
  if (chunks.length === 0) throw new Error('Empty text for Edge Neural TTS');

  const dataUrls = [];
  let tts = null;
  try {
    for (const chunk of chunks) {
      const cacheKey = `${voiceShortName}::${chunk}`;
      if (ttsAudioCache.has(cacheKey)) {
        dataUrls.push(ttsAudioCache.get(cacheKey));
        continue;
      }
      if (!tts) {
        tts = new MsEdgeTTS({ connectionTimeoutMs: 10000, synthesisTimeoutMs: 25000 });
        await tts.setMetadata(voiceShortName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      }
      const buf = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Edge TTS timeout')), 20000);
        try {
          const { audioStream } = tts.toStream(chunk);
          const parts = [];
          audioStream.on('data', (d) => parts.push(d));
          audioStream.on('end', () => {
            clearTimeout(timer);
            const merged = Buffer.concat(parts);
            if (merged.length < 150) reject(new Error('Empty Edge audio buffer'));
            else resolve(merged);
          });
          audioStream.on('error', (err) => {
            clearTimeout(timer);
            reject(err);
          });
        } catch (err) {
          clearTimeout(timer);
          reject(err);
        }
      });
      const dataUrl = `data:audio/mpeg;base64,${buf.toString('base64')}`;
      setBoundedCache(ttsAudioCache, cacheKey, dataUrl, 160);
      dataUrls.push(dataUrl);
    }
  } finally {
    try {
      if (tts) tts.close();
    } catch {
      // ignore close error
    }
  }
  return { ok: true, mime: 'audio/mpeg', dataUrls, source: 'edge-neural-tts' };
}

ipcMain.handle('stdhacker:ttsAudio', async (_event, payload) => {
  const { text, lang = 'en-IN', voice = '', preferOffline = false } = payload || {};
  const clean = cleanTextForTts(text);
  if (!clean) return { ok: false, error: 'Empty text.' };

  if (!preferOffline) {
    // 1. Primary Realistic Studio Neural Voice (Microsoft Edge Read Aloud Neural TTS - Free, No Key Needed)
    const defaultVoice =
      lang === 'hi'
        ? 'hi-IN-SwaraNeural'
        : lang === 'en-US'
        ? 'en-US-AriaNeural'
        : 'en-IN-NeerjaNeural';
    const pickedVoice = EDGE_VOICE_MAP[voice] || defaultVoice;
    try {
      const edgeRes = await synthesizeEdgeNeural(clean, pickedVoice);
      if (edgeRes.ok && edgeRes.dataUrls.length > 0) return edgeRes;
    } catch {
      // Fall through cleanly to Google TTS / offline SAPI
    }

    // 2. Backup Online TTS (Google Translate MP3)
    try {
      const chunks = splitSpeechChunks(clean, 170);
      const dataUrls = [];
      const tl = lang === 'hi' ? 'hi' : lang === 'en-US' ? 'en-US' : 'en-IN';
      for (const ch of chunks) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 7000);
        const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(
          tl
        )}&q=${encodeURIComponent(ch)}`;
        const resp = await fetch(url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (!resp.ok) throw new Error(`TTS HTTP ${resp.status}`);
        const buf = Buffer.from(await resp.arrayBuffer());
        if (buf.length < 200) throw new Error('Empty audio buffer');
        dataUrls.push(`data:audio/mpeg;base64,${buf.toString('base64')}`);
      }
      if (dataUrls.length > 0) {
        return { ok: true, mime: 'audio/mpeg', dataUrls, source: 'google-tts-backup' };
      }
    } catch {
      // Fall through cleanly to 100% offline Windows SAPI WAV
    }
  }

  // 3. 100% Offline Windows SAPI WAV Fallback
  return synthesizeWindowsSapiWav(clean, lang);
});

ipcMain.handle('stdhacker:translateToHindi', async (_event, payload) => {
  const { text = '', heading = '' } = payload || {};
  const clean = cleanTextForTts(text).slice(0, 1500);
  if (!clean) return { ok: false, error: 'Empty text for Hindi explanation.' };

  const cacheKey = `${heading}::${clean}`;
  if (hindiTranslateCache.has(cacheKey)) {
    return { ok: true, hindiText: hindiTranslateCache.get(cacheKey), cached: true };
  }

  try {
    const chunks = splitSpeechChunks(clean, 400).slice(0, 4);
    const outParts = [];
    for (const chunk of chunks) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        chunk
      )}&langpair=en|hi`;
      const resp = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!resp.ok) throw new Error(`Translate HTTP ${resp.status}`);
      const json = await resp.json();
      const translated = String(json?.responseData?.translatedText || '').trim();
      if (!translated || /MYMEMORY WARNING/i.test(translated)) {
        throw new Error('Translation quota limit reached temporarily.');
      }
      outParts.push(translated);
    }

    const intro = heading ? `${heading}. आइए इसे आसान हिंदी में समझते हैं। ` : '';
    const merged = `${intro}${outParts.join(' ')}`.replace(/\s+/g, ' ').trim();
    setBoundedCache(hindiTranslateCache, cacheKey, merged, 150);
    return { ok: true, hindiText: merged };
  } catch (err) {
    return { ok: false, error: String(err?.message || err) };
  }
});

const ACCESS_PIN_DIGESTS = {
  '36f2ab9285466a98177e2b1493e484a7b8500f15e43ff61210317fb63bdb8a12': 'full',
  '756da8e93e9e2c5e3e7aa06bf3e39385ac5865bc29e78c67482e7ea6e21b7a7d': 'no-english',
  'a4eb08af6782b34d54c2044d2fefb4c0155bcfde573ee6fa3a7a27fc740dc11d': 'no-speech',
  '5a840ebfffdbb299f4fff52f25544077f36ea563f590936a8b0dc5d5151b6ddf': 'no-ai-no-speech',
  '219c01d1e6dc4a1945e53f8f77ff0e96ec376cc4c5a0e351f7cb0ce38cd8da13': 'net12-english',
};

ipcMain.handle('stdhacker:verifyAppPin', (_event, rawPin) => {
  const clean = String(rawPin || '').trim();
  if (!clean) return { ok: false, tierId: null };
  const digest = crypto.createHash('sha256').update(`stdhacker-lock:${clean}`).digest('hex');
  const tierId = ACCESS_PIN_DIGESTS[digest] || null;
  return { ok: Boolean(tierId), tierId };
});

ipcMain.handle('stdhacker:openExternal', async (_event, targetUrl) => {
  const url = String(targetUrl || '').trim();
  if (/^(https?:\/\/|mailto:)/i.test(url)) {
    await shell.openExternal(url);
    return { ok: true };
  }
  return { ok: false };
});

app.whenReady().then(() => {
  createMainWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
