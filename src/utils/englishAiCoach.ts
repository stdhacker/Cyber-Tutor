import type {
  AiReplyLanguage,
  BookChapter,
  PinnedQuestion,
  UserStudyContext,
} from '../types/studio';
import { retrieveBookContext } from './bookRag';

interface GrammarFixRule {
  id: string;
  pattern: RegExp;
  label: string;
  fixHint: (match: RegExpMatchArray) => string;
  hinglishReason: string;
}

const GRAMMAR_FIX_RULES: GrammarFixRule[] = [
  {
    id: 'myself-name',
    pattern: /\bmyself\s+([a-zA-Z]+)/i,
    label: 'Self-Intro Opening',
    fixHint: (m) => `My name is ${m[1]} (ya "I am ${m[1]}")`,
    hinglishReason: '`Myself` se apna naam kabhi shuru nahi karte — hamesha **My name is...** ya **I am...** bolo.',
  },
  {
    id: 'belonging-from',
    pattern: /\b(am\s+)?belonging\s+from\b/i,
    label: 'City / Hometown',
    fixHint: () => `I am from ...`,
    hinglishReason: '`Belonging from` galat aadat hai — seedha **I am from [City]** bolo.',
  },
  {
    id: 'pass-out',
    pattern: /\bpass(?:ed|ing)?\s+out\b/i,
    label: 'Graduation / Degree',
    fixHint: () => `graduated in ... / completed my degree in ...`,
    hinglishReason: '`Pass out` ka English matlab behosh hona hota hai! College finish batane ke liye **graduated** bolo.',
  },
  {
    id: 'revert-back',
    pattern: /\brevert\s+back\b/i,
    label: 'Email / Chat Reply',
    fixHint: () => `reply / get back to you`,
    hinglishReason: '`Revert back` double wording hai — clean modern English mein **Please reply** ya **get back to me** bolo.',
  },
  {
    id: 'return-back',
    pattern: /\breturn\s+back\b/i,
    label: 'Double Word',
    fixHint: () => `return`,
    hinglishReason: '`Return` ke andar `back` pehle se chhupa hai — sirf **return** bolo.',
  },
  {
    id: 'cousin-sibling',
    pattern: /\bcousin\s+(brother|sister)\b/i,
    label: 'Family Word',
    fixHint: () => `cousin`,
    hinglishReason: '`Cousin` ke saath `brother` ya `sister` nahi lagate — sirf **my cousin** bolo.',
  },
  {
    id: 'explain-me',
    pattern: /\bexplain\s+me\b/i,
    label: 'Asking for Explanation',
    fixHint: () => `explain [topic] to me`,
    hinglishReason: '`Explain` ke baad seedha `me` nahi lagta — **explain this to me** bolo.',
  },
  {
    id: 'discuss-about',
    pattern: /\bdiscuss(?:ed|ing)?\s+about\b/i,
    label: 'Discussion Phrase',
    fixHint: () => `discuss [the topic] (without "about")`,
    hinglishReason: '`Discuss` ke baad `about` kabhi nahi aata — seedha **discuss the alert** bolo.',
  },
  {
    id: 'listen-me',
    pattern: /\blisten\s+(me|him|her|them|us)\b/i,
    label: 'Missing "to"',
    fixHint: (m) => `listen to ${m[1]}`,
    hinglishReason: '`Listen` ke baad hamesha **`to`** lagta hai (**listen to me**, **listen to the question**).',
  },
  {
    id: 'i-am-agree',
    pattern: /\b(am|is|are|was|were)\s+agree\b/i,
    label: 'Agreement',
    fixHint: () => `agree (bina "am/is/are" ke)`,
    hinglishReason: '`Agree` khud ek Action hai, isliye `am` mat lagao — seedha **I agree with you** bolo.',
  },
  {
    id: 'am-having',
    pattern: /\b(am|is|are)\s+having\s+(a\s+)?(doubt|question|laptop|problem|issue|experience|knowledge|idea|friend)/i,
    label: 'No "-ing" on Having',
    fixHint: (m) => `have/has ${m[2] || ''}${m[3]}`,
    hinglishReason: 'Jab "mere paas hai" (`doubt, laptop, experience`) bolna ho, to `am having` mat lagao — **I have a doubt** bolo.',
  },
  {
    id: 'am-knowing',
    pattern: /\b(am|is|are|was|were)\s+(knowing|understanding)\b/i,
    label: 'No "-ing" on Know',
    fixHint: (m) => `${m[2].toLowerCase().startsWith('k') ? 'know' : 'understand'}`,
    hinglishReason: '`Know` aur `Understand` par `-ing` nahi lagta — seedha **I know** / **I understand** bolo.',
  },
  {
    id: 'did-past',
    pattern: /\bdid(?:n't|\s+not)?\s+(?:\w+\s+)?(went|saw|came|found|made|took|sent|wrote|ran|did|had|got|checked|blocked|told|knew)\b/i,
    label: 'DID + Plain Verb Rule',
    fixHint: (m) => {
      const map: Record<string, string> = {
        went: 'go',
        saw: 'see',
        came: 'come',
        found: 'find',
        made: 'make',
        took: 'take',
        sent: 'send',
        wrote: 'write',
        ran: 'run',
        did: 'do',
        had: 'have',
        got: 'get',
        checked: 'check',
        blocked: 'block',
        told: 'tell',
        knew: 'know',
      };
      const base = map[m[1].toLowerCase()] || m[1].replace(/ed$/i, '');
      return `did/didn't + ${base} (plain word!)`;
    },
    hinglishReason: 'Jab sentence mein **`did` ya `didn\'t`** aa gaya, to aage hamesha plain original verb (`see, go, find, check`) aata hai — dobara past form nahi!',
  },
  {
    id: 'more-better',
    pattern: /\bmore\s+(better|faster|easier|stronger|safer|simpler)\b/i,
    label: 'Double Comparison',
    fixHint: (m) => `much ${m[1].toLowerCase()}`,
    hinglishReason: '`Better / Faster / Easier` mein pehle se "zyada" chhupa hai — `more` ki jagah **much** lagao (**much better**).',
  },
  {
    id: 'yesterday-night',
    pattern: /\byesterday\s+night\b/i,
    label: 'Natural Time Word',
    fixHint: () => `last night`,
    hinglishReason: 'Beeti hui raat ko hamesha **last night** bolte hain, `yesterday night` nahi.',
  },
  {
    id: 'today-morning',
    pattern: /\btoday\s+(morning|afternoon|evening)\b/i,
    label: 'Natural Time Word',
    fixHint: (m) => `this ${m[1].toLowerCase()}`,
    hinglishReason: 'Aaj ki subah/shaam ko **this morning / this evening** bolte hain.',
  },
  {
    id: 'can-to',
    pattern: /\b(can|could|should|must|will)\s+to\s+([a-zA-Z]+)/i,
    label: 'No "to" after Can/Should/Will',
    fixHint: (m) => `${m[1]} ${m[2]}`,
    hinglishReason: '`Can / Could / Should / Must / Will` ke baad kabhi `to` nahi lagta — seedha **I can check**, **You must verify** bolo.',
  },
  {
    id: 'plural-uncountable',
    pattern: /\b(informations|advices|experiences|knowledges|softwares)\b/i,
    label: 'No "s" on These Words',
    fixHint: (m) => m[1].slice(0, -1),
    hinglishReason: '`Information, Advice, Experience, Knowledge, Software` mein kabhi end mein `s` nahi lagta!',
  },
  {
    id: 'since-duration',
    pattern: /\bsince\s+(\d+|two|three|four|five|six|many|a few)\s+(minutes?|hours?|days?|weeks?|months?|years?)\b/i,
    label: 'For vs Since',
    fixHint: (m) => `for ${m[1]} ${m[2]}`,
    hinglishReason: 'Jab total time ginti (`2 hours`, `6 months`) batani ho to **`for`** lagao; exact shuruat (`9 AM`, `Monday`) ke liye **`since`** lagta hai.',
  },
  {
    id: 'he-dont',
    pattern: /\b(he|she|it|router|server|firewall)\s+don't\b/i,
    label: "Doesn't vs Don't",
    fixHint: (m) => `${m[1]} doesn't`,
    hinglishReason: '`He / She / It / One Device` ke saath **`doesn\'t`** lagta hai (`don\'t` nahi).',
  },
  {
    id: 'we-they-was',
    pattern: /\b(we|they|you)\s+was\b/i,
    label: 'Were vs Was',
    fixHint: (m) => `${m[1]} were`,
    hinglishReason: '`We / They / You` ke saath Past mein hamesha **`were`** aata hai (`was` nahi).',
  },
];

const QUICK_PHRASE_BANK: {
  match: RegExp;
  title: string;
  daily: string;
  interview: string;
  pronunciation: string;
  why: string;
  quiz: { q: string; ans: string };
}[] = [
  {
    match: /\b(tell me about yourself|intro|introduce|introduction|mera intro)\b/i,
    title: 'Self-Introduction ("Tell Me About Yourself")',
    daily: `"Hi, my name is {NAME}. I am learning cybersecurity, networking, and Linux."`,
    interview: `"Hello, my name is {NAME}. I focused deeply on networking, Linux, Windows security logs, and SIEM alert triage in my home lab. I am now looking for a SOC L1 role where I can apply these practical skills from Day 1."`,
    pronunciation: `Focused = **fo-kast** | Security = **si-kyoo-ra-ti** | Triage = **tree-aaj**`,
    why: `Kabhi "Myself {NAME}" ya family story mat bolo. Bas 3 blocks rakho: **Who you are -> Practical Labs -> Why this role**.`,
    quiz: {
      q: `"Myself Nitesh, I pass out in 2025." — ismein 2 galtiyan theek karke likho!`,
      ans: `"My name is Nitesh, and I graduated in 2025."`,
    },
  },
  {
    match: /\b(i don't know|don't know|nahi aata|na aaye|forgot|bhool)\b/i,
    title: 'How to Say "I Don\'t Know" Smartly',
    daily: `"I am not sure about that right now, let me check and get back to you."`,
    interview: `"I haven't worked directly with that tool yet, however I know similar workflows in Splunk/Linux and I can pick it up very quickly."`,
    pronunciation: `However = **hau-e-var** | Workflows = **wark-floz**`,
    why: `Tukka marne ke bajay honesty + milta-julta skill dikhana interviewer ko bahut pasand aata hai.`,
    quiz: {
      q: `Agar QRadar na aata ho par Splunk aata ho, to ek line mein kya bologe?`,
      ans: `"I haven't worked on QRadar yet, however I am comfortable with Splunk SPL."`,
    },
  },
  {
    match: /\b(email|mail|escalat|ticket|handover|slack|teams)\b/i,
    title: 'Workplace Escalation / Ticket / Chat English',
    daily: `"Hi team, I checked ticket #4821 and blocked the suspicious IP. Escalating to L2 for review."`,
    interview: `"Subject: [HIGH] Repeated Outbound Beaconing — FIN-WS-14. Action Taken: Host isolated in EDR at 11:20 UTC. Next Step: Please inspect PowerShell 4104 logs."`,
    pronunciation: `Escalating = **es-ka-lay-ting** | Suspicious = **sas-pi-shas**`,
    why: `Office messages mein "Hi sir" likhkar wait mat karo, aur "Revert back / Do the needful" ki jagah direct action + ETA likho.`,
    quiz: {
      q: `"Please revert back ASAP" ka clean modern version kya hai?`,
      ans: `"Could you please confirm by 4:00 PM UTC?"`,
    },
  },
  {
    match: /\b(repeat|samajh nahi|didn't hear|missed|audio|voice|slow)\b/i,
    title: 'Asking Interviewer to Repeat Politely',
    daily: `"Sorry, could you please repeat that once more?"`,
    interview: `"Excuse me, the audio broke for a second. Could you please repeat the last part of your question?"`,
    pronunciation: `Repeat = **ri-peet** | Clarification = **kla-ri-fi-kay-shan**`,
    why: `Guess karne se better hai politely repeat karwa lena.`,
    quiz: {
      q: `"Say again loudly!" ko polite kaise bolein?`,
      ans: `"Could you please repeat that question?"`,
    },
  },
];

const MINI_PRACTICE_TESTS = [
  {
    prompt: 'Fix this sentence: *"I didn\'t went to the lab yesterday."*',
    hint: '`didn\'t` ke baad plain word lagao!',
    answer: '**I didn\'t go to the lab yesterday.**',
  },
  {
    prompt: 'Sahi word chuno (`in / on / at`): *"The meeting is ____ Monday ____ 10:00 AM."*',
    hint: 'Din ke saath `on`, ghadi ke time ke saath `at`.',
    answer: '**on Monday at 10:00 AM**',
  },
  {
    prompt: 'Fix this sentence: *"I am having a doubt in DNS."*',
    hint: '`am having` ki jagah simple possession verb!',
    answer: '**I have a doubt in DNS.**',
  },
  {
    prompt: 'Fix this question: *"How I can block port 22?"*',
    hint: 'Question mein `can` ko `I` se pehle lao!',
    answer: '**How can I block port 22?**',
  },
  {
    prompt: 'Fix this phrase: *"Myself Nitesh, I am belonging from Delhi."*',
    hint: '`My name is` + `I am from`.',
    answer: '**My name is Nitesh, and I am from Delhi.**',
  },
  {
    prompt: 'Sahi word chuno (`for / since`): *"I have been practicing Linux ____ three months."*',
    hint: 'Total ginti (`3 months`) ke liye kaunsa aata hai?',
    answer: '**for three months**',
  },
];

export function getEnglishCoachSystemPrompt(params: {
  replyLang: AiReplyLanguage;
  userContext?: UserStudyContext | null;
  activeChapter: BookChapter | null;
  pinnedQuestion: PinnedQuestion | null;
  bookRagContext?: string;
}): string {
  const { replyLang, userContext, activeChapter, pinnedQuestion, bookRagContext } = params;
  const studentName = userContext?.userName || 'the student';

  return (
    `You are **StdHacker English Coach**, a patient, friendly personal spoken-English & IT interview trainer helping **${studentName}**.\n` +
    `LEARNER PROFILE: ${studentName} can read basic words comfortably, knows **almost ZERO formal English grammar**, thinks in Hindi/Hinglish, and wants to speak natural, confident everyday + cybersecurity/SOC interview English.\n` +
    `TEACHING LANGUAGE: ${
      replyLang === 'hinglish'
        ? 'Teach gently in simple **Hinglish** (Roman Hindi explanations + clear English examples).'
        : 'Teach in very simple, encouraging **Plain English** with short easy sentences.'
    }\n\n` +
    `STRICT TEACHING RULES:\n` +
    `1. **NO SCARY GRAMMAR JARGON:** Never confuse the learner with heavy terms like "Past Participle", "Present Perfect Continuous", or "Subjunctive". Use visual formulas like **[Who + Action + What]**, **[Did + Plain Word]**, **[Yesterday / Today / Tomorrow]**.\n` +
    `2. **ALWAYS CORRECT GENTLY:** If the user writes broken English or Hinglish, show:\n` +
    `   - **Your Corrected English:** (Clean natural sentence)\n` +
    `   - **Easy Reason (Hinglish):** (1–2 line simple explanation why)\n` +
    `   - **Pronunciation Tip:** For any tricky words, give Roman Hindi sound (e.g. Queue = "kyoo", Cache = "kash").\n` +
    `   - **Everyday vs Interview Version:** Give a simple daily line AND a sharp SOC/Office version.\n` +
    `3. **INTERACTIVE PRACTICE:** Almost every reply should end with **1 tiny Practice Test / Mini Drill** (e.g. a fill-in-the-blank or broken sentence to fix) so the student learns by doing!\n` +
    (userContext
      ? `\nSTUDENT DETAILS: Name=${userContext.userName}, Progress=${userContext.completedCount}/${userContext.totalChapters} chapters (${userContext.completionPct}%).\n`
      : '') +
    (activeChapter ? `CURRENT CHAPTER: ${activeChapter.code} — ${activeChapter.title}\n` : '') +
    (pinnedQuestion
      ? `PINNED PRACTICE QUESTION: ${pinnedQuestion.question}\n${
          pinnedQuestion.options
            ? `Options: ${pinnedQuestion.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join(' | ')}\n`
            : ''
        }${pinnedQuestion.explanation || pinnedQuestion.answer || ''}\n`
      : '') +
    (bookRagContext ? `\nENGLISH CURRICULUM CONTEXT:\n${bookRagContext}` : '')
  );
}

export function generateOfflineEnglishCoachReply(params: {
  userQuery: string;
  activeChapter: BookChapter | null;
  allChapters: BookChapter[];
  pinnedQuestion: PinnedQuestion | null;
  userContext?: UserStudyContext | null;
}): {
  content: string;
  citedChapters: { id: string; code: string; title: string }[];
  speakableLines: string[];
} {
  const { userQuery, activeChapter, allChapters, pinnedQuestion, userContext } = params;
  const studentName = userContext?.userName || 'Dost';
  const qRaw = userQuery.trim();
  const qLow = qRaw.toLowerCase();

  // 1. Quiz / Practice Drill Request
  if (/quiz me|practice test|ek test|sawaa?l|drill me|test lo/i.test(qLow)) {
    const pick = MINI_PRACTICE_TESTS[Math.floor(Math.random() * MINI_PRACTICE_TESTS.length)];
    const engChapters = allChapters.filter((c) => c.trackId === 'english');
    const sourceCh =
      activeChapter?.trackId === 'english'
        ? activeChapter
        : engChapters[Math.floor(Math.random() * Math.max(1, engChapters.length))];
    const q = sourceCh?.quiz[Math.floor(Math.random() * Math.max(1, sourceCh.quiz.length))];

    if (q) {
      const opts = q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('\n');
      return {
        content:
          `### 🎯 English Practice Test (${sourceCh.code})\n\n` +
          `Chalo **${studentName}**, yeh test solve karo (bina grammar ratte, bas sense se!):\n\n` +
          `**${q.question}**\n\n${opts}\n\n` +
          `**Answer:** Option **${String.fromCharCode(65 + q.correctIndex)}** — *${q.options[q.correctIndex]}*\n` +
          `**Easy Hinglish Reason:** ${q.explanation}\n\n` +
          `**Bonus Fix Drill:** ${pick.prompt} *(Hint: ${pick.hint})*\nAnswer: ${pick.answer}`,
        citedChapters: [{ id: sourceCh.id, code: sourceCh.code, title: sourceCh.title }],
        speakableLines: [q.options[q.correctIndex]],
      };
    }
  }

  // 2. Check Pinned Question if active
  if (pinnedQuestion && /pinned|this question|is question|option|explain/i.test(qLow)) {
    const rightText =
      pinnedQuestion.kind === 'mcq' &&
      pinnedQuestion.options &&
      pinnedQuestion.correctIndex !== undefined
        ? pinnedQuestion.options[pinnedQuestion.correctIndex]
        : pinnedQuestion.answer || '';
    const rightLetter =
      pinnedQuestion.correctIndex !== undefined
        ? String.fromCharCode(65 + pinnedQuestion.correctIndex)
        : '';

    return {
      content:
        `### 💡 Easy English Coach Breakdown\n\n` +
        `**Question:** ${pinnedQuestion.question}\n\n` +
        (rightLetter ? `**Sahi Option (${rightLetter}):** \`${rightText}\`\n\n` : '') +
        `**Bina Grammar Tension Samjho:**\n${pinnedQuestion.explanation || pinnedQuestion.answer || ''}\n\n` +
        `**🔊 Bolkar Practice Karo (Aloud 3 baar):**\n> "${rightText}"`,
      citedChapters: activeChapter
        ? [{ id: activeChapter.id, code: activeChapter.code, title: activeChapter.title }]
        : [],
      speakableLines: rightText ? [rightText] : [],
    };
  }

  // 3. Broken-English / Sentence Mistake Scanner!
  const matchedRules: { label: string; fix: string; reason: string }[] = [];
  for (const rule of GRAMMAR_FIX_RULES) {
    const m = qRaw.match(rule.pattern);
    if (m) {
      matchedRules.push({
        label: rule.label,
        fix: rule.fixHint(m),
        reason: rule.hinglishReason,
      });
    }
  }

  if (matchedRules.length > 0) {
    const itemsMd = matchedRules
      .map(
        (r, i) =>
          `${i + 1}. **${r.label} Fix ->** \`${r.fix}\`\n   - *Simple Reason:* ${r.reason}`
      )
      .join('\n');
    const drill = MINI_PRACTICE_TESTS[Math.floor(Math.random() * MINI_PRACTICE_TESTS.length)];
    const speakable = matchedRules
      .map((r) => r.fix.replace(/\(.*?\)/g, '').trim())
      .filter((s) => s.length > 4 && !s.includes('...'));

    return {
      content:
        `### ✏️ English Fix Check (${studentName})\n\n` +
        `Bahut badhiya koshish! Aapke sentence: *"${qRaw}"* mein maine yeh **${matchedRules.length} chhoti fixes** pakdi hain (bina mushkil grammar ke):\n\n` +
        `${itemsMd}\n\n` +
        `**🎯 Aapke Liye 1 Mini Practice:**\n${drill.prompt}\n*(Tap "Quiz me" to get more drills!)*`,
      citedChapters: [
        { id: 'eng-vol4-ch23', code: 'Eng 23', title: '35 High-Frequency Translation & Desi Grammar Pitfalls Fixed' },
      ],
      speakableLines: speakable,
    };
  }

  // 4. Quick Phrase / Scenario Coach (Intro, I don't know, Email, Repeat)
  for (const p of QUICK_PHRASE_BANK) {
    if (p.match.test(qLow)) {
      const daily = p.daily.replace(/\{NAME\}/g, studentName);
      const interview = p.interview.replace(/\{NAME\}/g, studentName);
      return {
        content:
          `### 🗣️ ${p.title}\n\n` +
          `**1. Aasaan Daily Version:**\n> ${daily}\n\n` +
          `**2. Sharp Office / Interview Version:**\n> ${interview}\n\n` +
          `**🔊 Sound Guide:** ${p.pronunciation}\n\n` +
          `**Bina Grammar Trick:** ${p.why}\n\n` +
          `**🎯 Quick Test:** ${p.quiz.q}\n*(Answer: ${p.quiz.ans})*`,
        citedChapters: [
          { id: 'eng-vol7-ch38', code: 'Eng 38', title: 'Job Interviews, 60-Second Self-Introduction & STAR Mastery' },
        ],
        speakableLines: [daily.replace(/"/g, ''), interview.replace(/"/g, '')],
      };
    }
  }

  // 5. Book Retrieval across English Mastery Track
  const engChapters = allChapters.filter((c) => c.trackId === 'english');
  const rag = retrieveBookContext(
    qRaw,
    engChapters.length > 0 ? engChapters : allChapters,
    activeChapter?.trackId === 'english' ? activeChapter : null,
    3
  );

  if (rag.sections.length > 0) {
    const top = rag.sections[0];
    const drill = MINI_PRACTICE_TESTS[Math.floor(Math.random() * MINI_PRACTICE_TESTS.length)];
    const speakable: string[] = [];
    const codeQuotes = (top.body + '\n' + (top.tablePreview || '')).match(/`([A-Z][a-zA-Z0-9 ,'.?!-]{10,90})`/g);
    if (codeQuotes) {
      for (const cq of codeQuotes.slice(0, 2)) {
        speakable.push(cq.slice(1, -1));
      }
    }

    return {
      content:
        `### 📘 English Coach (${top.chapterCode}: ${top.heading})\n\n` +
        (top.samjho ? `**SAMJHO (Zero-Grammar Hinglish):**\n${top.samjho}\n\n` : '') +
        (top.body ? `**Simple Guide:**\n${top.body.slice(0, 620)}\n\n` : '') +
        (top.tablePreview ? `**Quick Reference Table:**\n${top.tablePreview.slice(0, 600)}\n\n` : '') +
        `**🎯 Practice Test (${studentName}):**\n${drill.prompt}\n*(Answer: ${drill.answer})*`,
      citedChapters: rag.citedChapters,
      speakableLines: speakable,
    };
  }

  return {
    content:
      `### 👋 Hi ${studentName}! Main Aapka English Coach Hoon\n\n` +
      `Mujhe grammar rules ki tension bilkul mat do — bas apna **broken English sentence**, **Hinglish line**, ya **interview sawal** bhejo! Example:\n` +
      `- *"Check this: Myself Nitesh, I didn't saw the email yesterday night"*\n` +
      `- *"Tell me about yourself script do"*\n` +
      `- *"I don't know interview mein kaise bolu?"*\n` +
      `- *"Quiz me"* (unlimited tests ke liye!)`,
    citedChapters: [
      { id: 'eng-vol1-ch2', code: 'Eng 2', title: 'Sentence Anatomy & Hindi-to-English Word Order' },
    ],
    speakableLines: ['Hello, my name is ' + studentName + '. I practice English every day.'],
  };
}
