import {
  FileText,
  Languages,
  ListTree,
  Loader2,
  Mic,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  parseChapterAudioSegments,
  speakAudioText,
  stopAllAudioPlayback,
  translateConceptToHindi,
  VOICE_PRESETS,
  type VoiceId,
} from '../../utils/audioPlayer';

type AudioTeacherMode = 'explain-hindi' | 'bilingual' | 'english' | 'samjho';

export interface TopicPlayRequest {
  heading: string;
  lineIdx: number;
  nonce: number;
}

interface ChapterAudioTeacherBarProps {
  chapterId: string;
  chapterTitle: string;
  markdown: string;
  trackId?: string;
  defaultLanguageMode?: AudioTeacherMode;
  topicPlayRequest?: TopicPlayRequest | null;
  stopRequestNonce?: number;
  onPlayingHeadingChange?: (heading: string | null) => void;
  onCollapse?: () => void;
}

export function ChapterAudioTeacherBar({
  chapterId,
  chapterTitle,
  markdown,
  trackId,
  defaultLanguageMode,
  topicPlayRequest,
  stopRequestNonce = 0,
  onPlayingHeadingChange,
  onCollapse,
}: ChapterAudioTeacherBarProps) {
  const initialMode: AudioTeacherMode =
    defaultLanguageMode ?? (trackId === 'english' ? 'bilingual' : 'explain-hindi');

  const [langMode, setLangMode] = useState<AudioTeacherMode>(initialMode);
  const [hindiVoice, setHindiVoice] = useState<VoiceId>('swara');
  const [englishVoice, setEnglishVoice] = useState<VoiceId>('neerja');
  const [rate, setRate] = useState<number>(0.95);
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [loadingAudio, setLoadingAudio] = useState<boolean>(false);
  const [voiceSource, setVoiceSource] = useState<string>('');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const [liveScript, setLiveScript] = useState<string>('');
  const [singleTopicOnly, setSingleTopicOnly] = useState<boolean>(false);

  const runSessionRef = useRef<number>(0);
  const singleOnlyRef = useRef<boolean>(false);
  singleOnlyRef.current = singleTopicOnly;

  const segments = useMemo(
    () => parseChapterAudioSegments(chapterTitle, markdown, langMode),
    [chapterTitle, markdown, langMode]
  );

  // Reset default mode cleanly when switching between Technical vs English tracks
  useEffect(() => {
    if (!defaultLanguageMode) {
      setLangMode(trackId === 'english' ? 'bilingual' : 'explain-hindi');
    }
  }, [trackId, defaultLanguageMode]);

  // Stop audio when switching chapters or unmounting
  useEffect(() => {
    runSessionRef.current++;
    stopAllAudioPlayback();
    setPlaying(false);
    setLoadingAudio(false);
    setActiveIdx(0);
    setStatusError(null);
    setLiveScript('');
    onPlayingHeadingChange?.(null);
  }, [chapterId]);

  useEffect(() => {
    return () => {
      runSessionRef.current++;
      stopAllAudioPlayback();
      onPlayingHeadingChange?.(null);
    };
  }, []);

  const handleStop = () => {
    runSessionRef.current++;
    stopAllAudioPlayback();
    setPlaying(false);
    setLoadingAudio(false);
    onPlayingHeadingChange?.(null);
  };

  useEffect(() => {
    if (stopRequestNonce > 0) {
      handleStop();
    }
  }, [stopRequestNonce]);

  const toggleAudioStateRef = useRef({ playing: false, activeIdx: 0 });
  toggleAudioStateRef.current = { playing, activeIdx };

  useEffect(() => {
    const onToggleAudio = () => {
      if (toggleAudioStateRef.current.playing) {
        handleStop();
      } else {
        void playFromIndex(toggleAudioStateRef.current.activeIdx);
      }
    };
    window.addEventListener('stdhacker:toggle-audio', onToggleAudio);
    return () => window.removeEventListener('stdhacker:toggle-audio', onToggleAudio);
  }, [chapterId, langMode, rate, hindiVoice, englishVoice]);

  const playFromIndex = async (
    startIndex: number,
    overrideSegments?: typeof segments,
    overrideMode?: AudioTeacherMode,
    playJustThisTopic?: boolean
  ) => {
    const segList = overrideSegments ?? segments;
    const modeNow = overrideMode ?? langMode;
    if (segList.length === 0) return;

    const clampedStart = Math.max(0, Math.min(startIndex, segList.length - 1));
    const session = ++runSessionRef.current;
    setPlaying(true);
    setStatusError(null);

    const endLimit =
      playJustThisTopic ?? singleOnlyRef.current ? clampedStart + 1 : segList.length;

    for (let idx = clampedStart; idx < endLimit; idx++) {
      if (runSessionRef.current !== session) return;
      const seg = segList[idx];
      setActiveIdx(idx);
      setLoadingAudio(true);
      onPlayingHeadingChange?.(seg.title);

      let textToSpeak = seg.spokenText;
      let targetLang: 'hi' | 'en-IN' | 'en-US' = seg.lang;
      let pickedVoice: VoiceId = seg.lang === 'hi' ? hindiVoice : englishVoice;

      if (modeNow === 'explain-hindi') {
        if (!seg.isSamjho) {
          const tr = await translateConceptToHindi(seg.title, seg.spokenText);
          if (runSessionRef.current !== session) return;
          if (tr.ok && tr.hindiText) {
            textToSpeak = tr.hindiText;
            targetLang = 'hi';
            pickedVoice = hindiVoice;
          }
        } else {
          targetLang = 'hi';
          pickedVoice = hindiVoice;
        }
      } else if (modeNow === 'english') {
        targetLang = englishVoice === 'aria' || englishVoice === 'guy' ? 'en-US' : 'en-IN';
        pickedVoice = englishVoice;
      } else if (modeNow === 'samjho') {
        targetLang = 'hi';
        pickedVoice = hindiVoice;
      }

      setLiveScript(textToSpeak);

      const res = await speakAudioText(textToSpeak, {
        lang: targetLang,
        voice: pickedVoice,
        rate,
      });

      if (runSessionRef.current !== session) return;
      setLoadingAudio(false);
      if (res.source) setVoiceSource(res.source);
      if (!res.ok) {
        if (res.error && res.error !== 'Cancelled') {
          setStatusError(res.error);
        }
        setPlaying(false);
        onPlayingHeadingChange?.(null);
        return;
      }
    }

    if (runSessionRef.current === session) {
      setPlaying(false);
      setLoadingAudio(false);
      onPlayingHeadingChange?.(null);
    }
  };

  // Handle direct click on any heading inside Chapter Theory ("Speak Topic" button!)
  useEffect(() => {
    if (!topicPlayRequest) return;
    const reqClean = topicPlayRequest.heading.toLowerCase().trim();
    const isSamjhoReq = reqClean.includes('samjho');
    const targetMode: AudioTeacherMode =
      langMode === 'samjho' && !isSamjhoReq
        ? trackId === 'english'
          ? 'bilingual'
          : 'explain-hindi'
        : langMode;

    const targetSegments =
      targetMode !== langMode
        ? parseChapterAudioSegments(chapterTitle, markdown, targetMode)
        : segments;

    if (targetMode !== langMode) {
      setLangMode(targetMode);
    }

    if (targetSegments.length === 0) return;

    // Match exact heading text first, then partial match, then nearest section at/after lineIdx
    let matchIdx = targetSegments.findIndex(
      (s) => s.title.toLowerCase().trim() === reqClean
    );
    if (matchIdx < 0) {
      matchIdx = targetSegments.findIndex(
        (s) =>
          s.title.toLowerCase().includes(reqClean) ||
          reqClean.includes(s.title.toLowerCase())
      );
    }
    if (matchIdx < 0) {
      matchIdx = targetSegments.findIndex((s) => s.lineIdx >= topicPlayRequest.lineIdx);
    }
    if (matchIdx < 0) {
      matchIdx = Math.max(0, targetSegments.length - 1);
    }

    void playFromIndex(matchIdx, targetSegments, targetMode);
  }, [topicPlayRequest]);

  if (segments.length === 0) return null;
  const currentSeg = segments[Math.min(activeIdx, segments.length - 1)];

  const sourceBadge =
    voiceSource === 'edge-neural-tts'
      ? 'Studio Neural Voice'
      : voiceSource === 'google-tts-backup'
      ? 'Online Backup Voice'
      : voiceSource === 'windows-sapi-offline'
      ? 'Offline Windows Voice'
      : voiceSource === 'browser-speech'
      ? 'Browser Speech'
      : '';

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 rounded-lg border border-zinc-800 bg-zinc-950/90 px-3 py-2.5 text-xs">
        {/* Top Row: Status + Playback Controls + Topic Picker */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-800 bg-zinc-900">
              {loadingAudio ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-200" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-zinc-200" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-white">Neural Audio Teacher</span>
                <span className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                  {activeIdx + 1}/{segments.length}
                </span>
                {sourceBadge && (
                  <span className="hidden md:inline rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-emerald-400">
                    {sourceBadge}
                  </span>
                )}
              </div>
              <div className="truncate text-[11px] text-zinc-400 max-w-[340px]">
                {playing
                  ? langMode === 'explain-hindi'
                    ? `Explaining in Hindi: ${currentSeg?.title}`
                    : `Speaking: ${currentSeg?.title}`
                  : `Selected: ${currentSeg?.title}`}
              </div>
              {statusError && (
                <div className="text-[10px] text-rose-300">{statusError}</div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={activeIdx <= 0}
              onClick={() => void playFromIndex(Math.max(0, activeIdx - 1))}
              title="Previous Topic"
              className="rounded-md border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-300 hover:text-white disabled:opacity-35"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>

            {!playing ? (
              <button
                type="button"
                onClick={() => void playFromIndex(activeIdx)}
                className="btn-primary-mono inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-bold"
              >
                <Play className="h-3 w-3" />
                {activeIdx > 0
                  ? `Play #${activeIdx + 1}`
                  : langMode === 'explain-hindi'
                  ? 'Explain in Hindi'
                  : 'Listen Chapter'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-500"
              >
                <Square className="h-3 w-3 fill-white" />
                Stop
              </button>
            )}

            <button
              type="button"
              disabled={activeIdx >= segments.length - 1}
              onClick={() => void playFromIndex(Math.min(segments.length - 1, activeIdx + 1))}
              title="Next Topic"
              className="rounded-md border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-300 hover:text-white disabled:opacity-35"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            {/* Jump directly to any Topic */}
            <div className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px]">
              <ListTree className="h-3 w-3 shrink-0 text-zinc-400" />
              <select
                aria-label="Jump to Topic"
                value={activeIdx}
                onChange={(e) => {
                  const chosenIdx = Number(e.target.value);
                  setActiveIdx(chosenIdx);
                  void playFromIndex(chosenIdx);
                }}
                className="bg-transparent text-zinc-200 outline-none max-w-[190px]"
              >
                {segments.map((seg, idx) => (
                  <option key={seg.id} value={idx} className="bg-zinc-900 text-zinc-100">
                    {idx + 1}. {seg.title.slice(0, 42)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Bottom Control Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/80 pt-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px]">
              <Languages className="h-3 w-3 text-zinc-400" />
              <select
                aria-label="Audio Language Mode"
                value={langMode}
                onChange={(e) => {
                  handleStop();
                  setActiveIdx(0);
                  setLangMode(e.target.value as AudioTeacherMode);
                }}
                className="bg-transparent text-zinc-200 outline-none"
              >
                <option value="explain-hindi" className="bg-zinc-900">
                  Hindi Mein Samjhao (Translate)
                </option>
                <option value="bilingual" className="bg-zinc-900">
                  Dual: English + Hindi Samjho
                </option>
                <option value="english" className="bg-zinc-900">
                  English Read Aloud
                </option>
                <option value="samjho" className="bg-zinc-900">
                  SAMJHO (Hindi Quick)
                </option>
              </select>
            </div>

            <div className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px]">
              <Mic className="h-3 w-3 text-emerald-400" />
              <select
                aria-label="Neural Voice"
                value={
                  langMode === 'explain-hindi' || langMode === 'samjho' ? hindiVoice : englishVoice
                }
                onChange={(e) => {
                  const picked = e.target.value as VoiceId;
                  if (picked === 'swara' || picked === 'madhur') {
                    setHindiVoice(picked);
                  } else {
                    setEnglishVoice(picked);
                  }
                }}
                className="bg-transparent text-zinc-200 outline-none max-w-[175px]"
              >
                {VOICE_PRESETS.filter((v) =>
                  langMode === 'explain-hindi' || langMode === 'samjho'
                    ? v.lang === 'hi'
                    : v.lang !== 'hi'
                ).map((v) => (
                  <option key={v.id} value={v.id} className="bg-zinc-900">
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <select
              aria-label="Playback Speed"
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] font-mono text-zinc-200 outline-none"
            >
              <option value={0.75}>0.75x</option>
              <option value={0.95}>0.95x</option>
              <option value={1.0}>1.0x</option>
              <option value={1.2}>1.2x</option>
            </select>

            <button
              type="button"
              onClick={() => setSingleTopicOnly((v) => !v)}
              title="Toggle between reading only the selected topic vs continuing automatically"
              className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                singleTopicOnly
                  ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                  : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white'
              }`}
            >
              {singleTopicOnly ? 'Single Topic' : 'Auto-Continue'}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              title="Show live Hindi/English Teacher script"
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] transition ${
                showTranscript
                  ? 'border-white bg-zinc-800 text-white'
                  : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white'
              }`}
            >
              <FileText className="h-3 w-3" />
              Script
            </button>
            {onCollapse && (
              <button
                type="button"
                onClick={onCollapse}
                title="Hide Audio Teacher bar"
                className="inline-flex items-center rounded-md border border-zinc-800 bg-zinc-900 p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {showTranscript && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-200">
          <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            <span>
              Live Spoken Script ({langMode === 'explain-hindi' ? 'Hindi Translation' : 'Current Topic'})
            </span>
            <span className="font-mono">
              Topic {activeIdx + 1}/{segments.length}: {currentSeg?.title}
            </span>
          </div>
          <p>{liveScript || currentSeg?.spokenText}</p>
        </div>
      )}
    </div>
  );
}
