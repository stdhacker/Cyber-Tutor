import { Check, Copy, Eye, EyeOff, Lightbulb, Square, Terminal, Volume2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { DiagramMatchItem } from '../../data/visualDiagrams';
import type { ReaderFontSize } from '../../types/studio';
import { copyTextToClipboard } from '../../utils/platform';
import { VisualDiagramView } from './VisualDiagramView';

interface MarkdownContentProps {
  markdown: string;
  showSamjho?: boolean;
  inlineDiagrams?: DiagramMatchItem[];
  compact?: boolean;
  fontSize?: ReaderFontSize;
  onSpeakHeading?: (headingText: string, lineIdx: number) => void;
  onStopAudio?: () => void;
  activeSpeakingHeading?: string | null;
  onToggleVisualizeHeading?: (headingText: string, lineIdx: number) => void;
  canVisualizeHeading?: (headingText: string) => boolean;
  activeVisualizeLine?: number | null;
  renderInlineVisualizer?: (headingText: string, lineIdx: number) => ReactNode;
}

const SCALE_TOKENS: Record<
  ReaderFontSize,
  {
    h2: string;
    h3: string;
    h4: string;
    body: string;
    code: string;
    pre: string;
    table: string;
    bq: string;
  }
> = {
  sm: {
    h2: 'text-[17px] leading-snug',
    h3: 'text-[15px] leading-snug',
    h4: 'text-[13.5px] leading-snug',
    body: 'text-[13px] leading-[1.65]',
    code: 'text-[11.5px]',
    pre: 'text-[11.5px] leading-relaxed',
    table: 'text-[12px]',
    bq: 'text-[12px] leading-relaxed',
  },
  md: {
    h2: 'text-[20px] leading-snug',
    h3: 'text-[17px] leading-snug',
    h4: 'text-[15px] leading-snug',
    body: 'text-[15px] leading-[1.75]',
    code: 'text-[13px]',
    pre: 'text-[13px] leading-relaxed',
    table: 'text-[13.5px]',
    bq: 'text-[13.5px] leading-relaxed',
  },
  lg: {
    h2: 'text-[24px] leading-snug',
    h3: 'text-[20px] leading-snug',
    h4: 'text-[17.5px] leading-snug',
    body: 'text-[18px] leading-[1.8]',
    code: 'text-[15px]',
    pre: 'text-[14.5px] leading-relaxed',
    table: 'text-[15.5px]',
    bq: 'text-[15.5px] leading-relaxed',
  },
};

function renderInlineCodeOnly(text: string, codeClass: string): ReactNode[] {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className={`rounded bg-zinc-800/90 px-1.5 py-0.5 font-mono ${codeClass} text-zinc-100 border border-white/10`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderInline(text: string, codeClass = 'text-[13px]'): ReactNode[] {
  const clean = text.replace(/\\\[/g, '[').replace(/\\\]/g, ']').replace(/\\\|/g, '|');
  const tokenRe =
    /(\*\*[^*]+\*\*|`[^`]+`|(?<!\*)\*(?!\*)(?:[^*\n]|\*\*[^*\n]+\*\*|`[^`\n]+`)+(?<!\*)\*(?!\*))/g;
  const parts: string[] = [];
  let lastIdx = 0;
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(clean)) !== null) {
    if (m.index > lastIdx) parts.push(clean.slice(lastIdx, m.index));
    parts.push(m[0]);
    lastIdx = m.index + m[0].length;
  }
  if (lastIdx < clean.length) parts.push(clean.slice(lastIdx));

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {renderInlineCodeOnly(part.slice(2, -2), codeClass)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className={`rounded bg-zinc-800/90 px-1.5 py-0.5 font-mono ${codeClass} text-zinc-100 border border-white/10`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 3) {
      return (
        <em key={idx} className="italic text-zinc-200">
          {renderInline(part.slice(1, -1), codeClass)}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function CodeBlock({
  lang,
  code,
  preClass,
}: {
  lang: string;
  code: string;
  preClass: string;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-zinc-800 bg-[#0b0b0e]">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/90 px-3.5 py-1.5 text-[11px]">
        <span className="inline-flex items-center gap-1.5 font-mono text-zinc-400">
          <Terminal className="h-3.5 w-3.5 text-emerald-400" />
          {lang || 'code'}
        </span>
        <button
          type="button"
          onClick={() => {
            void copyTextToClipboard(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1300);
          }}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className={`overflow-x-auto p-3.5 font-mono ${preClass} text-emerald-300 whitespace-pre`}>
        {code}
      </pre>
    </div>
  );
}

export function MarkdownContent({
  markdown,
  showSamjho = false,
  inlineDiagrams = [],
  compact = false,
  fontSize = 'md',
  onSpeakHeading,
  onStopAudio,
  activeSpeakingHeading = null,
  onToggleVisualizeHeading,
  canVisualizeHeading,
  activeVisualizeLine = null,
  renderInlineVisualizer,
}: MarkdownContentProps) {
  const scale = SCALE_TOKENS[compact ? 'sm' : fontSize];
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  const placedIds = new Set<string>();
  let pendingDiagram: DiagramMatchItem | null = null;

  const flushPendingDiagram = () => {
    if (!pendingDiagram || placedIds.has(pendingDiagram.topic.id)) {
      pendingDiagram = null;
      return;
    }
    blocks.push(
      <VisualDiagramView
        key={`inline-${pendingDiagram.topic.id}-${placedIds.size}`}
        topic={pendingDiagram.topic}
      />
    );
    placedIds.add(pendingDiagram.topic.id);
    pendingDiagram = null;
  };

  const checkHeadingMatch = (headingText: string) => {
    const low = headingText.toLowerCase();
    for (const d of inlineDiagrams) {
      if (placedIds.has(d.topic.id)) continue;
      if (d.anchorKeywords.some((kw) => low.includes(kw))) {
        pendingDiagram = d;
        return;
      }
    }
  };

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trimStart().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push(
        <CodeBlock
          key={`code-${i}`}
          lang={lang}
          code={codeLines.join('\n')}
          preClass={scale.pre}
        />
      );
      continue;
    }

    // Markdown table
    if (
      line.trim().startsWith('|') &&
      i + 1 < lines.length &&
      /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])
    ) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split(/(?<!\\)\|/)
          .map((c) => c.trim());

      const headers = parseRow(tableLines[0]);
      const rows = tableLines.slice(2).map(parseRow);

      blocks.push(
        <div
          key={`tbl-${i}`}
          className="my-4 overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950/80"
        >
          <table className={`w-full border-collapse text-left ${scale.table}`}>
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/90 text-white">
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="px-3 py-2 font-semibold">
                    {renderInline(h, scale.code)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
              {rows.map((r, rIdx) => (
                <tr key={rIdx} className="hover:bg-zinc-900/50">
                  {headers.map((_, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 align-top">
                      {renderInline(r[cIdx] ?? '', scale.code)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquote / Samjho box
    if (line.trimStart().startsWith('>')) {
      const qLines: string[] = [];
      while (i < lines.length && lines[i].trimStart().startsWith('>')) {
        qLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      const joined = qLines.join('\n').trim();
      const isSamjho = /samjho/i.test(joined);
      if (isSamjho && !showSamjho) {
        continue;
      }
      blocks.push(
        <div
          key={`bq-${i}`}
          className={`${compact ? 'my-2 p-3' : 'my-3 p-4'} rounded-xl border ${scale.bq} ${
            isSamjho
              ? 'border-amber-500/35 bg-amber-500/10 text-amber-100'
              : 'border-zinc-700 bg-zinc-900/70 text-zinc-200'
          }`}
        >
          {isSamjho && (
            <div className="mb-1.5 flex items-center gap-1.5 font-bold text-amber-300">
              <Lightbulb className="h-3.5 w-3.5" />
              SAMJHO (Easy Hinglish Intuition)
            </div>
          )}
          <div className="space-y-1.5 whitespace-pre-wrap">
            {renderInline(joined.replace(/^\*\*SAMJHO[^*]*\*\*\s*/i, ''), scale.code)}
          </div>
        </div>
      );
      continue;
    }

    // Headings
    const hMatch = line.match(/^(#{1,4})\s+(.*)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      const cleanHeadingText = text.replace(/[*`]/g, '').trim();
      const headingLine = i;
      const isPlayingThis =
        Boolean(activeSpeakingHeading) &&
        (activeSpeakingHeading!.toLowerCase().trim() === cleanHeadingText.toLowerCase() ||
          activeSpeakingHeading!.toLowerCase().includes(cleanHeadingText.toLowerCase()));
      const canShowSpeak =
        Boolean(onSpeakHeading) &&
        !compact &&
        !/^chapter\s+\d+\s+questions/i.test(cleanHeadingText);
      const canShowVisualize =
        Boolean(onToggleVisualizeHeading) &&
        !compact &&
        level >= 2 &&
        !/^(chapter\s+\d+\s+(questions|summary)|section\s+[a-d]|answer key)/i.test(cleanHeadingText) &&
        (canVisualizeHeading ? canVisualizeHeading(cleanHeadingText) : true);
      const isVisualOpen = canShowVisualize && activeVisualizeLine === headingLine;

      const renderTopicActions = () => {
        if (!canShowSpeak && !canShowVisualize) return null;
        return (
          <div className="ml-auto flex shrink-0 items-center gap-1.5 font-sans">
            {canShowVisualize && (
              <button
                type="button"
                data-testid={`topic-visualize-btn-${headingLine}`}
                onClick={() => onToggleVisualizeHeading?.(cleanHeadingText, headingLine)}
                title={isVisualOpen ? 'Hide inline topic visual' : 'Visualize this exact topic inline'}
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-0.5 text-[11px] font-medium transition ${
                  isVisualOpen
                    ? 'border-white bg-white font-semibold text-black'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-800'
                }`}
              >
                {isVisualOpen ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                {isVisualOpen ? 'Hide Visual' : 'Visualize'}
              </button>
            )}
            {canShowSpeak &&
              (isPlayingThis ? (
                <button
                  type="button"
                  onClick={() => onStopAudio?.()}
                  title="Stop speaking this topic"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-500/50 bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-rose-200 transition hover:bg-rose-500/30"
                >
                  <Square className="h-2.5 w-2.5 fill-rose-200" />
                  Stop Topic
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSpeakHeading?.(cleanHeadingText, headingLine)}
                  title="Speak & Explain this exact topic"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800"
                >
                  <Volume2 className="h-3 w-3" />
                  Speak Topic
                </button>
              ))}
          </div>
        );
      };

      i++;
      if (level === 1) {
        blocks.push(
          <h2
            key={`h-${i}`}
            className={`${compact ? 'mt-3 mb-1.5 pb-1' : 'mt-6 mb-2 pb-2'} ${scale.h2} flex flex-wrap items-center gap-2 border-b border-zinc-800 font-bold text-white`}
          >
            <span>{renderInline(text, scale.code)}</span>
            {renderTopicActions()}
          </h2>
        );
      } else if (level === 2) {
        flushPendingDiagram();
        blocks.push(
          <h3
            key={`h-${i}`}
            className={`${compact ? 'mt-2.5 mb-1' : 'mt-5 mb-2'} ${scale.h3} flex flex-wrap items-center gap-2 font-bold text-white`}
          >
            <span>{renderInline(text, scale.code)}</span>
            {renderTopicActions()}
          </h3>
        );
        if (isVisualOpen && renderInlineVisualizer) {
          blocks.push(
            <div key={`viz-${i}`} className="my-3">
              {renderInlineVisualizer(cleanHeadingText, headingLine)}
            </div>
          );
        }
        checkHeadingMatch(text);
      } else {
        flushPendingDiagram();
        blocks.push(
          <h4
            key={`h-${i}`}
            className={`${compact ? 'mt-2 mb-1' : 'mt-4 mb-1.5'} ${scale.h4} flex flex-wrap items-center gap-2 font-semibold text-emerald-400`}
          >
            <span>{renderInline(text, scale.code)}</span>
            {renderTopicActions()}
          </h4>
        );
        if (isVisualOpen && renderInlineVisualizer) {
          blocks.push(
            <div key={`viz-${i}`} className="my-3">
              {renderInlineVisualizer(cleanHeadingText, headingLine)}
            </div>
          );
        }
        checkHeadingMatch(text);
      }
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      i++;
      blocks.push(<hr key={`hr-${i}`} className="my-5 border-zinc-800" />);
      continue;
    }

    // Lists (- or * or 1.)
    if (/^\s*(?:[-*]|\d+\.)\s+/.test(line)) {
      const items: string[] = [];
      const ordered = /^\s*\d+\./.test(line);
      while (i < lines.length && /^\s*(?:[-*]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*(?:[-*]|\d+\.)\s+/, ''));
        i++;
      }
      blocks.push(
        ordered ? (
          <ol
            key={`ol-${i}`}
            className={`${compact ? 'my-1.5 space-y-1' : 'my-2.5 space-y-1.5'} ${scale.body} ml-5 list-decimal text-zinc-300`}
          >
            {items.map((it, idx) => (
              <li key={idx}>{renderInline(it, scale.code)}</li>
            ))}
          </ol>
        ) : (
          <ul
            key={`ul-${i}`}
            className={`${compact ? 'my-1.5 space-y-1' : 'my-2.5 space-y-1.5'} ${scale.body} ml-5 list-disc text-zinc-300`}
          >
            {items.map((it, idx) => (
              <li key={idx}>{renderInline(it, scale.code)}</li>
            ))}
          </ul>
        )
      );
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Regular paragraph
    const pLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trimStart().startsWith('```') &&
      !lines[i].trimStart().startsWith('#') &&
      !lines[i].trimStart().startsWith('>') &&
      !lines[i].trimStart().startsWith('|') &&
      !/^\s*(?:[-*]|\d+\.)\s+/.test(lines[i]) &&
      !/^---+$/.test(lines[i].trim())
    ) {
      pLines.push(lines[i]);
      i++;
    }
    blocks.push(
      <p
        key={`p-${i}`}
        className={`${compact ? 'my-1.5' : 'my-2.5'} ${scale.body} text-zinc-300`}
      >
        {renderInline(pLines.join(' '), scale.code)}
      </p>
    );
    flushPendingDiagram();
  }

  flushPendingDiagram();

  // If the first matched diagram had no exact heading keyword match, place it cleanly after the chapter intro
  if (inlineDiagrams.length > 0 && !placedIds.has(inlineDiagrams[0].topic.id)) {
    const insertIdx = Math.min(2, blocks.length);
    blocks.splice(
      insertIdx,
      0,
      <VisualDiagramView
        key={`inline-${inlineDiagrams[0].topic.id}`}
        topic={inlineDiagrams[0].topic}
      />
    );
  }

  return <div className="space-y-1">{blocks}</div>;
}
