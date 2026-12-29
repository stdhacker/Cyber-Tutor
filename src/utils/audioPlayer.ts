import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { isCapacitorNative } from './platform';

export type SpeechLang = 'hi' | 'en-IN' | 'en-US' | 'auto';
export type VoiceId = 'swara' | 'madhur' | 'neerja' | 'prabhat' | 'aria' | 'guy';

export interface VoicePreset {
  id: VoiceId;
  label: string;
  lang: 'hi' | 'en-IN' | 'en-US';
  description: string;
}

export const VOICE_PRESETS: VoicePreset[] = [
  { id: 'swara', label: 'Swara — Hindi Neural (Natural F)', lang: 'hi', description: 'Microsoft Hindi Neural Voice' },
  { id: 'madhur', label: 'Madhur — Hindi Neural (Natural M)', lang: 'hi', description: 'Microsoft Hindi Neural Male' },
  { id: 'neerja', label: 'Neerja — Indian Eng Neural (F)', lang: 'en-IN', description: 'Microsoft Indian English Neural' },
  { id: 'prabhat', label: 'Prabhat — Indian Eng Neural (M)', lang: 'en-IN', description: 'Microsoft Indian English Male' },
  { id: 'aria', label: 'Aria — US Eng Neural (F)', lang: 'en-US', description: 'Microsoft US English Neural' },
  { id: 'guy', label: 'Guy — US Eng Neural (M)', lang: 'en-US', description: 'Microsoft US English Male' },
];

export interface ChapterAudioSegment {
  id: string;
  title: string;
  spokenText: string;
  lang: 'hi' | 'en-IN';
  isSamjho: boolean;
  lineIdx: number;
}

const HINGLISH_HINT_RE =
  /\b(samjho|hai|hain|hota|hoti|hote|aap|aapka|aapko|matlab|jaise|kyon|kyonki|lekin|isliye|tarah|baad|pehle|beech|bolna|bolo|padho|seekho|hum|tum|yeh|woh|karta|karti|karte|raha|rahi|rahe|wala|wali|wale|bina|bilkul|chahiye|nahi|mat|sirf|sabse|bahut|thoda)\b/i;

const DEVANAGARI_RE = /[\u0900-\u097F]/;

export function detectTextSpeechLang(text: string): 'hi' | 'en-IN' {
  if (DEVANAGARI_RE.test(text)) return 'hi';
  const hits = text.match(new RegExp(HINGLISH_HINT_RE.source, 'gi'));
  return hits && hits.length >= 2 ? 'hi' : 'en-IN';
}

export function cleanTextForDisplayOrSpeech(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_~|]/g, ' ')
    .replace(/->/g, ' to ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseChapterAudioSegments(
  chapterTitle: string,
  markdown: string,
  mode: 'explain-hindi' | 'bilingual' | 'english' | 'samjho'
): ChapterAudioSegment[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const segments: ChapterAudioSegment[] = [];

  let currentHeading = chapterTitle;
  let headingLineIdx = 0;
  let normalBuf: string[] = [];
  let i = 0;

  const flushNormal = () => {
    const joined = cleanTextForDisplayOrSpeech(normalBuf.join(' '));
    normalBuf = [];
    if (joined.length < 25) return;
    if (mode === 'samjho') return;
    segments.push({
      id: `seg-${segments.length + 1}`,
      title: currentHeading,
      spokenText: `${currentHeading}. ${joined}`.slice(0, 1400),
      lang: detectTextSpeechLang(joined),
      isSamjho: false,
      lineIdx: headingLineIdx,
    });
  };

  while (i < lines.length) {
    const line = lines[i];

    // Skip fenced code blocks during spoken narration
    if (line.trimStart().startsWith('```')) {
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith('```')) i++;
      i++;
      continue;
    }

    // Stop before raw Chapter Question/Answer key footer
    if (/^##\s+Chapter\s+\d+\s+Questions/i.test(line.trim())) {
      break;
    }

    const hMatch = line.match(/^#{1,3}\s+(.*)$/);
    if (hMatch) {
      flushNormal();
      currentHeading = hMatch[1].replace(/[*`]/g, '').trim();
      headingLineIdx = i;
      i++;
      continue;
    }

    // Blockquote / SAMJHO box
    if (line.trimStart().startsWith('>')) {
      const qLines: string[] = [];
      while (i < lines.length && lines[i].trimStart().startsWith('>')) {
        qLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      const rawBlock = qLines.join(' ').trim();
      const isSamjho = /samjho/i.test(rawBlock);
      const cleanBox = cleanTextForDisplayOrSpeech(
        rawBlock.replace(/^\*\*SAMJHO[^*]*\*\*/i, '')
      );
      if (cleanBox.length >= 20) {
        if (isSamjho) {
          if (mode === 'bilingual' || mode === 'samjho' || mode === 'explain-hindi') {
            flushNormal();
            segments.push({
              id: `seg-${segments.length + 1}`,
              title: `Samjho (Hindi Summary): ${currentHeading}`,
              spokenText: cleanBox.slice(0, 1200),
              lang: 'hi',
              isSamjho: true,
              lineIdx: i,
            });
          }
        } else if (mode !== 'samjho') {
          normalBuf.push(cleanBox);
        }
      }
      continue;
    }

    // Table rows -> summarize readable pairs cleanly
    if (line.trim().startsWith('|')) {
      if (!/^\s*\|[\s:|-]+\|\s*$/.test(line)) {
        const cells = line
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => cleanTextForDisplayOrSpeech(c))
          .filter(Boolean);
        if (cells.length >= 2 && !/^(word|term|galat|who|type|reason|#)$/i.test(cells[0])) {
          normalBuf.push(cells.slice(0, 3).join(': ') + '.');
        }
      }
      i++;
      continue;
    }

    if (line.trim() && !/^---+$/.test(line.trim())) {
      normalBuf.push(line.trim());
    }
    i++;
  }
  flushNormal();

  return segments.slice(0, 45);
}

// In-memory cache for translated Hindi concept explanations
const hindiClientCache = new Map<string, string>();

export async function translateConceptToHindi(
  heading: string,
  text: string
): Promise<{ ok: boolean; hindiText: string; translated: boolean; error?: string }> {
  const clean = cleanTextForDisplayOrSpeech(text).slice(0, 1400);
  if (!clean) return { ok: false, hindiText: '', translated: false, error: 'Empty text' };

  // Already Hinglish / Devanagari Hindi -> no external translation needed
  if (detectTextSpeechLang(clean) === 'hi') {
    return { ok: true, hindiText: clean, translated: false };
  }

  const key = `${heading}::${clean}`;
  if (hindiClientCache.has(key)) {
    return { ok: true, hindiText: hindiClientCache.get(key)!, translated: true };
  }

  const api = (window as unknown as {
    stdhackerAPI?: {
      translateToHindi?: (p: {
        text: string;
        heading?: string;
      }) => Promise<{ ok: boolean; hindiText?: string; error?: string }>;
    };
  }).stdhackerAPI;

  if (api?.translateToHindi) {
    const res = await api.translateToHindi({ heading, text: clean });
    if (res.ok && res.hindiText) {
      hindiClientCache.set(key, res.hindiText);
      return { ok: true, hindiText: res.hindiText, translated: true };
    }
    return { ok: false, hindiText: clean, translated: false, error: res.error };
  }

  // Browser preview fallback using MyMemory
  try {
    const chunk = clean.slice(0, 440);
    const resp = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=en|hi`
    );
    if (resp.ok) {
      const json = (await resp.json()) as { responseData?: { translatedText?: string } };
      const t = String(json?.responseData?.translatedText || '').trim();
      if (t && !/MYMEMORY WARNING/i.test(t)) {
        const merged = heading ? `${heading}. ${t}` : t;
        hindiClientCache.set(key, merged);
        return { ok: true, hindiText: merged, translated: true };
      }
    }
  } catch {
    // ignore offline fallback
  }

  return { ok: false, hindiText: clean, translated: false };
}

// Shared HTMLAudio / Browser Speech controller so only one track plays at a time
let currentAudioEl: HTMLAudioElement | null = null;
let playbackToken = 0;

export function stopAllAudioPlayback() {
  playbackToken++;
  if (currentAudioEl) {
    try {
      currentAudioEl.pause();
      currentAudioEl.src = '';
    } catch {
      // ignore
    }
    currentAudioEl = null;
  }
  if (isCapacitorNative()) {
    void TextToSpeech.stop().catch(() => undefined);
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function splitNativeSpeechChunks(text: string, maxLen = 2800): string[] {
  const clean = cleanTextForDisplayOrSpeech(text);
  if (!clean) return [];
  const sentences = clean.split(/(?<=[.!?।])\s+/);
  const chunks: string[] = [];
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
        for (let i = 0; i < s.length; i += maxLen) {
          chunks.push(s.slice(i, i + maxLen));
        }
        buf = '';
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

async function speakWithCapacitorTts(
  text: string,
  lang: 'hi' | 'en-IN' | 'en-US',
  rate: number,
  myToken: number
): Promise<{ ok: boolean; source: string; error?: string }> {
  const chunks = splitNativeSpeechChunks(text, 2800);
  if (chunks.length === 0) return { ok: false, source: 'android-tts', error: 'Empty text' };

  const locale = lang === 'hi' ? 'hi-IN' : lang === 'en-US' ? 'en-US' : 'en-IN';
  const clampedRate = Math.min(2.0, Math.max(0.5, Number(rate) || 0.95));

  try {
    for (const chunk of chunks) {
      if (myToken !== playbackToken) return { ok: false, source: 'android-tts' };
      await TextToSpeech.speak({
        text: chunk,
        lang: locale,
        rate: clampedRate,
        pitch: 1.0,
        volume: 1.0,
        category: 'ambient',
      });
    }
    return { ok: myToken === playbackToken, source: 'android-native-tts' };
  } catch (err) {
    return {
      ok: false,
      source: 'android-tts',
      error: String((err as Error)?.message || err),
    };
  }
}

function speakWithBrowserSpeech(
  text: string,
  lang: 'hi' | 'en-IN' | 'en-US',
  rate: number,
  myToken: number
): Promise<{ ok: boolean; source: string }> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve({ ok: false, source: 'none' });
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleanTextForDisplayOrSpeech(text).slice(0, 1400));
      const voices = window.speechSynthesis.getVoices();
      const prefPrefix = lang === 'hi' ? 'hi' : 'en';
      const picked =
        voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase())) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(prefPrefix));
      if (picked) utter.voice = picked;
      utter.lang = picked?.lang || (lang === 'hi' ? 'hi-IN' : 'en-US');
      utter.rate = rate;
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        resolve({ ok, source: 'browser-speech' });
      };
      utter.onend = () => done(myToken === playbackToken);
      utter.onerror = () => done(false);
      setTimeout(() => {
        if (!settled && !window.speechSynthesis.speaking) done(false);
      }, 1500);
      window.speechSynthesis.speak(utter);
    } catch {
      resolve({ ok: false, source: 'none' });
    }
  });
}

function playDataUrlQueue(
  dataUrls: string[],
  rate: number,
  myToken: number
): Promise<boolean> {
  return new Promise((resolve) => {
    let idx = 0;
    const playNext = () => {
      if (myToken !== playbackToken) {
        resolve(false);
        return;
      }
      if (idx >= dataUrls.length) {
        currentAudioEl = null;
        resolve(true);
        return;
      }
      const audio = new Audio(dataUrls[idx]);
      audio.playbackRate = rate;
      currentAudioEl = audio;
      audio.onended = () => {
        idx++;
        playNext();
      };
      audio.onerror = () => {
        currentAudioEl = null;
        resolve(false);
      };
      audio.play().catch(() => {
        currentAudioEl = null;
        resolve(false);
      });
    };
    playNext();
  });
}

let speechAccessEnabled = true;

export function setSpeechAccessEnabled(enabled: boolean): void {
  speechAccessEnabled = enabled;
  if (!enabled) {
    stopAllAudioPlayback();
  }
}

export async function speakAudioText(
  text: string,
  options?: {
    lang?: SpeechLang;
    voice?: VoiceId;
    rate?: number;
    preferOffline?: boolean;
  }
): Promise<{ ok: boolean; source?: string; error?: string }> {
  if (!speechAccessEnabled) {
    return { ok: false, error: 'Speech system is disabled for this passcode.' };
  }
  const clean = cleanTextForDisplayOrSpeech(text);
  if (!clean) return { ok: false, error: 'Nothing to read.' };

  stopAllAudioPlayback();
  const myToken = playbackToken;
  const rate = options?.rate ?? 0.95;
  const resolvedLang: 'hi' | 'en-IN' | 'en-US' =
    !options?.lang || options.lang === 'auto'
      ? detectTextSpeechLang(clean)
      : options.lang;

  const chosenVoice: VoiceId =
    options?.voice ||
    (resolvedLang === 'hi' ? 'swara' : resolvedLang === 'en-US' ? 'aria' : 'neerja');

  const api = (window as unknown as {
    stdhackerAPI?: {
      ttsAudio?: (p: {
        text: string;
        lang: string;
        voice?: string;
        preferOffline?: boolean;
      }) => Promise<{ ok: boolean; dataUrls?: string[]; source?: string; error?: string }>;
    };
  }).stdhackerAPI;

  if (api?.ttsAudio) {
    const res = await api.ttsAudio({
      text: clean,
      lang: resolvedLang,
      voice: chosenVoice,
      preferOffline: options?.preferOffline ?? false,
    });
    if (myToken !== playbackToken) return { ok: false, error: 'Cancelled' };
    if (res.ok && res.dataUrls && res.dataUrls.length > 0) {
      const completed = await playDataUrlQueue(res.dataUrls, rate, myToken);
      return { ok: completed, source: res.source };
    }
    return { ok: false, error: res.error || 'Audio synthesis failed.' };
  }

  // Native Android / iOS Capacitor TTS engine
  if (isCapacitorNative()) {
    const capRes = await speakWithCapacitorTts(clean, resolvedLang, rate, myToken);
    if (capRes.ok || myToken !== playbackToken) {
      return { ok: capRes.ok, source: capRes.source, error: capRes.error };
    }
  }

  // Browser fallback (e.g. Vite web preview)
  const webRes = await speakWithBrowserSpeech(clean, resolvedLang, rate, myToken);
  return { ok: webRes.ok, source: webRes.source };
}
