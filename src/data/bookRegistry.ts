import netVol1Raw from './books/net_vol1.json';
import netVol2Raw from './books/net_vol2.json';
import netVol3Raw from './books/net_vol3.json';
import netVol4Raw from './books/net_vol4.json';
import linuxRaw from './books/linux_bash.json';
import windowsRaw from './books/windows.json';
import pythonRaw from './books/python.json';
import cLangRaw from './books/c_lang.json';
import excelRaw from './books/excel.json';
import englishCourseRaw from './books/english_course.json';
import englishQuestionsRaw from './books/english_questions.json';
import chapterQuestionsRaw from './books/chapter_questions.json';
import type { BookChapter, InterviewQA, QuizQuestion, RawBookChapter, TrackId, WorkbenchId } from '../types/studio';

const CHAPTER_QUESTIONS: Record<
  string,
  { mcqs: QuizQuestion[]; interviews: InterviewQA[] }
> = {
  ...(chapterQuestionsRaw as Record<string, { mcqs: QuizQuestion[]; interviews: InterviewQA[] }>),
  ...(englishQuestionsRaw as Record<string, { mcqs: QuizQuestion[]; interviews: InterviewQA[] }>),
};

function inferWorkbench(ch: RawBookChapter): WorkbenchId {
  const txt = `${ch.code} ${ch.title}`.toLowerCase();
  if (ch.trackId === 'networking') {
    const num = Number(ch.code.replace(/\D/g, '')) || 1;
    if (num >= 6 && num <= 9) return 'net-routing-vlan';
    if (num === 10 || num === 11) return 'net-subnet';
    if (num >= 13 && num <= 17) return 'net-tcp';
    if (num >= 18 && num <= 21) return 'net-routing-vlan';
    if (num >= 22 && num <= 24) return 'net-dns-dhcp';
    if (num === 25 || (num >= 29 && num <= 32) || num === 36 || num === 37) return 'net-http-wlan';
    if ((num >= 26 && num <= 28) || num === 45) return 'net-tls-vpn-email';
    if (num === 33 || num === 34 || (num >= 38 && num <= 41)) return 'net-routing-vlan';
    if (num === 35 || num === 42 || num === 43 || num === 44 || num === 46) return 'net-defence';
    if (num === 47 || num === 48 || num === 49 || num === 53 || num === 54 || num === 55)
      return 'net-cloud-k8s-proxy';
    if (num === 50 || num === 51 || num === 52 || num === 62) return 'net-tunnel-triage';
    if (num >= 56 && num <= 61) return 'net-pcap-host-ir';
    if (num === 63 || (num >= 65 && num <= 69)) return 'net-l2-ddos-lateral';
    if (num === 64 || num === 70 || num === 73 || num === 74 || num === 75) return 'net-soc-siem';
    if (num === 71 || num === 72 || num === 76 || num === 77) return 'net-splunk-hunting';
    if (num >= 78 && num <= 82) return 'net-web-forensics';
    return 'net-topology';
  }
  if (ch.trackId === 'linux') {
    if (ch.volumeId === 'part5' || ch.code.startsWith('B') || txt.includes('regex')) return 'linux-bash';
    if (txt.includes('permission') || txt.includes('acl') || txt.includes('suid') || ch.code === 'Ch 11')
      return 'linux-perms';
    if (ch.code === 'Ch 13' || ch.code === 'Ch 14' || ch.code === 'Ch 16' || ch.code === 'Ch 19' || ch.code === 'Ch 20')
      return 'linux-systemd-logs';
    return 'linux-terminal';
  }
  if (ch.trackId === 'windows') {
    if (ch.code === 'Ch 9' || ch.code === 'Ch 15' || txt.includes('active directory') || txt.includes('kerberos') || txt.includes('gpo'))
      return 'win-ad-kerberos';
    if (
      txt.includes('event') ||
      txt.includes('audit') ||
      txt.includes('sysmon') ||
      txt.includes('defender') ||
      txt.includes('soc') ||
      txt.includes('capstone') ||
      txt.includes('process') ||
      txt.includes('automation')
    ) {
      return 'win-events';
    }
    return 'win-cli-reg';
  }
  if (ch.trackId === 'python') return 'python-sec';
  if (ch.trackId === 'c-lang') return 'c-memory';
  if (ch.trackId === 'english') return 'eng-coach-lab';
  return 'excel-lab';
}

function extractSnippets(markdown: string, trackId: TrackId): { lang: string; code: string }[] {
  if (trackId === 'english') {
    const phrases: string[] = [];
    const seen = new Set<string>();
    const badLineRe = /❌|~~|galat|wrong|don't say|avoid|never say|not this|samjho/i;
    const badPhraseRe =
      /\b(myself|belonging from|pass out|passed out|didn't saw|didn't went|explain me|discuss about|revert back|cousin brother|cousin sister|i am agree|am having a doubt|2 brothers|father is a farmer|cattles|peoples|informations|advices|luggages|furnitures|sceneries)\b/i;

    const addClean = (rawPhrase: string) => {
      const clean = rawPhrase.replace(/\*+/g, '').replace(/\s+/g, ' ').trim();
      const key = clean.toLowerCase().replace(/[.?!]+$/, '').slice(0, 42);
      if (
        clean.length >= 12 &&
        !seen.has(key) &&
        !clean.includes('~~') &&
        !clean.includes('[') &&
        !badPhraseRe.test(clean) &&
        !/\s\/\s/.test(clean)
      ) {
        seen.add(key);
        phrases.push(clean);
      }
    };

    const lines = markdown.split(/\r?\n/);
    for (const line of lines) {
      if (badLineRe.test(line)) continue;
      for (const m of line.matchAll(/"([A-Z][^"\n]{10,140}[.?!])"/g)) {
        addClean(m[1]);
        if (phrases.length >= 24) break;
      }
      if (phrases.length >= 24) break;
    }

    // Pass 2: Extract italicized complete example sentences for grammar chapters (e.g. Nouns, Verbs, Adjectives)
    if (phrases.length < 8) {
      for (const line of lines) {
        if (badLineRe.test(line)) continue;
        for (const m of line.matchAll(/\*([A-Z][^*\n]{10,110}[.?!])\*/g)) {
          addClean(m[1]);
          if (phrases.length >= 18) break;
        }
        if (phrases.length >= 18) break;
      }
    }
    return phrases.length > 0 ? [{ lang: 'spoken-phrases', code: phrases.join('\n') }] : [];
  }

  const out: { lang: string; code: string }[] = [];
  const re = /```([^\n]*)\n([\s\S]*?)```/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(markdown)) !== null) {
    const code = m[2].trim();
    if (code.length >= 4 && out.length < 24) {
      out.push({ lang: m[1].trim() || (trackId === 'python' ? 'python' : trackId === 'c-lang' ? 'c' : trackId === 'excel' ? 'excel' : 'bash'), code });
    }
  }

  // Always scan inline commands / formulas / shortcuts cleanly line-by-line if fenced blocks are few (< 2)
  if (out.length < 2) {
    const inlineMatches: string[] = [];
    for (const line of markdown.split(/\r?\n/)) {
      const segs = line.split('`');
      for (let i = 1; i < segs.length; i += 2) {
        const tok = segs[i].trim();
        if (tok.length >= 2 && tok.length <= 120) inlineMatches.push(tok);
      }
    }
    const formulaOrShortcutMatches =
      trackId === 'excel'
        ? [
            ...markdown.matchAll(
              /(?:=[A-Z_]+\((?:[^()\n]|\([^()\n]*\))*\)|(?:Ctrl|Alt|Shift)\+(?:[A-Za-z0-9=+\-/]|Ctrl|Alt|Shift)+(?:\s*\/\s*[A-Za-z0-9]+)*)/g
            ),
          ].map((x) => x[0].trim())
        : [];
    const seen = new Set<string>();
    const combined: string[] = [];
    for (const item of [...inlineMatches, ...formulaOrShortcutMatches]) {
      if (
        item.length >= 2 &&
        !seen.has(item) &&
        !/^[-|:\s]+$/.test(item) &&
        !/^[+\-*/^]$/.test(item)
      ) {
        seen.add(item);
        combined.push(item);
      }
    }
    if (combined.length > 0) {
      out.push({
        lang: trackId === 'excel' ? 'excel-formulas-shortcuts' : 'quick-commands-syntax',
        code: combined.slice(0, 35).join('\n'),
      });
    }
  }
  return out;
}

const RAW_ALL: RawBookChapter[] = [
  ...(netVol1Raw as RawBookChapter[]),
  ...(netVol2Raw as RawBookChapter[]),
  ...(netVol3Raw as RawBookChapter[]),
  ...(netVol4Raw as RawBookChapter[]),
  ...(linuxRaw as RawBookChapter[]),
  ...(windowsRaw as RawBookChapter[]),
  ...(pythonRaw as RawBookChapter[]),
  ...(cLangRaw as RawBookChapter[]),
  ...(excelRaw as RawBookChapter[]),
  ...(englishCourseRaw as RawBookChapter[]),
];

export const ALL_BOOK_CHAPTERS: BookChapter[] = RAW_ALL.map((raw) => {
  const wb = inferWorkbench(raw);
  const qPack = CHAPTER_QUESTIONS[raw.id] ?? { mcqs: [], interviews: [] };
  return {
    ...raw,
    recommendedWorkbench: wb,
    codeSnippets: extractSnippets(raw.markdown, raw.trackId),
    quiz: qPack.mcqs,
    interviewQAs: qPack.interviews,
  };
});

export interface VolumeOption {
  volumeId: string;
  volumeLabel: string;
  count: number;
}

export function getVolumesForTrack(trackId: TrackId): VolumeOption[] {
  const map = new Map<string, VolumeOption>();
  for (const ch of ALL_BOOK_CHAPTERS) {
    if (ch.trackId !== trackId) continue;
    const prev = map.get(ch.volumeId);
    if (prev) prev.count += 1;
    else map.set(ch.volumeId, { volumeId: ch.volumeId, volumeLabel: ch.volumeLabel, count: 1 });
  }
  return Array.from(map.values());
}
