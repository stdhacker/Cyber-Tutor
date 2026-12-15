import type { BookChapter, TrackId } from '../types/studio';

const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might',
  'what', 'why', 'how', 'when', 'where', 'which', 'who', 'whom', 'whose', 'this', 'that',
  'these', 'those', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'into',
  'about', 'between', 'or', 'and', 'not', 'but', 'if', 'else', 'then', 'so', 'than', 'too',
  'very', 'just', 'explain', 'tell', 'give', 'example', 'examples', 'difference', 'compare',
  'option', 'options', 'answer', 'question', 'wrong', 'right', 'correct', 'incorrect',
  'kya', 'hai', 'hain', 'ho', 'hota', 'hoti', 'kaise', 'kyon', 'kyu', 'kab', 'kahan', 'kaun',
  'ka', 'ki', 'ke', 'ko', 'se', 'me', 'mein', 'par', 'pe', 'aur', 'ya', 'nahi', 'na', 'mat',
  'batao', 'samjhao', 'samjha', 'samajh', 'iska', 'uska', 'ye', 'wo', 'woh', 'tum', 'mujhe',
  'bhai', 'sirf', 'simple', 'easy', 'hinglish', 'english', 'interview', 'real', 'world',
  'please', 'plz', 'karo', 'karna', 'chahiye', 'hoga', 'hogaya', 'wala', 'wali',
]);

export function tokenizeQuery(text: string): string[] {
  const raw = text
    .toLowerCase()
    .replace(/[^a-z0-9_./:-]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[.:/-]+|[.:/-]+$/g, ''))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
  return Array.from(new Set(raw));
}

export interface RetrievedSection {
  chapterId: string;
  trackId: TrackId;
  chapterCode: string;
  chapterTitle: string;
  volumeLabel: string;
  heading: string;
  body: string;
  samjho?: string;
  codeBlock?: string;
  tablePreview?: string;
  score: number;
}

interface ParsedSection {
  heading: string;
  body: string;
  samjho?: string;
  codeBlock?: string;
  tablePreview?: string;
}

function splitChapterIntoSections(md: string): ParsedSection[] {
  const sections: ParsedSection[] = [];
  const parts = md.split(/\n(?=##\s+)/);
  for (const part of parts) {
    const lines = part.split('\n');
    const first = lines[0]?.trim() || '';
    const heading = first.replace(/^#+\s*/, '').trim() || 'Overview';
    if (/^Chapter\s+\d+\s+Questions|^Answer Key|^Section [A-D]:/i.test(heading)) continue;

    // Extract Samjho box if present
    const samjhoMatch = part.match(/> \*\*SAMJHO[^]*?(?=\n\n|\n[^>]|\n*$)/i);
    const samjho = samjhoMatch
      ? samjhoMatch[0]
          .split('\n')
          .map((l) => l.replace(/^\s*>\s?/, ''))
          .join(' ')
          .replace(/^\*\*SAMJHO[^*]*\*\*\s*/i, '')
          .trim()
      : undefined;

    // Extract first fenced code block if present
    const codeMatch = part.match(/```[^\n]*\n([\s\S]*?)```/);
    const codeBlock = codeMatch ? codeMatch[0].trim() : undefined;

    // Extract first table block if present
    const tableMatch = part.match(/(\|[^\n]+\|\n\|[\s:|-]+\|\n(?:\|[^\n]+\|\n?){1,8})/);
    const tablePreview = tableMatch ? tableMatch[1].trim() : undefined;

    // Clean prose body
    const cleanBody = part
      .replace(/```[\s\S]*?```/g, '')
      .replace(/^#+\s+.*$/gm, '')
      .replace(/^\s*>\s?.*$/gm, '')
      .replace(/\|[^\n]+\|/g, '')
      .replace(/\n{2,}/g, '\n')
      .trim()
      .slice(0, 900);

    if (cleanBody.length > 30 || samjho || codeBlock || tablePreview) {
      sections.push({ heading, body: cleanBody, samjho, codeBlock, tablePreview });
    }
  }
  return sections;
}

export function retrieveBookContext(
  query: string,
  allChapters: BookChapter[],
  activeChapter: BookChapter | null,
  limit = 4
): {
  sections: RetrievedSection[];
  citedChapters: { id: string; code: string; title: string }[];
  promptContext: string;
} {
  const tokens = tokenizeQuery(query);
  const scored: RetrievedSection[] = [];

  for (const ch of allChapters) {
    const isActive = activeChapter?.id === ch.id;
    const chHeaderLow = `${ch.code} ${ch.title}`.toLowerCase();
    const mdLow = ch.markdown.toLowerCase();

    // Quick pre-filter for speed across 283 chapters
    let chapterBaseScore = isActive ? 15 : 0;
    for (const tok of tokens) {
      if (chHeaderLow.includes(tok)) chapterBaseScore += 10;
      else if (mdLow.includes(tok)) chapterBaseScore += 2;
    }
    if (!isActive && chapterBaseScore < 4 && tokens.length > 0) continue;

    const secs = splitChapterIntoSections(ch.markdown);
    for (const s of secs) {
      const secText = `${s.heading} ${s.body} ${s.samjho || ''} ${s.tablePreview || ''} ${s.codeBlock || ''}`.toLowerCase();
      let score = isActive ? 8 : 0;
      let hits = 0;
      for (const tok of tokens) {
        if (s.heading.toLowerCase().includes(tok)) {
          score += 9;
          hits++;
        } else if (secText.includes(tok)) {
          score += 3;
          hits++;
        }
      }
      if (isActive && tokens.length === 0) score += 5;
      if (hits > 0 || (isActive && score >= 8)) {
        scored.push({
          chapterId: ch.id,
          trackId: ch.trackId,
          chapterCode: ch.code,
          chapterTitle: ch.title,
          volumeLabel: ch.volumeLabel,
          heading: s.heading,
          body: s.body,
          samjho: s.samjho,
          codeBlock: s.codeBlock,
          tablePreview: s.tablePreview,
          score,
        });
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);

  // Pick top distinct sections (max 2 per chapter to preserve breadth)
  const picked: RetrievedSection[] = [];
  const perChCount = new Map<string, number>();
  for (const item of scored) {
    const cnt = perChCount.get(item.chapterId) || 0;
    if (cnt >= 2) continue;
    picked.push(item);
    perChCount.set(item.chapterId, cnt + 1);
    if (picked.length >= limit) break;
  }

  // Always fallback to activeChapter overview if nothing matched
  if (picked.length === 0 && activeChapter) {
    const secs = splitChapterIntoSections(activeChapter.markdown).slice(0, 2);
    for (const s of secs) {
      picked.push({
        chapterId: activeChapter.id,
        trackId: activeChapter.trackId,
        chapterCode: activeChapter.code,
        chapterTitle: activeChapter.title,
        volumeLabel: activeChapter.volumeLabel,
        heading: s.heading,
        body: s.body,
        samjho: s.samjho,
        codeBlock: s.codeBlock,
        tablePreview: s.tablePreview,
        score: 1,
      });
    }
  }

  const TRACK_PREFIX: Record<TrackId, string> = {
    networking: 'Net',
    linux: 'Linux',
    windows: 'Win',
    python: 'Py',
    'c-lang': 'C',
    excel: 'Excel',
    english: '',
    roadmap: 'Future',
  };

  const citedMap = new Map<string, { id: string; code: string; title: string }>();
  for (const p of picked) {
    if (!citedMap.has(p.chapterId)) {
      const prefix = TRACK_PREFIX[p.trackId] ?? '';
      const label = prefix && !p.chapterCode.toLowerCase().startsWith(prefix.toLowerCase())
        ? `${prefix} ${p.chapterCode}`
        : p.chapterCode;
      citedMap.set(p.chapterId, {
        id: p.chapterId,
        code: label,
        title: p.chapterTitle,
      });
    }
  }

  const promptContext = picked
    .map((p, idx) => {
      const parts = [
        `[Book Source ${idx + 1}: ${p.chapterCode} — ${p.chapterTitle} (${p.volumeLabel}) | Section: ${p.heading}]`,
      ];
      if (p.body) parts.push(p.body.slice(0, 700));
      if (p.tablePreview) parts.push(`Table:\n${p.tablePreview.slice(0, 500)}`);
      if (p.codeBlock) parts.push(`Code/Commands:\n${p.codeBlock.slice(0, 450)}`);
      if (p.samjho) parts.push(`SAMJHO Intuition: ${p.samjho}`);
      return parts.join('\n');
    })
    .join('\n\n---\n\n')
    .slice(0, 4800);

  return {
    sections: picked,
    citedChapters: Array.from(citedMap.values()),
    promptContext,
  };
}
