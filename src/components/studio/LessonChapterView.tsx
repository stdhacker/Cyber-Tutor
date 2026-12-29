import {
  Bookmark,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  FlaskConical,
  HelpCircle,
  Maximize2,
  MessageSquare,
  Terminal,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { WORKBENCHES } from '../../data/catalog';
import { matchDiagramsForChapter } from '../../data/visualDiagrams';
import {
  canShowTopicVisual,
  getNativeTopicsForChapter,
  getVisualScenariosForChapter,
  resolveCuratedHeadingVisual,
} from '../../data/visualizers';
import { TopicWidgetRenderer } from '../../features/learning/visualizer/TopicWidgetRenderer';
import type {
  BookChapter,
  PinnedQuestion,
  ReaderFontSize,
  ReaderWidthMode,
  WorkbenchId,
} from '../../types/studio';
import { speakAudioText } from '../../utils/audioPlayer';
import { copyTextToClipboard } from '../../utils/platform';
import { ChapterVisualExplorer } from '../explorer/ChapterVisualExplorer';
import { ChapterAudioTeacherBar, type TopicPlayRequest } from './ChapterAudioTeacherBar';
import { MarkdownContent } from './MarkdownContent';
import { QuestionsPracticePanel } from './QuestionsPracticePanel';
import { WorkbenchRenderer } from './WorkbenchRenderer';

type ChapterTab = 'theory' | 'explorer' | 'commands' | 'lab' | 'questions';

interface LessonChapterViewProps {
  chapter: BookChapter;
  samjhoMode: boolean;
  isCompleted: boolean;
  isBookmarked: boolean;
  savedScore?: { correct: number; total: number };
  onToggleComplete: (chapterId: string) => void;
  onToggleBookmark: (chapterId: string) => void;
  onSaveQuizScore: (chapterId: string, correct: number, total: number) => void;
  onOpenFullWorkbench: (workbenchId: WorkbenchId) => void;
  onAskAi?: (item?: PinnedQuestion, autoPrompt?: string) => void;
  onNavigateSibling?: (direction: 'prev' | 'next') => void;
  hasPrev: boolean;
  hasNext: boolean;
  readerFontSize?: ReaderFontSize;
  readerWidth?: ReaderWidthMode;
  onChangeReaderFontSize?: (size: ReaderFontSize) => void;
  onChangeReaderWidth?: (width: ReaderWidthMode) => void;
  allowAi?: boolean;
  allowSpeech?: boolean;
  recommendedWorkbenchUnlocked?: boolean;
  onRequestUnlock?: (title: string, reason?: string) => void;
  onRecordPredict?: (res: {
    chapterId: string;
    title: string;
    prompt: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    why: string;
    gateId: string;
  }) => void;
}

export function LessonChapterView({
  chapter,
  samjhoMode,
  isCompleted,
  isBookmarked,
  savedScore,
  onToggleComplete,
  onToggleBookmark,
  onSaveQuizScore,
  onOpenFullWorkbench,
  onAskAi,
  onNavigateSibling,
  hasPrev,
  hasNext,
  readerFontSize = 'md',
  readerWidth = 'focused',
  onChangeReaderFontSize,
  onChangeReaderWidth,
  allowAi = true,
  allowSpeech = true,
  recommendedWorkbenchUnlocked = true,
  onRequestUnlock,
  onRecordPredict,
}: LessonChapterViewProps) {
  const [activeTab, setActiveTab] = useState<ChapterTab>('theory');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [topicPlayRequest, setTopicPlayRequest] = useState<TopicPlayRequest | null>(null);
  const [stopNonce, setStopNonce] = useState<number>(0);
  const [activeSpeakingHeading, setActiveSpeakingHeading] = useState<string | null>(null);
  const [audioTeacherOpen, setAudioTeacherOpen] = useState(false);
  const [inlineVisual, setInlineVisual] = useState<{ heading: string; lineIdx: number } | null>(null);

  const workbench = WORKBENCHES.find((w) => w.id === chapter.recommendedWorkbench);
  const inlineDiagrams = matchDiagramsForChapter(chapter);
  const nativeChapterTopics = useMemo(
    () => getNativeTopicsForChapter(chapter.id),
    [chapter.id]
  );
  const supportsVisualizer = chapter.trackId === 'networking' || nativeChapterTopics.length > 0;
  const visualScenarios = useMemo(
    () => (supportsVisualizer ? getVisualScenariosForChapter(chapter) : []),
    [chapter, supportsVisualizer]
  );
  const totalVisualCount = Math.max(nativeChapterTopics.length, visualScenarios.length);
  const hasAnyChapterVisual = supportsVisualizer && totalVisualCount > 0;
  const totalQuestionsCount = chapter.quiz.length + chapter.interviewQAs.length;
  const isEnglishTrack = chapter.trackId === 'english';

  const englishPhrases = useMemo(() => {
    if (!isEnglishTrack) return [] as string[];
    const lines = chapter.codeSnippets
      .flatMap((s) => s.code.split(/\r?\n/))
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    return lines;
  }, [isEnglishTrack, chapter.codeSnippets]);

  return (
    <div className="mx-auto max-w-6xl space-y-3.5 pb-10">
      {/* Ultra-Minimal Single-Focus Chapter Header */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="rounded border border-zinc-700 bg-zinc-950 px-2 py-0.5 font-mono font-bold text-white">
                {chapter.code}
              </span>
              <span className="truncate font-medium text-zinc-400">{chapter.volumeLabel}</span>
            </div>
            <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
              {chapter.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {allowSpeech && (
              <button
                type="button"
                data-testid="toggle-audio-teacher-btn"
                aria-expanded={audioTeacherOpen}
                onClick={() => setAudioTeacherOpen((v) => !v)}
                title="Toggle Neural Audio Teacher (Hindi / English)"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  audioTeacherOpen
                    ? 'border-white bg-white text-black'
                    : activeSpeakingHeading
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                    : 'border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-500 hover:text-white'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5" />
                Audio Teacher
                {activeSpeakingHeading && (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                )}
              </button>
            )}

            {isEnglishTrack && allowSpeech && (
              <button
                type="button"
                onClick={() =>
                  void speakAudioText(
                    `${chapter.title}. ` +
                      chapter.interviewQAs
                        .slice(0, 2)
                        .map((q) => q.answer.replace(/['"`*]/g, ''))
                        .join(' '),
                    { lang: 'en-IN', rate: 0.9 }
                  )
                }
                title="Listen to Spoken English examples from this chapter"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:border-zinc-500 hover:text-white"
              >
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                Sample
              </button>
            )}

            {allowAi && onAskAi && (
              <button
                type="button"
                onClick={() => onAskAi(undefined, undefined)}
                title="Open AI Tutor focused on this chapter"
                className="btn-primary-mono inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition"
              >
                <Bot className="h-3.5 w-3.5" />
                Ask AI
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleBookmark(chapter.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                isBookmarked
                  ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500 hover:text-white'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
              {isBookmarked ? 'Saved' : 'Save'}
            </button>

            <button
              type="button"
              onClick={() => onToggleComplete(chapter.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                isCompleted
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-500 hover:text-white'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isCompleted ? 'Completed' : 'Complete'}
            </button>
          </div>
        </div>

        {/* Collapsible Neural Bilingual Hindi + English Audio Teacher Bar */}
        {/* Tab Bar sits cleanly right under header without audio push-down */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-zinc-800 pt-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('theory')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${
              activeTab === 'theory'
                ? 'border-white bg-white text-black'
                : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700 hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            1. Chapter
          </button>

          {hasAnyChapterVisual && (
            <button
              type="button"
              data-testid="tab-visual-explorer"
              onClick={() => setActiveTab('explorer')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${
                activeTab === 'explorer'
                  ? 'border-white bg-white text-black'
                  : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700 hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              2. Visual Explorer ({totalVisualCount})
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('commands')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${
              activeTab === 'commands'
                ? 'border-white bg-white text-black'
                : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700 hover:text-white'
            }`}
          >
            {isEnglishTrack ? (
              <>
                <MessageSquare className="h-3.5 w-3.5" />
                {hasAnyChapterVisual ? '3.' : '2.'} Phrases ({englishPhrases.length})
              </>
            ) : (
              <>
                <Terminal className="h-3.5 w-3.5" />
                {hasAnyChapterVisual ? '3.' : '2.'} Commands ({chapter.codeSnippets.length})
              </>
            )}
          </button>

          <button
            type="button"
            title={workbench?.shortTitle ?? 'Interactive Practice Lab'}
            onClick={() => setActiveTab('lab')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${
              activeTab === 'lab'
                ? 'border-white bg-white text-black'
                : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700 hover:text-white'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            {hasAnyChapterVisual ? '4.' : '3.'} Interactive Lab
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${
              activeTab === 'questions'
                ? 'border-white bg-white text-black'
                : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700 hover:text-white'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {hasAnyChapterVisual ? '5.' : '4.'} Questions &amp; Practice ({totalQuestionsCount})
          </button>
        </div>
      </div>

      {/* TAB 2: Curated Topic Visuals for This Chapter (Networking Only) */}
      {hasAnyChapterVisual && activeTab === 'explorer' && (
        nativeChapterTopics.length > 0 ? (
          <div className="space-y-4">
            {nativeChapterTopics.map((item) => (
              <TopicWidgetRenderer
                key={item.spec.id}
                spec={item.spec}
                config={item.config}
                onClose={() => setActiveTab('theory')}
                onRecordPredict={(res) =>
                  onRecordPredict?.({
                    chapterId: chapter.id,
                    title: item.spec.title,
                    prompt:
                      'predictGate' in item.config && item.config.predictGate
                        ? item.config.predictGate.prompt
                        : item.spec.objective,
                    ...res,
                  })
                }
              />
            ))}
          </div>
        ) : (
          <ChapterVisualExplorer
            chapterCode={chapter.code}
            chapterTitle={chapter.title}
            scenarios={visualScenarios}
          />
        )
      )}

      {/* TAB 1: Full Book Chapter (Focused Editorial Reader) */}
      {activeTab === 'theory' && (
        <div className="rounded-xl border border-[#272d36] bg-[#161b22] p-4 sm:p-6">
          {/* Reader Comfort Bar (Font Size + Reading Width) */}
          {(onChangeReaderFontSize || onChangeReaderWidth) && (
            <div className="mx-auto mb-4 flex max-w-5xl flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-2.5 text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-2">
                <span>Reader Comfort</span>
                <span className="rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                  {readerFontSize === 'sm' ? '13px' : readerFontSize === 'lg' ? '18px' : '15px'}
                </span>
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {onChangeReaderFontSize && (
                  <div className="inline-flex items-center gap-0.5 rounded-lg border border-zinc-800 bg-zinc-950 p-0.5">
                    {(['sm', 'md', 'lg'] as ReaderFontSize[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        data-testid={`font-size-${sz}`}
                        aria-pressed={readerFontSize === sz}
                        title={
                          sz === 'sm'
                            ? 'Compact text (13px)'
                            : sz === 'lg'
                            ? 'Large comfortable text (18px)'
                            : 'Default text (15px)'
                        }
                        onClick={() => onChangeReaderFontSize(sz)}
                        className={`rounded-md px-2.5 py-0.5 font-mono uppercase transition ${
                          readerFontSize === sz
                            ? 'bg-white font-semibold text-black'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                      </button>
                    ))}
                  </div>
                )}
                {onChangeReaderWidth && (
                  <div className="inline-flex items-center gap-0.5 rounded-lg border border-zinc-800 bg-zinc-950 p-0.5">
                    {(['focused', 'wide'] as ReaderWidthMode[]).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => onChangeReaderWidth(w)}
                        className={`rounded-md px-2.5 py-0.5 capitalize transition ${
                          readerWidth === w
                            ? 'bg-white font-semibold text-black'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div
            data-reader-font={readerFontSize}
            className={`mx-auto ${readerWidth === 'wide' ? 'max-w-5xl' : 'max-w-3xl'}`}
          >
            <MarkdownContent
              markdown={chapter.markdown}
              showSamjho={samjhoMode}
              inlineDiagrams={inlineDiagrams}
              fontSize={readerFontSize}
              activeSpeakingHeading={allowSpeech ? activeSpeakingHeading : null}
              onSpeakHeading={
                allowSpeech
                  ? (heading, lineIdx) => {
                      setAudioTeacherOpen(true);
                      setTopicPlayRequest({ heading, lineIdx, nonce: Date.now() });
                    }
                  : undefined
              }
              onStopAudio={() => setStopNonce((n) => n + 1)}
              activeVisualizeLine={supportsVisualizer ? (inlineVisual?.lineIdx ?? null) : null}
              canVisualizeHeading={
                supportsVisualizer
                  ? (heading) => canShowTopicVisual(chapter, heading, visualScenarios)
                  : undefined
              }
              onToggleVisualizeHeading={
                supportsVisualizer
                  ? (heading, lineIdx) =>
                      setInlineVisual((prev) =>
                        prev?.lineIdx === lineIdx ? null : { heading, lineIdx }
                      )
                  : undefined
              }
              renderInlineVisualizer={
                supportsVisualizer
                  ? (heading) => {
                      const resolved = resolveCuratedHeadingVisual(
                        chapter,
                        heading,
                        visualScenarios
                      );
                      if (!resolved) return null;
                      if (resolved.kind === 'native') {
                        const predictPrompt =
                          'predictGate' in resolved.config && resolved.config.predictGate
                            ? resolved.config.predictGate.prompt
                            : resolved.spec.objective;
                        return (
                          <TopicWidgetRenderer
                            spec={resolved.spec}
                            config={resolved.config}
                            onClose={() => setInlineVisual(null)}
                            onRecordPredict={(res) =>
                              onRecordPredict?.({
                                chapterId: chapter.id,
                                title: resolved.spec.title,
                                prompt: predictPrompt,
                                ...res,
                              })
                            }
                          />
                        );
                      }
                      return (
                        <ChapterVisualExplorer
                          chapterCode={chapter.code}
                          chapterTitle={heading}
                          scenarios={[resolved.scenario]}
                          initialScenarioId={resolved.scenario.id}
                          embedded
                          onCloseEmbedded={() => setInlineVisual(null)}
                        />
                      );
                    }
                  : undefined
              }
            />
          </div>
        </div>
      )}

      {/* TAB 2: English Speaking Phrases & Dialogues OR Technical Commands & Code */}
      {activeTab === 'commands' && isEnglishTrack && (
        <div className="space-y-4">
          {englishPhrases.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6 text-sm text-zinc-400">
              Practice dialogues and quizzes for this chapter are available inside the{' '}
              <button
                type="button"
                onClick={() => setActiveTab('lab')}
                className="font-semibold text-white underline"
              >
                Interactive English Coach Lab
              </button>{' '}
              and <strong className="text-white">Questions &amp; Practice</strong> tabs.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-xs text-zinc-300">
                <span>
                  {allowSpeech
                    ? 'Click Listen or Slow (0.72x) beside any sentence and repeat it aloud twice.'
                    : 'Audio / Speech is disabled in this passcode mode — read & copy phrases directly.'}
                </span>
                {allowSpeech && (
                  <button
                    type="button"
                    onClick={() =>
                      void speakAudioText(englishPhrases.slice(0, 8).join('. '), {
                        lang: 'en-IN',
                        rate: 0.9,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1 font-semibold text-black hover:bg-zinc-200"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Play Top 8 Phrases
                  </button>
                )}
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {englishPhrases.map((phrase, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 transition hover:border-zinc-700"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 rounded bg-zinc-800 px-2 py-0.5 font-mono text-[11px] font-bold text-zinc-200">
                        #{idx + 1}
                      </span>
                      <p
                        className={`font-medium leading-relaxed text-zinc-100 ${
                          readerFontSize === 'sm'
                            ? 'text-[13px]'
                            : readerFontSize === 'lg'
                            ? 'text-[17px]'
                            : 'text-[15px]'
                        }`}
                      >
                        “{phrase}”
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-zinc-800 pt-2.5">
                      {allowSpeech && (
                        <>
                          <button
                            type="button"
                            onClick={() => void speakAudioText(phrase, { lang: 'en-IN', rate: 0.72 })}
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-zinc-500 hover:text-white"
                          >
                            <Volume2 className="h-3 w-3" />
                            Slow 0.72x
                          </button>
                          <button
                            type="button"
                            onClick={() => void speakAudioText(phrase, { lang: 'en-IN', rate: 0.95 })}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
                          >
                            <Volume2 className="h-3 w-3" />
                            Listen
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          void copyTextToClipboard(phrase);
                          setCopiedIdx(idx);
                          setTimeout(() => setCopiedIdx(null), 1300);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-[11px] text-zinc-300 hover:text-white"
                      >
                        {copiedIdx === idx ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedIdx === idx ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'commands' && !isEnglishTrack && (
        <div className="space-y-4">
          {chapter.codeSnippets.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6 text-sm text-zinc-400">
              No separate code blocks in this conceptual chapter — switch to{' '}
              <button
                type="button"
                onClick={() => setActiveTab('lab')}
                className="font-semibold text-white underline"
              >
                Interactive Lab
              </button>{' '}
              or read <strong className="text-white">Full Book Chapter</strong>.
            </div>
          ) : (
            <div className="grid gap-4">
              {chapter.codeSnippets.map((snip, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-xl border border-zinc-800 bg-[#0b0b0e]"
                >
                  <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/90 px-4 py-2 text-xs">
                    <span className="font-mono text-zinc-300">
                      Snippet #{idx + 1} • {snip.lang}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        void copyTextToClipboard(snip.code);
                        setCopiedIdx(idx);
                        setTimeout(() => setCopiedIdx(null), 1300);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-[11px] text-zinc-200 hover:bg-zinc-800"
                    >
                      {copiedIdx === idx ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedIdx === idx ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <pre
                    className={`overflow-x-auto p-4 font-mono leading-relaxed text-emerald-300 ${
                      readerFontSize === 'sm'
                        ? 'text-[11.5px]'
                        : readerFontSize === 'lg'
                        ? 'text-[14.5px]'
                        : 'text-[13px]'
                    }`}
                  >
                    {snip.code}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Focused Interactive Lab Directly Inside Chapter */}
      {activeTab === 'lab' && (
        recommendedWorkbenchUnlocked ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 px-4 py-2.5 text-xs">
              <span className="text-zinc-300">
                Practicing: <strong className="text-white">{workbench?.title}</strong>
              </span>
              <button
                type="button"
                onClick={() => onOpenFullWorkbench(chapter.recommendedWorkbench)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1 font-medium text-white hover:border-zinc-500"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Open Dedicated Lab View
              </button>
            </div>
            <WorkbenchRenderer id={chapter.recommendedWorkbench} allowSpeech={allowSpeech} />
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-8 text-center space-y-3">
            <div className="mx-auto inline-flex items-center gap-2 rounded-md border border-amber-500/35 bg-amber-500/10 px-3 py-1 font-mono text-xs font-semibold text-amber-300">
              Preview Limit • Lab Locked
            </div>
            <h3 className="text-base font-bold text-white">{workbench?.title}</h3>
            <p className="mx-auto max-w-md text-xs text-zinc-400">
              Preview Mode (6147) includes 1 Lab per book in Volume 1. Unlock the full version on GitHub to access all 26 interactive labs.
            </p>
            <button
              type="button"
              onClick={() =>
                onRequestUnlock?.(
                  workbench?.title ?? 'Interactive Lab',
                  'Preview Mode (6147) includes 1 Lab per book in Volume 1.'
                )
              }
              className="btn-primary-mono inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold"
            >
              Unlock All 26 Labs on GitHub
            </button>
          </div>
        )
      )}

      {/* TAB 4: Unified Questions & Practice (Quiz + Interview & Real-World Q&A) */}
      {activeTab === 'questions' && (
        <QuestionsPracticePanel
          chapterId={chapter.id}
          chapterCode={chapter.code}
          chapterTitle={chapter.title}
          questions={chapter.quiz}
          interviewQAs={chapter.interviewQAs}
          savedScore={savedScore}
          onComplete={onSaveQuizScore}
          onAskAi={allowAi && onAskAi ? (item) => onAskAi(item) : undefined}
        />
      )}

      {/* Concept A Docked Bottom Audio Teacher Bar */}
      {allowSpeech && (
        <div className={audioTeacherOpen ? 'sticky bottom-2 z-30 pt-2 shadow-2xl' : 'hidden'}>
          <ChapterAudioTeacherBar
            chapterId={chapter.id}
            chapterTitle={chapter.title}
            markdown={chapter.markdown}
            trackId={chapter.trackId}
            topicPlayRequest={topicPlayRequest}
            stopRequestNonce={stopNonce}
            onPlayingHeadingChange={setActiveSpeakingHeading}
            onCollapse={() => setAudioTeacherOpen(false)}
          />
        </div>
      )}

      {/* Previous / Next Chapter Navigation */}
      {onNavigateSibling && (
        <div className="flex items-center justify-between border-t border-zinc-800 pt-4">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => onNavigateSibling('prev')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-700 hover:text-white disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous Chapter
          </button>
          <button
            type="button"
            disabled={!hasNext}
            onClick={() => onNavigateSibling('next')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-700 hover:text-white disabled:opacity-35"
          >
            Next Chapter
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
