import {
  BookOpen,
  CheckCircle2,
  Copy,
  HelpCircle,
  Layers,
  MessageSquare,
  Mic,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { speakAudioText } from '../../../utils/audioPlayer';
import { copyTextToClipboard } from '../../../utils/platform';
import { generateOfflineEnglishCoachReply } from '../../../utils/englishAiCoach';
import { MarkdownContent } from '../../studio/MarkdownContent';

type LabTab = 'translate' | 'architect' | 'pronounce' | 'roleplay' | 'intro';

export function speakEnglishText(text: string, rate = 0.95) {
  void speakAudioText(text, { lang: 'en-IN', voice: 'neerja', rate });
}

interface TranslationChallenge {
  id: string;
  category: 'being' | 'tenses' | 'modals' | 'voice' | 'prep' | 'daily';
  hindi: string;
  hint: string;
  accepted: string[];
  modelAnswer: string;
  ruleNote: string;
}

const TRANSLATION_BANK: TranslationChallenge[] = [
  {
    id: 'tr1',
    category: 'being',
    hindi: 'Mere chacha ji ek imandar adhyapak hain.',
    hint: 'My uncle + is + an honest teacher.',
    accepted: ['my uncle is an honest teacher'],
    modelAnswer: 'My uncle is an honest teacher.',
    ruleNote: 'Silent H (`honest` = vowel sound) takes `an`; singular professions MUST carry `a / an`.',
  },
  {
    id: 'tr2',
    category: 'being',
    hindi: 'Is kamre mein bees kursiyan hain.',
    hint: 'Start with Introductory `There`...',
    accepted: ['there are twenty chairs in this room', 'there are 20 chairs in this room'],
    modelAnswer: 'There are twenty chairs in this room.',
    ruleNote: 'Existence/quantity in a place opens with `There are` (matching plural `twenty chairs`).',
  },
  {
    id: 'tr3',
    category: 'being',
    hindi: 'Abhi paune saat (6:45) baje hain.',
    hint: 'It is a quarter to...',
    accepted: ['it is a quarter to seven', 'it is quarter to seven', 'its a quarter to seven'],
    modelAnswer: 'It is a quarter to seven.',
    ruleNote: 'Introductory `It` states clock time; 15 minutes before the hour uses `a quarter to`.',
  },
  {
    id: 'tr4',
    category: 'being',
    hindi: 'Kya tumhare paas meri chabi hai?',
    hint: 'Do you have...?',
    accepted: ['do you have my key', 'do you have my keys'],
    modelAnswer: 'Do you have my key?',
    ruleNote: 'Initial "Kya..." uses helping verb `Do` before `you` (`never` start Yes/No with `What`).',
  },
  {
    id: 'tr5',
    category: 'tenses',
    hindi: 'Wo subah se is kamre mein padh raha hai.',
    hint: 'has been + studying + since...',
    accepted: [
      'he has been studying in this room since morning',
      'he has been reading in this room since morning',
    ],
    modelAnswer: 'He has been studying in this room since morning.',
    ruleNote: 'Ongoing action with `since morning` requires Present Perfect Continuous (`has been + V-ing`).',
  },
  {
    id: 'tr6',
    category: 'tenses',
    hindi: 'Maine kal sham use station par nahi dekha.',
    hint: 'didn\'t + V1 (see)...',
    accepted: [
      'i did not see him at the station yesterday evening',
      'i didnt see him at the station yesterday evening',
      'i did not see her at the station yesterday evening',
      'i didnt see her at the station yesterday evening',
    ],
    modelAnswer: "I didn't see him at the station yesterday evening.",
    ruleNote: 'After `did / didn\'t`, ALWAYS keep plain `V1` (`see`), never `saw`!',
  },
  {
    id: 'tr7',
    category: 'tenses',
    hindi: 'Mere school pahunchne se pehle ghanti baj chuki thi.',
    hint: 'The bell had rung before...',
    accepted: [
      'the bell had rung before i reached the school',
      'the bell had rung before i reached school',
    ],
    modelAnswer: 'The bell had rung before I reached the school.',
    ruleNote: 'Earlier past action uses `had + V3` (`had rung`), later action after `before` uses `V2` (`reached`).',
  },
  {
    id: 'tr8',
    category: 'tenses',
    hindi: 'Jab tum Delhi pahunchoge, to mujhe phone karna.',
    hint: 'Call me when you... (NO will in when-clause!)',
    accepted: [
      'call me when you reach delhi',
      'when you reach delhi call me',
      'please call me when you reach delhi',
    ],
    modelAnswer: 'Call me when you reach Delhi.',
    ruleNote: 'Subordinate `when / if` future clauses drop `will` and stay in Simple Present (`reach`).',
  },
  {
    id: 'tr9',
    category: 'modals',
    hindi: 'Kya aap car chalana jaante hain?',
    hint: 'Do you know how to...?',
    accepted: ['do you know how to drive a car', 'do you know how to drive'],
    modelAnswer: 'Do you know how to drive a car?',
    ruleNote: 'Skills with `know` ALWAYS require **`know how to + V1`** (`never` "know to drive").',
  },
  {
    id: 'tr10',
    category: 'modals',
    hindi: 'Mujhe kal dopahar ghar jaldi lautna pada.',
    hint: 'I had to...',
    accepted: [
      'i had to return home early yesterday afternoon',
      'i had to go back home early yesterday afternoon',
    ],
    modelAnswer: 'I had to return home early yesterday afternoon.',
    ruleNote: 'Past compulsion ("padha/pada tha") takes `had to + V1` (`return` has no `back`).',
  },
  {
    id: 'tr11',
    category: 'modals',
    hindi: 'Tumhe itni tez gaadi nahi chalani chahiye thi.',
    hint: 'You should not have driven...',
    accepted: [
      'you should not have driven so fast',
      'you shouldnt have driven so fast',
      'you should not have driven the car so fast',
    ],
    modelAnswer: 'You should not have driven so fast.',
    ruleNote: 'Past regret/advice uses `should (not) have + V3`; `fast` has no `-ly`.',
  },
  {
    id: 'tr12',
    category: 'modals',
    hindi: 'Ab pachtane se koi fayda nahi hai.',
    hint: 'It is no use + V-ing...',
    accepted: [
      'it is no use repenting now',
      'there is no use repenting now',
      'it is no use regretting now',
      'it is no use crying over spilt milk now',
    ],
    modelAnswer: 'It is no use repenting now.',
    ruleNote: 'R.K. Sinha idiom: `It is no use + V-ing` (Gerund).',
  },
  {
    id: 'tr13',
    category: 'voice',
    hindi: 'Yahan taaze phal beche jaate hain.',
    hint: 'Fresh fruits are...',
    accepted: ['fresh fruits are sold here'],
    modelAnswer: 'Fresh fruits are sold here.',
    ruleNote: 'Passive Present with omitted general doer (`are sold`, `is/are + V3`).',
  },
  {
    id: 'tr14',
    category: 'voice',
    hindi: 'Maine apna laptop kal marammat karwaya.',
    hint: 'Causative: I got my laptop...',
    accepted: [
      'i got my laptop repaired yesterday',
      'i had my laptop repaired yesterday',
    ],
    modelAnswer: 'I got my laptop repaired yesterday.',
    ruleNote: 'Service done by someone else on an object uses `get + Object + V3`.',
  },
  {
    id: 'tr15',
    category: 'voice',
    hindi: 'Usne mujhse poochha ki main kahan rehta hoon.',
    hint: 'He asked me where...',
    accepted: ['he asked me where i lived', 'she asked me where i lived'],
    modelAnswer: 'He asked me where I lived.',
    ruleNote: 'Indirect questions drop `that`, invert back to `Subject + Verb`, and backshift `live -> lived`.',
  },
  {
    id: 'tr16',
    category: 'prep',
    hindi: 'Halanki usne mehnat ki, lekin wo fail ho gaya.',
    hint: 'Although he worked hard... (NO but!)',
    accepted: [
      'although he worked hard he failed',
      'though he worked hard he failed',
      'although he worked hard yet he failed',
    ],
    modelAnswer: 'Although he worked hard, he failed.',
    ruleNote: 'NEVER use `but` with `Although` — join with a comma or `yet`.',
  },
  {
    id: 'tr17',
    category: 'prep',
    hindi: 'Wo mujhse do saal senior hai aur chai ke muqable coffee pasand karta hai.',
    hint: '...senior TO me... prefers coffee TO tea.',
    accepted: [
      'he is senior to me by two years and prefers coffee to tea',
      'he is two years senior to me and prefers coffee to tea',
    ],
    modelAnswer: 'He is senior to me by two years and prefers coffee to tea.',
    ruleNote: '`Senior`, `Junior`, `Inferior`, and `Prefer` ALWAYS take **`to`**, never `than`!',
  },
  {
    id: 'tr18',
    category: 'prep',
    hindi: 'Jab tak tum abhyas nahi karoge, tum fluent nahi banoge.',
    hint: 'Unless you practise...',
    accepted: [
      'unless you practise you will not become fluent',
      'unless you practice you will not become fluent',
      'you will not become fluent unless you practise',
      'you will not become fluent unless you practice',
    ],
    modelAnswer: 'Unless you practise, you will not become fluent.',
    ruleNote: '`Unless` already means `if not` and never takes `not` or `will`.',
  },
  {
    id: 'tr19',
    category: 'daily',
    hindi: 'Agar main tumhari jagah hota, to main yeh mauka kabhi nahi chhodta.',
    hint: 'If I were you...',
    accepted: [
      'if i were you i would never miss this opportunity',
      'if i were you i would never miss this chance',
    ],
    modelAnswer: 'If I were you, I would never miss this opportunity.',
    ruleNote: '2nd Conditional advice always uses `were` for `I` + `would + V1`.',
  },
  {
    id: 'tr20',
    category: 'daily',
    hindi: 'Kripya ek minute line par intezaar karein; aapki awaaz kat rahi hai.',
    hint: 'hold on / voice is breaking up...',
    accepted: [
      'please hold on for a minute your voice is breaking up',
      'please stay on the line for a minute your voice is breaking up',
    ],
    modelAnswer: 'Please hold on for a minute; your voice is breaking up.',
    ruleNote: 'Use `hold on` (never `hold the phone`) and `voice is breaking up` (never `voice cutting`).',
  },
];

type ArchitectTense =
  | 'pres-simple'
  | 'pres-cont'
  | 'pres-perf'
  | 'pres-perf-cont'
  | 'past-simple'
  | 'past-cont'
  | 'past-perf'
  | 'fut-simple'
  | 'fut-perf'
  | 'modal-can'
  | 'modal-should'
  | 'modal-must'
  | 'passive-pres'
  | 'passive-past';

interface VerbSpec {
  v1: string;
  v2: string;
  v3: string;
  ing: string;
  es: string;
  obj: string;
  hindi: string;
}

const VERB_BANK: Record<string, VerbSpec> = {
  write: { v1: 'write', v2: 'wrote', v3: 'written', ing: 'writing', es: 'writes', obj: 'a clear email', hindi: 'likhna' },
  speak: { v1: 'speak', v2: 'spoke', v3: 'spoken', ing: 'speaking', es: 'speaks', obj: 'fluent English', hindi: 'bolna' },
  read: { v1: 'read', v2: 'read', v3: 'read', ing: 'reading', es: 'reads', obj: 'the daily newspaper', hindi: 'padhna' },
  check: { v1: 'check', v2: 'checked', v3: 'checked', ing: 'checking', es: 'checks', obj: 'the travel schedule', hindi: 'jaanch karna' },
  drink: { v1: 'drink', v2: 'drank', v3: 'drunk', ing: 'drinking', es: 'drinks', obj: 'warm water', hindi: 'peena' },
  prepare: { v1: 'prepare', v2: 'prepared', v3: 'prepared', ing: 'preparing', es: 'prepares', obj: 'fresh breakfast', hindi: 'taiyar karna' },
  learn: { v1: 'learn', v2: 'learnt', v3: 'learnt', ing: 'learning', es: 'learns', obj: 'new vocabulary', hindi: 'seekhna' },
  call: { v1: 'call', v2: 'called', v3: 'called', ing: 'calling', es: 'calls', obj: 'the manager', hindi: 'call karna' },
  send: { v1: 'send', v2: 'sent', v3: 'sent', ing: 'sending', es: 'sends', obj: 'the parcel', hindi: 'bhejna' },
  eat: { v1: 'eat', v2: 'ate', v3: 'eaten', ing: 'eating', es: 'eats', obj: 'healthy food', hindi: 'khana' },
};

const PRONOUNCE_CARDS: {
  word: string;
  cat: 'silent' | 'tricky' | 'pair';
  sound: string;
  sentence: string;
}[] = [
  { word: 'Receipt', cat: 'silent', sound: 'ri-SEET (P is silent)', sentence: 'Please keep your payment receipt safely.' },
  { word: 'Wednesday', cat: 'silent', sound: 'WENZ-day (first D & second E silent)', sentence: 'We have our weekly review on Wednesday.' },
  { word: 'Doubt', cat: 'silent', sound: 'DAUT (B is silent)', sentence: 'I had no doubt about her honesty.' },
  { word: 'Plumber', cat: 'silent', sound: 'PLUM-er (B is silent)', sentence: 'The plumber repaired the kitchen pipe.' },
  { word: 'Listen', cat: 'silent', sound: 'LI-san (T is silent)', sentence: 'Listen carefully before answering.' },
  { word: 'Knowledge', cat: 'silent', sound: 'NAW-lij (K is silent)', sentence: 'Practical knowledge creates confidence.' },
  { word: 'Honest / Hour', cat: 'silent', sound: 'ON-ist / AUR (H is silent)', sentence: 'Wait half an hour for an honest answer.' },
  { word: 'Aisle', cat: 'silent', sound: 'EYE-ul (S is silent)', sentence: 'Would you prefer a window or aisle seat?' },
  { word: 'Autumn', cat: 'silent', sound: 'AW-tum (final N is silent)', sentence: 'The evenings feel cool during autumn.' },
  { word: 'Sign / Foreign', cat: 'silent', sound: 'SAIN / FO-ran (G is silent)', sentence: 'Please sign your foreign travel form.' },
  { word: 'Breakfast', cat: 'tricky', sound: 'BREK-fast (NOT break-faast)', sentence: 'I eat a healthy breakfast at 8 AM.' },
  { word: 'Comfortable', cat: 'tricky', sound: 'KUMF-ta-bal (3 beats)', sentence: 'This wooden chair is quite comfortable.' },
  { word: 'Vegetable', cat: 'tricky', sound: 'VEJ-ta-bal (3 beats)', sentence: 'We bought fresh vegetables from the market.' },
  { word: 'Restaurant', cat: 'tricky', sound: 'RES-tront (2 beats)', sentence: 'Let us try that quiet restaurant nearby.' },
  { word: 'Schedule', cat: 'tricky', sound: 'SKE-jool / SHE-dyool', sentence: "Please confirm tomorrow morning's schedule." },
  { word: 'Queue', cat: 'tricky', sound: 'KYOO (same as letter Q)', sentence: 'Ten visitors waited patiently in the queue.' },
  { word: 'Checked / Worked', cat: 'tricky', sound: 'CHEKT / WURKT (ends in /t/, 1 beat)', sentence: 'She checked the report and worked calmly.' },
  { word: 'Decided / Wanted', cat: 'tricky', sound: 'di-SAI-did (extra syllable after t/d)', sentence: 'We decided to wake up early.' },
  { word: 'Accept vs Except', cat: 'pair', sound: 'ak-SEPT vs ik-SEPT', sentence: 'Everyone except Rahul chose to accept the invite.' },
  { word: 'Affect vs Effect', cat: 'pair', sound: 'ah-FEKT (verb) vs ih-FEKT (noun)', sentence: 'Lack of sleep affects health and shows an effect quickly.' },
  { word: 'Advice vs Advise', cat: 'pair', sound: 'ad-VICE (/s/ noun) vs ad-VIZE (/z/ verb)', sentence: 'She gave great advice and advised us to practise daily.' },
  { word: 'Lose vs Loose', cat: 'pair', sound: 'LOOZ (verb) vs LOOS (adjective)', sentence: 'Never lose your watch because the strap is loose.' },
  { word: 'Quiet vs Quite', cat: 'pair', sound: 'KWAI-at (2 beats) vs KWAIT (1 beat)', sentence: 'The library stays quiet and quite peaceful.' },
  { word: 'Principal vs Principle', cat: 'pair', sound: 'School Head vs Moral Rule', sentence: 'Our Principal believes in every honest principle.' },
];

interface RoleplayScenario {
  id: string;
  title: string;
  partnerRole: string;
  partnerLine: string;
  choices: { text: string; isBest: boolean; feedback: string }[];
}

const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'rp-doc',
    title: '1. At the Clinic / Doctor',
    partnerRole: 'Doctor',
    partnerLine: 'Good morning! What brings you in today, and how long have you had these symptoms?',
    choices: [
      {
        text: 'Doctor, I am fever from two days and throat pain.',
        isBest: false,
        feedback: 'Close idea, yet `from two days` is wrong! Duration uses **`for two days`** with **`have had`**.',
      },
      {
        text: 'Good morning, Doctor! I have had a mild fever and a sore throat for two days, and I feel weak.',
        isBest: true,
        feedback: 'Spotless! Uses `have had` + `for two days` + clear symptom terms (`sore throat`).',
      },
      {
        text: 'Give me tablet quickly, cold happened yesterday night.',
        isBest: false,
        feedback: 'Too abrupt; replace `yesterday night` with `last night` and describe symptoms clearly.',
      },
    ],
  },
  {
    id: 'rp-hotel',
    title: '2. Hotel Check-In Desk',
    partnerRole: 'Receptionist',
    partnerLine: 'Welcome to Sunrise Hotel! Here is your key card for Room 304. Anything else I can help with?',
    choices: [
      {
        text: 'Thank you! What time is breakfast served tomorrow, and is Wi-Fi included in my booking?',
        isBest: true,
        feedback: 'Warm, fluent, and covers key check-in questions smoothly.',
      },
      {
        text: 'Free food morning what time? Wifi password tell.',
        isBest: false,
        feedback: 'Incomplete fragmented phrasing — form complete polite questions with `What time is...`',
      },
      {
        text: 'Good night Sir, Room 304 okay fine.',
        isBest: false,
        feedback: 'Remember never to say `Good night` on arrival/check-in (`Good evening` if late!).',
      },
    ],
  },
  {
    id: 'rp-shop',
    title: '3. Clothing Shop Exchange',
    partnerRole: 'Store Staff',
    partnerLine: 'Hello! How can I assist you at the customer desk today?',
    choices: [
      {
        text: 'Return back this shirt — zipper damaged yesterday!',
        isBest: false,
        feedback: 'Drop `back` after `return` and soften tone politely.',
      },
      {
        text: 'Hi! I bought this jacket here yesterday and have the receipt, but the zipper is stuck — could I exchange it?',
        isBest: true,
        feedback: 'Polite, concise, mentions receipt cleanly, and ends with `Could I exchange it?`',
      },
      {
        text: 'I am having a shirt problem since yesterday.',
        isBest: false,
        feedback: 'Use `I have a small issue` instead of `am having`, and mention the exchange directly.',
      },
    ],
  },
  {
    id: 'rp-phone',
    title: '4. Phone Call — Noisy Signal',
    partnerRole: 'HR Recruiter',
    partnerLine: 'Hello, this is Meera from ABC Services calling regarding your application...',
    choices: [
      {
        text: 'Voice cutting! Hold phone 10 mins traffic!!',
        isBest: false,
        feedback: 'Never say `Voice cutting` or `Hold phone`! Use calm phone etiquette.',
      },
      {
        text: 'Hello Ms. Meera! Thank you for calling. I am in traffic and your voice is breaking up — may I call you back in ten minutes?',
        isBest: true,
        feedback: 'Exemplary phone poise: grateful opener + signal reason + clear callback time.',
      },
      {
        text: 'Yes tell! Call tomorrow okay.',
        isBest: false,
        feedback: 'Sounds dismissive to a recruiter — always ask politely before rescheduling.',
      },
    ],
  },
  {
    id: 'rp-office',
    title: '5. Team Standup / Chat Update',
    partnerRole: 'Team Lead',
    partnerLine: 'Hi! Any quick update on the weekly billing file you were checking?',
    choices: [
      {
        text: 'Checking now sir, revert back fastly!',
        isBest: false,
        feedback: 'Avoid `revert back` and `fastly`; give an accurate ETA.',
      },
      {
        text: 'Hi! I verified 40 of the 50 rows so far and fixed two duplicate entries. I will complete the rest and share the final file by 4 PM today.',
        isBest: true,
        feedback: 'Clear progress + exact action + clear deadline (`by 4 PM today`).',
      },
      {
        text: 'Hi sir.',
        isBest: false,
        feedback: 'Violates No-Hello rule and shares zero progress!',
      },
    ],
  },
  {
    id: 'rp-interview',
    title: '6. Interview Self-Intro Opening',
    partnerRole: 'Interviewer',
    partnerLine: 'Please have a seat! Tell me a little about yourself.',
    choices: [
      {
        text: 'Myself Aman, I am a pass out from 2024 belonging from Kanpur. My father works in railways.',
        isBest: false,
        feedback: 'Contains 4 classic pitfalls (`Myself`, `pass out`, `belonging from`, unrequested family details).',
      },
      {
        text: 'Thank you! My name is Aman Verma, I graduated in 2024 and have spent the last six months building hands-on skills in Excel, customer handling, and structured English communication.',
        isBest: true,
        feedback: 'Clean 3-part start (`Name -> Degree -> Practical Skills`) with zero clichés!',
      },
      {
        text: 'I am 23 years and my hobbies are watching cricket and sleeping.',
        isBest: false,
        feedback: 'Incomplete `"23 years old"` + irrelevant hobbies instead of work-ready skills.',
      },
    ],
  },
];

function normalizeAnswer(s: string): string {
  return s
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function EnglishSpokenCoachLab({ allowSpeech = true }: { allowSpeech?: boolean }) {
  const [tab, setTab] = useState<LabTab>('translate');

  // TAB 1: R.K. Sinha Hindi -> English Translation Workbench
  const [trCat, setTrCat] = useState<'all' | TranslationChallenge['category']>('all');
  const [trIdx, setTrIdx] = useState<number>(0);
  const [userTrans, setUserTrans] = useState<string>('');
  const [trResult, setTrResult] = useState<'idle' | 'pass' | 'close'>('idle');
  const [showTrHint, setShowTrHint] = useState<boolean>(false);

  const visibleChallenges = useMemo(
    () => (trCat === 'all' ? TRANSLATION_BANK : TRANSLATION_BANK.filter((t) => t.category === trCat)),
    [trCat]
  );
  const activeChallenge = visibleChallenges[Math.min(trIdx, visibleChallenges.length - 1)] || TRANSLATION_BANK[0];

  const handleCheckTranslation = () => {
    const cleanUser = normalizeAnswer(userTrans);
    if (!cleanUser) return;
    const isExact = activeChallenge.accepted.some((a) => normalizeAnswer(a) === cleanUser);
    setTrResult(isExact ? 'pass' : 'close');
  };

  // TAB 2: 12-Tense + Modal + Passive Sentence Architect
  const [archSubject, setArchSubject] = useState<'I' | 'We' | 'You' | 'He' | 'She' | 'They' | 'My friend'>('I');
  const [archVerbKey, setArchVerbKey] = useState<string>('speak');
  const [archTense, setArchTense] = useState<ArchitectTense>('pres-simple');
  const [archForm, setArchForm] = useState<'aff' | 'neg' | 'ques'>('aff');

  const architectOut = useMemo(() => {
    const v = VERB_BANK[archVerbKey] || VERB_BANK.speak;
    const isSing3 = archSubject === 'He' || archSubject === 'She' || archSubject === 'My friend';
    const isI = archSubject === 'I';
    const bePres = isI ? 'am' : isSing3 ? 'is' : 'are';
    const bePast = isI || isSing3 ? 'was' : 'were';
    const havePres = isSing3 ? 'has' : 'have';
    const doPres = isSing3 ? 'does' : 'do';

    let sentence = '';
    let formula = '';
    let hindiCue = '';

    const capSub = (s: string) => s;
    const lowSub = (s: string) => (s === 'I' ? 'I' : s === 'My friend' ? 'my friend' : s.toLowerCase());

    switch (archTense) {
      case 'pres-simple':
        formula = archForm === 'aff' ? 'S + V1/V5 + O' : archForm === 'neg' ? 'S + do/does not + V1 + O' : 'Do/Does + S + V1 + O?';
        hindiCue = `Simple Present (${v.hindi} — ta hai / te hain)`;
        sentence =
          archForm === 'aff'
            ? `${capSub(archSubject)} ${isSing3 ? v.es : v.v1} ${v.obj} every day.`
            : archForm === 'neg'
            ? `${capSub(archSubject)} ${doPres} not ${v.v1} ${v.obj} every day.`
            : `${doPres.charAt(0).toUpperCase() + doPres.slice(1)} ${lowSub(archSubject)} ${v.v1} ${v.obj} every day?`;
        break;
      case 'pres-cont':
        formula = 'S + is/am/are + V1-ing + O';
        hindiCue = `Present Continuous (${v.hindi} — raha hai / rahe hain)`;
        sentence =
          archForm === 'aff'
            ? `${capSub(archSubject)} ${bePres} ${v.ing} ${v.obj} right now.`
            : archForm === 'neg'
            ? `${capSub(archSubject)} ${bePres} not ${v.ing} ${v.obj} right now.`
            : `${bePres.charAt(0).toUpperCase() + bePres.slice(1)} ${lowSub(archSubject)} ${v.ing} ${v.obj} right now?`;
        break;
      case 'pres-perf':
        formula = 'S + has/have + V3 + O';
        hindiCue = `Present Perfect (${v.hindi} — chuka hai / liya hai)`;
        sentence =
          archForm === 'aff'
            ? `${capSub(archSubject)} ${havePres} already ${v.v3} ${v.obj}.`
            : archForm === 'neg'
            ? `${capSub(archSubject)} ${havePres} not ${v.v3} ${v.obj} yet.`
            : `${havePres.charAt(0).toUpperCase() + havePres.slice(1)} ${lowSub(archSubject)} ${v.v3} ${v.obj} yet?`;
        break;
      case 'pres-perf-cont':
        formula = 'S + has/have + been + V1-ing + since/for';
        hindiCue = `Present Perfect Continuous (subah se + ${v.hindi} + raha hai)`;
        sentence =
          archForm === 'aff'
            ? `${capSub(archSubject)} ${havePres} been ${v.ing} ${v.obj} for two hours.`
            : archForm === 'neg'
            ? `${capSub(archSubject)} ${havePres} not been ${v.ing} ${v.obj} since morning.`
            : `${havePres.charAt(0).toUpperCase() + havePres.slice(1)} ${lowSub(archSubject)} been ${v.ing} ${v.obj} since morning?`;
        break;
      case 'past-simple':
        formula = archForm === 'aff' ? 'S + V2 + O' : 'S + did not + V1 + O';
        hindiCue = `Simple Past (${v.hindi} — kiya / tha)`;
        sentence =
          archForm === 'aff'
            ? `${capSub(archSubject)} ${v.v2} ${v.obj} yesterday.`
            : archForm === 'neg'
            ? `${capSub(archSubject)} did not ${v.v1} ${v.obj} yesterday.`
            : `Did ${lowSub(archSubject)} ${v.v1} ${v.obj} yesterday?`;
        break;
      case 'past-cont':
        formula = 'S + was/were + V1-ing + O';
        hindiCue = `Past Continuous (${v.hindi} — raha tha / rahe the)`;
        sentence =
          archForm === 'aff'
            ? `${capSub(archSubject)} ${bePast} ${v.ing} ${v.obj} at 8 PM.`
            : archForm === 'neg'
            ? `${capSub(archSubject)} ${bePast} not ${v.ing} ${v.obj} then.`
            : `${bePast.charAt(0).toUpperCase() + bePast.slice(1)} ${lowSub(archSubject)} ${v.ing} ${v.obj} then?`;
        break;
      case 'past-perf':
        formula = 'S + had + V3 + before + ...';
        hindiCue = `Past Perfect (Action 1 before Action 2 — chuka tha)`;
        sentence =
          archForm === 'aff'
            ? `${capSub(archSubject)} had ${v.v3} ${v.obj} before I arrived.`
            : archForm === 'neg'
            ? `${capSub(archSubject)} had not ${v.v3} ${v.obj} before noon.`
            : `Had ${lowSub(archSubject)} ${v.v3} ${v.obj} before you arrived?`;
        break;
      case 'fut-simple':
        formula = 'S + will + V1 + O';
        hindiCue = `Simple Future (${v.hindi} — karega / karenge)`;
        sentence =
          archForm === 'aff'
            ? `${capSub(archSubject)} will ${v.v1} ${v.obj} tomorrow.`
            : archForm === 'neg'
            ? `${capSub(archSubject)} will not ${v.v1} ${v.obj} tomorrow.`
            : `Will ${lowSub(archSubject)} ${v.v1} ${v.obj} tomorrow?`;
        break;
      case 'fut-perf':
        formula = 'S + will have + V3 + by [deadline]';
        hindiCue = `Future Perfect (kal shaam tak kar chuka hoga)`;
        sentence =
          archForm === 'aff'
            ? `${capSub(archSubject)} will have ${v.v3} ${v.obj} by 6 PM.`
            : archForm === 'neg'
            ? `${capSub(archSubject)} will not have ${v.v3} ${v.obj} by 6 PM.`
            : `Will ${lowSub(archSubject)} have ${v.v3} ${v.obj} by 6 PM?`;
        break;
      case 'modal-can':
        formula = 'S + can + V1 + O';
        hindiCue = `Ability Modal (kar sakta hai)`;
        sentence =
          archForm === 'aff'
            ? `${capSub(archSubject)} can ${v.v1} ${v.obj} easily.`
            : archForm === 'neg'
            ? `${capSub(archSubject)} cannot ${v.v1} ${v.obj} without practice.`
            : `Can ${lowSub(archSubject)} ${v.v1} ${v.obj} easily?`;
        break;
      case 'modal-should':
        formula = 'S + should + V1 + O';
        hindiCue = `Advice Modal (karna chahiye)`;
        sentence =
          archForm === 'aff'
            ? `${capSub(archSubject)} should ${v.v1} ${v.obj} daily.`
            : archForm === 'neg'
            ? `${capSub(archSubject)} should not ignore ${v.obj}.`
            : `Should ${lowSub(archSubject)} ${v.v1} ${v.obj} now?`;
        break;
      case 'modal-must':
        formula = 'S + must / had to + V1';
        hindiCue = `Strong Necessity (zaroor karna chahiye)`;
        sentence =
          archForm === 'aff'
            ? `${capSub(archSubject)} must ${v.v1} ${v.obj} carefully.`
            : archForm === 'neg'
            ? `${capSub(archSubject)} must not delay ${v.obj}.`
            : `Must ${lowSub(archSubject)} ${v.v1} ${v.obj} today?`;
        break;
      case 'passive-pres': {
        formula = 'Object + is/are + V3 (+ by Object Pronoun)';
        hindiCue = `Simple Present Passive (kiya jaata hai)`;
        const objCap = v.obj.charAt(0).toUpperCase() + v.obj.slice(1);
        const objAgent: Record<string, string> = {
          I: 'me',
          We: 'us',
          You: 'you',
          He: 'him',
          She: 'her',
          They: 'them',
          'My friend': 'my friend',
        };
        const agent = objAgent[archSubject] || lowSub(archSubject);
        sentence =
          archForm === 'aff'
            ? `${objCap} is ${v.v3} by ${agent} every day.`
            : archForm === 'neg'
            ? `${objCap} is not ${v.v3} by ${agent} lazily.`
            : `Is ${v.obj} ${v.v3} properly by ${agent}?`;
        break;
      }
      case 'passive-past': {
        formula = 'Object + was/were + V3 (+ by Object Pronoun)';
        hindiCue = `Simple Past Passive (kiya gaya tha)`;
        const objCap2 = v.obj.charAt(0).toUpperCase() + v.obj.slice(1);
        const objAgent2: Record<string, string> = {
          I: 'me',
          We: 'us',
          You: 'you',
          He: 'him',
          She: 'her',
          They: 'them',
          'My friend': 'my friend',
        };
        const agent2 = objAgent2[archSubject] || lowSub(archSubject);
        sentence =
          archForm === 'aff'
            ? `${objCap2} was ${v.v3} by ${agent2} yesterday.`
            : archForm === 'neg'
            ? `${objCap2} was not ${v.v3} by ${agent2} yesterday.`
            : `Was ${v.obj} ${v.v3} by ${agent2} yesterday?`;
        break;
      }
    }

    return { sentence, formula, hindiCue, verb: v };
  }, [archSubject, archVerbKey, archTense, archForm]);

  // TAB 3: Pronunciation Filter
  const [pronCat, setPronCat] = useState<'all' | 'silent' | 'tricky' | 'pair'>('all');
  const visiblePron = useMemo(
    () => (pronCat === 'all' ? PRONOUNCE_CARDS : PRONOUNCE_CARDS.filter((p) => p.cat === pronCat)),
    [pronCat]
  );

  // TAB 4: Dialogue Roleplays
  const [rpPicks, setRpPicks] = useState<Record<string, number>>({});

  // TAB 5: Intro Builder + Instant Mistake Fixer
  const [userName, setUserName] = useState('Nitesh');
  const [city, setCity] = useState('Patna');
  const [profileMode, setProfileMode] = useState<'graduate' | 'office' | 'cyber'>('graduate');
  const [skills, setSkills] = useState('MS Excel, Networking, Linux CLI, and clear customer communication');
  const [copiedIntro, setCopiedIntro] = useState(false);
  const [customInput, setCustomInput] = useState(
    "Myself Nitesh, I am pass out in 2024 and yesterday night I didn't saw my receipt."
  );
  const [customFeedback, setCustomFeedback] = useState<string | null>(null);

  const generatedIntro =
    profileMode === 'graduate'
      ? `Good morning! My name is ${userName || 'Nitesh'}, and I am from ${city || 'India'}. I recently graduated and built strong practical fundamentals in ${skills}. Through daily structured projects and spoken English practice, I have developed clear problem-solving and teamwork habits, and I look forward to starting my career with your team.`
      : profileMode === 'office'
      ? `Hello! My name is ${userName || 'Nitesh'}, and I bring hands-on experience in client coordination, operational tracking, and ${skills}. In my previous responsibilities, I focused on clear communication and meeting deadlines reliably, and I am eager to contribute to your organization's growth.`
      : `Hello! My name is ${userName || 'Nitesh'}, and I hail from ${city || 'India'}. Over the past several months, I have trained hands-on in Networking, Linux, Windows Event Logs, Wireshark, and Splunk log triage. Now I am looking for a Junior Analyst role where I can apply my practical skills and keep growing steadily.`;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#070c17] p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-white">
            <MessageSquare className="h-4 w-4 text-emerald-400" />
            R.K. Sinha Translation, 12-Tense Architect &amp; Spoken English Lab
          </h3>
          <p className="text-[11px] text-slate-400">
            Hindi-to-English workbench, full 12-tense + passive builder, 24 pronunciation cards, roleplays &amp; fixer
            {!allowSpeech ? ' • Voice playback muted by access passcode' : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {[
            { id: 'translate', label: `1. Hindi → Eng Lab (${TRANSLATION_BANK.length})` },
            { id: 'architect', label: '2. 12-Tense & Passive Architect' },
            { id: 'pronounce', label: `3. Pronunciation (${PRONOUNCE_CARDS.length})` },
            { id: 'roleplay', label: `4. Dialogues (${ROLEPLAY_SCENARIOS.length})` },
            { id: 'intro', label: '5. Intro & Instant Fixer' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as LabTab)}
              className={`rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                tab === t.id
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: R.K. Sinha Hindi -> English Translation Workbench */}
      {tab === 'translate' && (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All Patterns (20)' },
                { id: 'being', label: 'Is/Am/Are, There & It' },
                { id: 'tenses', label: '12 Tenses & Sequence' },
                { id: 'modals', label: 'Modals & Know How To' },
                { id: 'voice', label: 'Passive, Causative & Narration' },
                { id: 'prep', label: 'Prepositions & Conjunctions' },
                { id: 'daily', label: 'Conditionals & Phone' },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setTrCat(c.id as typeof trCat);
                    setTrIdx(0);
                    setUserTrans('');
                    setTrResult('idle');
                    setShowTrHint(false);
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                    trCat === c.id
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <span className="font-mono text-[11px] text-slate-400">
              Drill {Math.min(trIdx + 1, visibleChallenges.length)}/{visibleChallenges.length}
            </span>
          </div>

          <div className="rounded-2xl border border-cyan-500/30 bg-slate-950/85 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-cyan-300">
                Translate Hindi → Clean English
              </span>
              <button
                type="button"
                onClick={() => setShowTrHint((v) => !v)}
                className="text-[11px] text-amber-300 underline hover:text-amber-200"
              >
                {showTrHint ? 'Hide Structure Clue' : 'Show Structure Clue'}
              </button>
            </div>

            <div className="text-base font-bold text-white">“{activeChallenge.hindi}”</div>
            {showTrHint && (
              <div className="rounded-lg border border-amber-500/25 bg-amber-950/20 px-3 py-1.5 text-[11px] text-amber-200">
                Structure Clue: <span className="font-mono">{activeChallenge.hint}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <input
                value={userTrans}
                onChange={(e) => {
                  setUserTrans(e.target.value);
                  setTrResult('idle');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCheckTranslation();
                }}
                placeholder="Type your exact English translation here..."
                className="flex-1 min-w-[240px] rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCheckTranslation}
                className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                Check Answer
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserTrans(activeChallenge.modelAnswer);
                  setTrResult('pass');
                }}
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300 hover:text-white"
              >
                Reveal Model
              </button>
            </div>

            {trResult !== 'idle' && (
              <div
                className={`rounded-xl border p-3 space-y-2 ${
                  trResult === 'pass'
                    ? 'border-emerald-500/40 bg-emerald-950/25'
                    : 'border-amber-500/40 bg-amber-950/25'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-bold">
                    {trResult === 'pass' ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        <span className="text-emerald-300">Exact Standard English!</span>
                      </>
                    ) : (
                      <>
                        <HelpCircle className="h-4 w-4 text-amber-400" />
                        <span className="text-amber-200">Compare with Model Answer:</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakEnglishText(activeChallenge.modelAnswer, 0.75)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-200"
                    >
                      <Volume2 className="h-3 w-3 text-cyan-300" /> Slow
                    </button>
                    <button
                      type="button"
                      onClick={() => speakEnglishText(activeChallenge.modelAnswer, 0.98)}
                      className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-2.5 py-1 text-[11px] font-bold text-slate-950"
                    >
                      <Volume2 className="h-3 w-3" /> Listen Model
                    </button>
                  </div>
                </div>
                <div className="text-sm font-semibold text-white">“{activeChallenge.modelAnswer}”</div>
                <div className="text-[11px] text-slate-300">
                  <strong className="text-cyan-300">Rule:</strong> {activeChallenge.ruleNote}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                disabled={trIdx <= 0}
                onClick={() => {
                  setTrIdx((i) => Math.max(0, i - 1));
                  setUserTrans('');
                  setTrResult('idle');
                  setShowTrHint(false);
                }}
                className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-[11px] text-slate-300 hover:text-white disabled:opacity-40"
              >
                ← Previous Sentence
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrIdx((i) => (i + 1) % visibleChallenges.length);
                  setUserTrans('');
                  setTrResult('idle');
                  setShowTrHint(false);
                }}
                className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                Next Sentence →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Full 12-Tense + Modal + Passive Sentence Architect */}
      {tab === 'architect' && (
        <div className="space-y-4 text-xs">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">1. Subject (Who?)</span>
              <select
                value={archSubject}
                onChange={(e) => setArchSubject(e.target.value as typeof archSubject)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              >
                {['I', 'We', 'You', 'He', 'She', 'They', 'My friend'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">2. Verb (V1 / V2 / V3)</span>
              <select
                value={archVerbKey}
                onChange={(e) => setArchVerbKey(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              >
                {Object.entries(VERB_BANK).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.v1} / {v.v2} / {v.v3} ({v.hindi})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">3. Tense / Modal / Passive</span>
              <select
                value={archTense}
                onChange={(e) => setArchTense(e.target.value as ArchitectTense)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              >
                <option value="pres-simple">Simple Present (V1 / -s)</option>
                <option value="pres-cont">Present Continuous (is/am/are + -ing)</option>
                <option value="pres-perf">Present Perfect (has/have + V3)</option>
                <option value="pres-perf-cont">Present Perfect Cont. (has/have been + -ing)</option>
                <option value="past-simple">Simple Past (V2 / didn&apos;t + V1)</option>
                <option value="past-cont">Past Continuous (was/were + -ing)</option>
                <option value="past-perf">Past Perfect (had + V3)</option>
                <option value="fut-simple">Simple Future (will + V1)</option>
                <option value="fut-perf">Future Perfect (will have + V3)</option>
                <option value="modal-can">Modal: Can (Ability)</option>
                <option value="modal-should">Modal: Should (Advice)</option>
                <option value="modal-must">Modal: Must (Obligation)</option>
                <option value="passive-pres">Passive: Simple Present (is + V3)</option>
                <option value="passive-past">Passive: Simple Past (was + V3)</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">4. Sentence Type</span>
              <select
                value={archForm}
                onChange={(e) => setArchForm(e.target.value as typeof archForm)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              >
                <option value="aff">Affirmative (Positive)</option>
                <option value="neg">Negative (Not)</option>
                <option value="ques">Yes/No Question (?)</option>
              </select>
            </label>
          </div>

          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/20 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                  <Layers className="h-3 w-3" /> {architectOut.formula}
                </span>
                <span className="text-[11px] text-amber-300">{architectOut.hindiCue}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakEnglishText(architectOut.sentence, 0.72)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-200 hover:border-cyan-400"
                >
                  <Volume2 className="h-3 w-3 text-cyan-300" /> Slow
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglishText(architectOut.sentence, 0.98)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1 text-[11px] font-bold text-slate-950 hover:bg-emerald-400"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Speak Sentence
                </button>
              </div>
            </div>

            <div className="text-lg font-bold tracking-tight text-white">“{architectOut.sentence}”</div>

            <div className="flex flex-wrap gap-3 border-t border-emerald-500/20 pt-2.5 font-mono text-[11px] text-slate-300">
              <span>V1: <strong className="text-cyan-300">{architectOut.verb.v1}</strong></span>
              <span>V2: <strong className="text-amber-300">{architectOut.verb.v2}</strong></span>
              <span>V3: <strong className="text-emerald-300">{architectOut.verb.v3}</strong></span>
              <span>V4 (-ing): <strong className="text-violet-300">{architectOut.verb.ing}</strong></span>
              <span>V5 (-s): <strong className="text-rose-300">{architectOut.verb.es}</strong></span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Pronunciation & Confusing Pairs Studio */}
      {tab === 'pronounce' && (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: `All Cards (${PRONOUNCE_CARDS.length})` },
              { id: 'silent', label: 'Silent Letters' },
              { id: 'tricky', label: 'Everyday Tricky Words & -ed' },
              { id: 'pair', label: 'Confused Pairs / Homophones' },
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setPronCat(c.id as typeof pronCat)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                  pronCat === c.id
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePron.map((card, i) => (
              <div
                key={i}
                className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-800 bg-slate-950/75 p-3.5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-white">{card.word}</span>
                    <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                      {card.sound}
                    </span>
                  </div>
                  <p className="mt-1.5 text-slate-300">“{card.sentence}”</p>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => speakEnglishText(`${card.word}. ${card.sentence}`, 0.72)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:border-cyan-400"
                  >
                    <Volume2 className="h-3 w-3 text-cyan-400" />
                    Slow
                  </button>
                  <button
                    type="button"
                    onClick={() => speakEnglishText(`${card.word}. ${card.sentence}`, 0.98)}
                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/30"
                  >
                    <Volume2 className="h-3 w-3" />
                    Listen Natural
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Interactive Real-Life Dialogue Roleplay */}
      {tab === 'roleplay' && (
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-300">
              Listen to your partner&apos;s line first, then pick the most natural polite response!
            </span>
            <button
              type="button"
              onClick={() => setRpPicks({})}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>

          <div className="grid gap-4">
            {ROLEPLAY_SCENARIOS.map((sc) => {
              const picked = rpPicks[sc.id];
              return (
                <div
                  key={sc.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                      <Mic className="h-3.5 w-3.5" /> {sc.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakEnglishText(sc.partnerLine, 0.95)}
                      className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200"
                    >
                      <Volume2 className="h-3 w-3" /> Play {sc.partnerRole}&apos;s Line
                    </button>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-slate-200">
                    <strong>{sc.partnerRole}:</strong> “{sc.partnerLine}”
                  </div>
                  <div className="grid gap-2">
                    {sc.choices.map((ch, idx) => {
                      const active = picked === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setRpPicks((prev) => ({ ...prev, [sc.id]: idx }));
                            if (ch.isBest) speakEnglishText(ch.text, 0.95);
                          }}
                          className={`rounded-xl border p-2.5 text-left transition ${
                            !active
                              ? 'border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-700 hover:text-white'
                              : ch.isBest
                              ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-100'
                              : 'border-rose-500/60 bg-rose-500/15 text-rose-100'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            {active &&
                              (ch.isBest ? (
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              ) : (
                                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                              ))}
                            <span>“{ch.text}”</span>
                          </div>
                          {active && (
                            <div className="mt-1.5 pl-5 text-[11px] text-slate-300">
                              {ch.feedback}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: Multi-Career Intro Builder + Instant 40-Rule Sentence Fixer */}
      {tab === 'intro' && (
        <div className="space-y-5 text-xs">
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-3">
            <div className="font-semibold text-emerald-300 flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Instant Broken-English Fixer (40-Rule Grammar &amp; Redundancy Check)
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Type any sentence to inspect (e.g., Myself Amit, I didn't went yesterday night)..."
                className="flex-1 min-w-[240px] rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const res = generateOfflineEnglishCoachReply({
                    userQuery: customInput,
                    activeChapter: null,
                    allChapters: [],
                    pinnedQuestion: null,
                  });
                  setCustomFeedback(res.content);
                  if (res.speakableLines?.[0]) speakEnglishText(res.speakableLines[0], 0.92);
                }}
                className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                Check &amp; Fix Sentence
              </button>
            </div>
            {customFeedback && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-xs leading-relaxed text-slate-200">
                <MarkdownContent markdown={customFeedback} />
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Your Name</span>
                <input
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">City / State</span>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Track / Profile Type</span>
                <select
                  value={profileMode}
                  onChange={(e) => setProfileMode(e.target.value as typeof profileMode)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
                >
                  <option value="graduate">Graduate / Fresher (Any Role)</option>
                  <option value="office">Office / Operations / Support</option>
                  <option value="cyber">IT / Cybersecurity Analyst</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">Your Key Practical Skills</span>
              <input
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </label>

            <div className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-cyan-200 flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" />
                  Your 60-Second &ldquo;Tell Me About Yourself&rdquo; Script
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakEnglishText(generatedIntro, 0.92)}
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-cyan-400"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Listen &amp; Shadow
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void copyTextToClipboard(generatedIntro);
                      setCopiedIntro(true);
                      setTimeout(() => setCopiedIntro(false), 1200);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] text-slate-200"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedIntro ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-white">“{generatedIntro}”</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
