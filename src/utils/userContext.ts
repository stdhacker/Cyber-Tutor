import { TRACKS } from '../data/catalog';
import type { BookChapter, UserProfile, UserStudyContext } from '../types/studio';

export function buildUserStudyContext(
  user: UserProfile | null,
  allChapters: BookChapter[],
  activeChapter: BookChapter | null
): UserStudyContext | null {
  if (!user) return null;

  const { state } = user;
  const completedSet = new Set(state.completedChapters);
  const bookmarkedSet = new Set(state.bookmarkedChapters);

  const completedCodes = allChapters
    .filter((c) => completedSet.has(c.id))
    .map((c) => c.code);

  const bookmarkedChapters = allChapters
    .filter((c) => bookmarkedSet.has(c.id))
    .map((c) => ({ id: c.id, code: c.code, title: c.title }));

  const weakQuizzes: UserStudyContext['weakQuizzes'] = [];
  const strongQuizzes: UserStudyContext['strongQuizzes'] = [];

  for (const [chId, score] of Object.entries(state.quizScores)) {
    if (!score || score.total <= 0) continue;
    const ch = allChapters.find((c) => c.id === chId);
    if (!ch) continue;
    const pct = Math.round((score.correct / score.total) * 100);
    const entry = {
      id: ch.id,
      code: ch.code,
      title: ch.title,
      scoreText: `${score.correct}/${score.total} (${pct}%)`,
      pct,
    };
    if (pct < 75) weakQuizzes.push(entry);
    else strongQuizzes.push(entry);
  }

  weakQuizzes.sort((a, b) => a.pct - b.pct);
  strongQuizzes.sort((a, b) => b.pct - a.pct);

  const trackParts: string[] = [];
  for (const t of TRACKS) {
    if (t.status !== 'ready') continue;
    const chs = allChapters.filter((c) => c.trackId === t.id);
    if (chs.length === 0) continue;
    const done = chs.filter((c) => completedSet.has(c.id)).length;
    trackParts.push(`${t.shortName}: ${done}/${chs.length}`);
  }

  const totalChapters = allChapters.length;
  const completedCount = state.completedChapters.length;
  const completionPct =
    totalChapters > 0 ? Math.round((completedCount / totalChapters) * 100) : 0;

  const activeNoteRaw = activeChapter ? state.notes[activeChapter.id] : undefined;
  const activeChapterNote = activeNoteRaw?.trim()
    ? activeNoteRaw.trim().slice(0, 400)
    : undefined;

  const notesCount = Object.values(state.notes).filter((v) => v && v.trim()).length;

  return {
    userName: user.name,
    totalChapters,
    completedCount,
    completionPct,
    completedCodes: completedCodes.slice(0, 20),
    bookmarkedChapters: bookmarkedChapters.slice(0, 12),
    weakQuizzes: weakQuizzes.slice(0, 8),
    strongQuizzes: strongQuizzes.slice(0, 8),
    trackSummary: trackParts.join(' • '),
    activeChapterNote,
    notesCount,
  };
}

export function formatUserContextForPrompt(ctx: UserStudyContext | null): string {
  if (!ctx) return '';

  const lines: string[] = [
    `\nSTUDENT PROFILE & STUDY CONTEXT (Use this to personalize guidance for the learner):`,
    `- Student Name: ${ctx.userName}`,
    `- Overall Progress: ${ctx.completedCount}/${ctx.totalChapters} chapters (${ctx.completionPct}%)`,
    `- By Subject: ${ctx.trackSummary}`,
    `- Saved Personal Notes: ${ctx.notesCount} note(s)`,
  ];

  if (ctx.bookmarkedChapters.length > 0) {
    lines.push(
      `- Bookmarked for Revision: ${ctx.bookmarkedChapters
        .slice(0, 6)
        .map((b) => `${b.code} (${b.title})`)
        .join(', ')}`
    );
  }
  if (ctx.weakQuizzes.length > 0) {
    lines.push(
      `- Lower Quiz Scores (<75% — reinforce gently): ${ctx.weakQuizzes
        .slice(0, 5)
        .map((w) => `${w.code} ${w.scoreText}`)
        .join(', ')}`
    );
  }
  if (ctx.strongQuizzes.length > 0) {
    lines.push(
      `- Strong Quiz Chapters: ${ctx.strongQuizzes
        .slice(0, 4)
        .map((s) => `${s.code} ${s.scoreText}`)
        .join(', ')}`
    );
  }
  if (ctx.activeChapterNote) {
    lines.push(`- Student's Own Note on Currently Open Chapter: "${ctx.activeChapterNote}"`);
  }

  return lines.join('\n') + '\n';
}
