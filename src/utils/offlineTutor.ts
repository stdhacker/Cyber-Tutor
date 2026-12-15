import type {
  AiKnowledgeMode,
  AiReplyLanguage,
  BookChapter,
  PinnedQuestion,
  UserStudyContext,
} from '../types/studio';
import { retrieveBookContext } from './bookRag';

export interface OfflineReplyResult {
  content: string;
  citedChapters: { id: string; code: string; title: string }[];
}

export function generateOfflineTutorReply(params: {
  userQuery: string;
  activeChapter: BookChapter | null;
  allChapters: BookChapter[];
  pinnedQuestion: PinnedQuestion | null;
  replyLang: AiReplyLanguage;
  knowledgeMode: AiKnowledgeMode;
  userContext?: UserStudyContext | null;
}): OfflineReplyResult {
  const {
    userQuery,
    activeChapter,
    allChapters,
    pinnedQuestion,
    replyLang,
    knowledgeMode,
    userContext = null,
  } = params;
  const qLow = userQuery.toLowerCase();
  const isHinglish = replyLang === 'hinglish';
  const studentName = userContext?.userName || 'Learner';

  const wwwNotice =
    knowledgeMode === 'www'
      ? isHinglish
        ? `> **Note (Offline Mode Active):** Abhi **Offline Smart Tutor** chal raha hai (live WWW internet answers ke liye upar **Online AI** + Settings ⚙️ mein FreeLLMAPI / Gemini / Groq API set karein). Neeche aapki app ki books se exact jawab diya gaya hai:\n\n`
        : `> **Note (Offline Mode Active):** Currently using the **Offline Smart Tutor** (to query live WWW / external model knowledge, switch to **Online AI** and configure FreeLLMAPI, Gemini, or Groq in ⚙️ Settings). Below is the grounded answer from your local books:\n\n`
      : '';

  // Special personalized mode: User Progress / Weak Areas / Profile Check
  if (
    userContext &&
    /\b(my progress|meri progress|my stats|my score|weak topic|weak chapter|what should i study|next chapter|revise|kya padh|about me|meri detail|mera data)\b/i.test(
      qLow
    )
  ) {
    const cited: { id: string; code: string; title: string }[] = [];
    const lines: string[] = [
      wwwNotice +
        (isHinglish
          ? `### 👤 ${studentName} — Personal Study Profile & Progress`
          : `### 👤 ${studentName} — Personal Study Profile & Progress`),
      `**Overall Progress:** **${userContext.completedCount}/${userContext.totalChapters} chapters (${userContext.completionPct}%)**`,
      `**Subject Breakdown:** ${userContext.trackSummary}`,
      `**Saved Notes:** ${userContext.notesCount} chapter note(s)`,
    ];

    if (userContext.weakQuizzes.length > 0) {
      lines.push(
        `\n**⚠️ Weak Quiz Topics (<75% — Revise First):**\n` +
          userContext.weakQuizzes
            .map((w) => `- **${w.code}** (${w.title}) — Score: \`${w.scoreText}\``)
            .join('\n')
      );
      for (const w of userContext.weakQuizzes.slice(0, 2)) {
        cited.push({ id: w.id, code: w.code, title: w.title });
      }
    }

    if (userContext.bookmarkedChapters.length > 0) {
      lines.push(
        `\n**🔖 Saved for Revision:**\n` +
          userContext.bookmarkedChapters
            .slice(0, 6)
            .map((b) => `- **${b.code}** — ${b.title}`)
            .join('\n')
      );
      for (const b of userContext.bookmarkedChapters.slice(0, 2)) {
        if (!cited.some((c) => c.id === b.id)) {
          cited.push({ id: b.id, code: b.code, title: b.title });
        }
      }
    }

    if (userContext.activeChapterNote && activeChapter) {
      lines.push(
        `\n**📝 Your Personal Note on ${activeChapter.code}:**\n> ${userContext.activeChapterNote}`
      );
    }

    if (userContext.weakQuizzes.length === 0 && userContext.bookmarkedChapters.length === 0) {
      lines.push(
        isHinglish
          ? `\n**Next Tip (${studentName}):** Koi bhi chapter complete karne par **Mark Complete** aur hard topics par **Revise Later** bookmark lagao — main yahan unhe track karke revision plan bana dunga!`
          : `\n**Next Tip (${studentName}):** Mark completed chapters and bookmark tricky ones with **Revise Later** so I can build a targeted revision plan here!`
      );
    }

    return {
      content: lines.join('\n\n'),
      citedChapters: cited,
    };
  }

  // Special interactive mode: Quiz me!
  if (/quiz me|test me|ask me a question|ek sawal|practice question/i.test(qLow) && activeChapter) {
    const q = activeChapter.quiz[Math.floor(Math.random() * Math.max(1, activeChapter.quiz.length))];
    if (q) {
      const optsText = q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('\n');
      const hint = isHinglish
        ? `Apna option (A/B/C/D) reply karo ya chapter ke **Questions & Practice** tab mein check karo!`
        : `Reply with your choice (A/B/C/D) or verify inside the chapter's **Questions & Practice** tab!`;
      return {
        content:
          wwwNotice +
          `### 🎯 Quick Practice Question (${activeChapter.code}: ${activeChapter.title})\n\n` +
          `**${q.question}**\n\n${optsText}\n\n` +
          `**Answer:** Option **${String.fromCharCode(65 + q.correctIndex)}** — *${q.options[q.correctIndex]}*\n` +
          `**Why:** ${q.explanation}\n\n${hint}`,
        citedChapters: [{ id: activeChapter.id, code: activeChapter.code, title: activeChapter.title }],
      };
    }
  }

  // Case 1: Pinned Question Explanation (User clicked "Ask AI" on an MCQ or Interview Q&A)
  if (pinnedQuestion) {
    const ragQuery = `${pinnedQuestion.question} ${pinnedQuestion.explanation || pinnedQuestion.answer || ''} ${userQuery}`;
    const rag = retrieveBookContext(ragQuery, allChapters, activeChapter, 3);
    const primary = rag.sections[0];

    // Spoken interview script request
    if (/speak|interview answer|kaise bol|aloud|30.?sec/i.test(qLow)) {
      const coreText =
        pinnedQuestion.kind === 'mcq' && pinnedQuestion.options && pinnedQuestion.correctIndex !== undefined
          ? `${pinnedQuestion.options[pinnedQuestion.correctIndex]}. ${pinnedQuestion.explanation || ''}`
          : pinnedQuestion.answer || '';
      return {
        content:
          wwwNotice +
          `### 🎤 30-Second Interview Spoken Answer\n\n` +
          `**Question:** *${pinnedQuestion.question}*\n\n` +
          `**Say this clearly in your interview:**\n` +
          `> "${coreText.trim()}"\n\n` +
          (primary?.samjho
            ? isHinglish
              ? `**Hinglish Recall Hook:** ${primary.samjho}\n`
              : `**Concept Anchor:** ${primary.heading} (${primary.chapterCode})\n`
            : ''),
        citedChapters: rag.citedChapters,
      };
    }

    if (pinnedQuestion.kind === 'mcq' && pinnedQuestion.options && pinnedQuestion.correctIndex !== undefined) {
      const rightIdx = pinnedQuestion.correctIndex;
      const rightLetter = String.fromCharCode(65 + rightIdx);
      const rightOpt = pinnedQuestion.options[rightIdx];

      const wrongAnalysis = pinnedQuestion.options
        .map((opt, idx) => {
          if (idx === rightIdx) return null;
          const letter = String.fromCharCode(65 + idx);
          // Look up what this distractor option actually refers to in the user's books
          const optRag = retrieveBookContext(opt, allChapters, activeChapter, 1);
          const optSec = optRag.sections[0];
          const optMeaning = optSec
            ? (optSec.samjho || optSec.body || '').replace(/\s+/g, ' ').slice(0, 150).trim()
            : '';

          if (optMeaning && !opt.toLowerCase().includes(rightOpt.toLowerCase())) {
            return isHinglish
              ? `- **Option ${letter} (\`${opt}\`):** Book (${optSec.chapterCode}) ke mutabik iska matlab/kaam hai: *${optMeaning}...* — isliye yeh is exact scenario ko solve nahi karta.`
              : `- **Option ${letter} (\`${opt}\`):** Per ${optSec.chapterCode}, this relates to: *${optMeaning}...* — which does not match this scenario's exact requirement.`;
          }
          return isHinglish
            ? `- **Option ${letter} (\`${opt}\`):** Yeh is specific condition ko fulfill nahi karta; sahi choice **\`${rightOpt}\`** hai.`
            : `- **Option ${letter} (\`${opt}\`):** Does not satisfy the exact technical condition here; **\`${rightOpt}\`** is required instead.`;
        })
        .filter(Boolean)
        .join('\n');

      // Focused reply when user asks specifically about wrong options or CLI commands
      if (/wrong|galat|baaki|other option|distractor/i.test(qLow)) {
        return {
          content:
            wwwNotice +
            `### 🔍 Option-by-Option Elimination\n\n` +
            `**Correct:** Option **${rightLetter}** (\`${rightOpt}\`) — ${pinnedQuestion.explanation || ''}\n\n` +
            `**Why Each Other Option Is Wrong:**\n${wrongAnalysis}`,
          citedChapters: rag.citedChapters,
        };
      }

      const lines = [
        wwwNotice +
          (isHinglish
            ? `### 💡 Question Breakdown (Simple Hinglish + Book Proof)`
            : `### 💡 Question Breakdown (Technical Explanation)`),
        `**Question:** ${pinnedQuestion.question}`,
        isHinglish
          ? `**Sahi Jawab:** **Option ${rightLetter} — \`${rightOpt}\`**`
          : `**Correct Answer:** **Option ${rightLetter} — \`${rightOpt}\`**`,
        isHinglish
          ? `**Aasan Samajh:** ${pinnedQuestion.explanation || 'Yeh concept seedha chapter ke practical workflow par based hai.'}`
          : `**Why It Is Right:** ${pinnedQuestion.explanation || ''}`,
        `\n**Baaki Options Comparison / Why Others Fail:**\n${wrongAnalysis}`,
      ];

      if (primary?.samjho) {
        lines.push(`\n**SAMJHO (Intuition):** ${primary.samjho}`);
      }
      if (primary?.codeBlock) {
        lines.push(`\n**Related Command / Snippet (${primary.chapterCode}):**\n${primary.codeBlock}`);
      } else if (primary?.body) {
        lines.push(`\n**Book Context (${primary.chapterCode} — ${primary.heading}):**\n${primary.body.slice(0, 420)}`);
      }

      return {
        content: lines.join('\n\n'),
        citedChapters: rag.citedChapters,
      };
    }

    // Interview / Scenario Pinned Question
    const lines = [
      wwwNotice +
        (isHinglish
          ? `### 🎯 Interview Scenario Tutor (${pinnedQuestion.chapterCode || activeChapter?.code || 'Book'})`
          : `### 🎯 Interview Scenario Tutor`),
      `**Question:** ${pinnedQuestion.question}`,
      isHinglish
        ? `**Structured Answer:** ${pinnedQuestion.answer || ''}`
        : `**Model Answer:** ${pinnedQuestion.answer || ''}`,
    ];
    if (primary?.samjho) lines.push(`**SAMJHO (Easy Intuition):** ${primary.samjho}`);
    if (primary?.codeBlock) lines.push(`**Practical Command / Rule:**\n${primary.codeBlock}`);

    return {
      content: lines.join('\n\n'),
      citedChapters: rag.citedChapters,
    };
  }

  // Case 2: Cross-Book Concept Search & Doubt Solver (No specific question pinned)
  const rag = retrieveBookContext(userQuery, allChapters, activeChapter, 3);
  if (rag.sections.length === 0) {
    return {
      content:
        wwwNotice +
        (isHinglish
          ? `Is exact phrase par book mein direct match nahi mila. Thode specific technical keywords likho (jaise \`Zeek\`, \`Suricata\`, \`ARP spoofing\`, \`IMDSv2\`, \`tstats\`, \`SYN-SENT\`), ya kisi Question ke **"Ask AI"** button par click karo!`
          : `No direct match found in the loaded chapters. Try specific technical terms (e.g. \`Zeek\`, \`Suricata\`, \`uRPF\`, \`IMDSv2\`, \`CLOSE-WAIT\`), or click **"Ask AI"** on any specific question!`),
      citedChapters: activeChapter
        ? [{ id: activeChapter.id, code: activeChapter.code, title: activeChapter.title }]
        : [],
    };
  }

  const top = rag.sections[0];
  const secondary = rag.sections.slice(1);
  const blocks: string[] = [];

  blocks.push(
    wwwNotice +
      `### 📘 ${top.chapterCode}: ${top.heading} *(${top.chapterTitle})*`
  );

  if (top.samjho && isHinglish) {
    blocks.push(`**SAMJHO (Simple Hinglish):**\n${top.samjho}`);
  }
  if (top.body) {
    blocks.push(
      isHinglish
        ? `**Technical Explanation (Book):**\n${top.body.slice(0, 650)}`
        : `**From Your Book:**\n${top.body.slice(0, 650)}`
    );
  }
  if (top.tablePreview) {
    blocks.push(`**Key Reference Table:**\n${top.tablePreview}`);
  }
  if (top.codeBlock) {
    blocks.push(`**Practical Commands / Syntax:**\n${top.codeBlock}`);
  }
  if (top.samjho && !isHinglish) {
    blocks.push(`**Intuition Summary:** ${top.samjho}`);
  }

  if (secondary.length > 0) {
    const extraNotes = secondary
      .map(
        (s) =>
          `- **${s.chapterCode} (${s.heading}):** ${(s.samjho || s.body).slice(0, 220).replace(/\n/g, ' ')}...`
      )
      .join('\n');
    blocks.push(
      isHinglish
        ? `**Related Book References:**\n${extraNotes}`
        : `**Related Sections Across Books:**\n${extraNotes}`
    );
  }

  if (userContext?.activeChapterNote && activeChapter) {
    blocks.push(
      `**📝 ${studentName}'s Saved Note (${activeChapter.code}):**\n> ${userContext.activeChapterNote}`
    );
  }

  return {
    content: blocks.join('\n\n'),
    citedChapters: rag.citedChapters,
  };
}
