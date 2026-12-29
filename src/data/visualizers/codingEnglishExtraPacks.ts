import type { ChapterVisualizerPack } from '../../types/visualExplorer';
import { buildScenario, ENG_STORY_NODES, MEM_CODE_NODES } from './builders';

export const CODING_ENGLISH_EXTRA_PACKS: Record<string, ChapterVisualizerPack> = {
  'python-part1-ch7': {
    chapterId: 'python-part1-ch7',
    scenarios: [
      buildScenario({
        id: 'py-ch7-collections',
        tabLabel: 'Topic 1: list vs tuple vs set vs dict (O(1) Hash Lookup)',
        isImportant: true,
        matchKeywords: ['7.', 'list', 'tuple', 'dict', 'set', 'collection', 'hash'],
        kind: 'memory',
        acronym: 'COLLECTIONS',
        fullName: 'Python Containers: Mutable list/dict/set vs Immutable tuple',
        layerBadge: 'PYTHON • DATA STRUCTS',
        overview: 'Choosing the right structure transforms performance: `list` preserves order & allows duplicates, `set` stores unique items with instant O(1) lookup, `dict` maps Key -> Value via hashes, and `tuple` locks items immutable.',
        specs: [
          { label: 'LIST [a, b]', value: 'Ordered, Mutable, Indexable (`O(n)` membership scan)' },
          { label: 'TUPLE (a, b)', value: 'Ordered, Immutable (Safe fixed records / Dict keys)' },
          { label: 'SET {a, b}', value: 'Unordered, Unique ONLY, O(1) `in` check!' },
          { label: 'DICT {k: v}', value: 'Key-Value Hash Table, O(1) lookup (`counts.get(ip, 0)`)' },
        ],
        nodes: MEM_CODE_NODES,
        interactiveModes: [
          {
            id: 'set-dedup',
            label: 'Demo: Deduplicate IPs via Set',
            status: 'healthy',
            badge: 'O(1) FAST LOOKUP',
            summary: 'Checking `if ip in blocklist_set` takes nanoseconds even across 1,000,000 IPs, whereas `if ip in blocklist_list` scans sequentially!',
            samjho: '10 lakh blocked IPs mein search karna ho to `list` bahut slow padega — `set` ya `dict` mein `in` check instant O(1) time mein hota hai!',
            highlightNodes: ['ex', 'mem'],
            activeLinks: [{ from: 'ex', to: 'mem', label: 'Hash Bucket Direct Hit' }],
          },
          {
            id: 'tuple-lock',
            label: 'Fault: Mutating Tuple',
            status: 'fault',
            badge: 'TypeError IMMUTABLE',
            summary: 'Trying `coords[0] = 99` on a `(10, 20)` tuple raises `TypeError`—preventing accidental changes to fixed ports/credentials configs.',
            samjho: 'Tuple par taala laga hota hai: ek baar `(443, "https")` ban gaya to galti se koi element badal nahi sakta!',
            highlightNodes: ['in'],
            brokenLinks: [{ from: 'in', to: 'ex', label: 'TypeError: Item Assign Denied' }],
          },
        ],
        compareMatrix: {
          title: 'Python 4 Core Collections Side-by-Side',
          headers: ['Type', 'Syntax', 'Mutable?', 'Duplicates?', 'Best SOC / Coding Use'],
          rows: [
            ['list', '[1, 2, 2]', 'Yes', 'Allowed', 'Ordered event timelines, queues'],
            ['tuple', '(1, 2)', 'NO (Locked)', 'Allowed', 'Fixed (IP, Port) pairs, DB rows'],
            ['set', '{1, 2}', 'Yes', 'Auto-Removed', 'Unique attacker IPs, fast `in` checks'],
            ['dict', '{"ip": 5}', 'Yes', 'Keys Unique', 'IP failure counters, JSON API records'],
          ],
        },
        codeLines: [
          'seen_ips = {"10.0.0.5", "192.168.1.9"}   # set: O(1)',
          'counts = {"10.0.0.5": 12}               # dict map',
          'endpoint = ("10.0.0.5", 443)            # immutable tuple',
          'counts[ip] = counts.get(ip, 0) + 1      # safe increment',
        ],
        memorySnapshots: {
          0: { activeLine: 1, stack: [{ name: 'seen_ips', val: 'set(len=2)' }], heap: [{ addr: 'HashTbl', val: '"10.0.0.5" -> O(1)', status: 'active' }] },
          1: { activeLine: 4, stack: [{ name: 'counts.get', val: '12 + 1 = 13' }], heap: [{ addr: '0xD4', val: '{"10.0.0.5": 13}', status: 'updated' }] },
        },
        steps: [
          { title: 'HASH LOOKUP VS LINEAR SCAN', subtitle: 'dict & set hash keys directly into bucket slots', detail: 'Hashing `ip` computes an array index immediately without looping through prior elements.', samjho: 'Dictionary/Set library index card jaisa hai — seedha sahi shelf par haath padta hai.', from: 'in', to: 'ex', linkLabel: 'hash("10.0.0.5") -> Slot', proto: 'HASH', tone: 'blue', size: 'O(1)' },
          { title: 'SAFE `dict.get(key, 0)` PATTERN', subtitle: 'Avoids KeyError crash when counting new IPs', detail: '`.get(ip, 0)` returns 0 for unseen IPs cleanly instead of raising `KeyError`.', samjho: 'Log count karte waqt hamesha `counts.get(ip, 0) + 1` likho taaki naya IP aate hi crash na ho!', from: 'ex', to: 'mem', linkLabel: 'Store Counter = 13', proto: 'SAFE-GET', tone: 'green', size: '64 B' },
        ],
      }),
    ],
  },

  'python-part1-ch10': {
    chapterId: 'python-part1-ch10',
    scenarios: [
      buildScenario({
        id: 'py-ch10-files-subproc',
        tabLabel: 'Topic 1: Safe `with open()` & `subprocess` Injection Fix',
        isImportant: true,
        matchKeywords: ['10.', 'file', 'open', 'with', 'subprocess', 'os', 'shell=false'],
        kind: 'memory',
        acronym: 'SAFE IO',
        fullName: 'Context Managers (`with open()`) & Avoiding `shell=True` Command Injection',
        layerBadge: 'PYTHON • SECURITY',
        overview: 'Using `with open()` guarantees file descriptors close even if an exception fires; passing an argument list `["ping", "-c", "1", ip]` prevents shell command injection!',
        specs: [
          { label: 'CONTEXT MGR', value: '`with open(path) as f:` auto-closes FD on error' },
          { label: 'SUBPROCESS BUG', value: '`shell=True` executes `; rm -rf /` from user input!' },
          { label: 'SECURE RULE', value: 'Always pass list args + `shell=False`!' },
        ],
        nodes: MEM_CODE_NODES,
        interactiveModes: [
          {
            id: 'shell-true-hack',
            label: 'Attack: shell=True Injection',
            status: 'fault',
            badge: 'RCE VIA ; whoami',
            summary: 'Attacker supplies `8.8.8.8; whoami` into `subprocess.run("ping " + ip, shell=True)`. Shell parses `;` and executes arbitrary commands!',
            samjho: 'KHATARNAK BUG: `shell=True` lagane se user input mein `; whoami` dalte hi poora server hack (Command Injection) ho sakta hai!',
            highlightNodes: ['in', 'ex'],
            brokenLinks: [{ from: 'in', to: 'ex', label: 'Executes ; whoami (RCE!)' }],
          },
          {
            id: 'list-safe',
            label: 'Defense: List Args (shell=False)',
            status: 'healthy',
            badge: 'INJECTION BLOCKED',
            summary: 'Passing `["ping", "-n", "1", user_ip]` bypasses `/bin/sh` / `cmd.exe` entirely—`ping` treats `; whoami` purely as an invalid hostname!',
            samjho: 'List format `["ping", ip]` aur `shell=False` lagane par `;` metacharacter shell tak jaata hi nahi — safe!',
            highlightNodes: ['ex', 'mem'],
            activeLinks: [{ from: 'ex', to: 'mem', label: 'Treated as Plain String Argument', encrypted: true }],
          },
        ],
        codeLines: [
          'with open("auth.log", "r", encoding="utf-8") as f:',
          '    lines = f.readlines()',
          '# SECURE: Never shell=True with untrusted input!',
          'subprocess.run(["ping", "-n", "1", target_ip], check=False)',
        ],
        memorySnapshots: {
          0: { activeLine: 1, stack: [{ name: 'fd', val: 'Auto-Managed (__exit__)' }] },
          1: { activeLine: 4, stack: [{ name: 'argv', val: '["ping", "-n", "1", ip]' }, { name: 'shell', val: 'False (Safe)' }] },
        },
        steps: [
          { title: 'AUTO-CLOSE ON EXCEPTION (`with`)', subtitle: 'Prevents leaked OS file descriptors in loops', detail: 'Context manager invokes `f.close()` automatically upon exiting the block cleanly or via exception.', samjho: 'Error aaye ya kaam pura ho, `with` block khud file band kar deta hai — memory/FD leak zero!', from: 'in', to: 'ex', linkLabel: 'Enter __enter__ -> __exit__', proto: 'WITH-IO', tone: 'blue', size: 'FD' },
          { title: 'DIRECT EXECVE VIA ARGV LIST', subtitle: 'Skips command interpreter parsing metacharacters', detail: 'Arguments flow directly as literal strings to OS `execve`/`CreateProcess`.', samjho: '`shell=False` ke saath list pass karne se user kabhi extra `; command` nahi chala sakta.', from: 'ex', to: 'mem', linkLabel: 'Safe Subprocess Exec', proto: 'NO-SHELL', tone: 'green', size: 'Argv[]' },
        ],
      }),
    ],
  },

  'c-lang-part2-phase8': {
    chapterId: 'c-lang-part2-phase8',
    scenarios: [
      buildScenario({
        id: 'c-p8-malloc',
        tabLabel: 'Topic 1: Heap Allocation (`malloc`/`calloc`/`free`) & Bugs',
        isImportant: true,
        matchKeywords: ['phase 8', 'dynamic memory', 'malloc', 'calloc', 'realloc', 'free', 'leak', 'dangling'],
        kind: 'memory',
        acronym: 'C HEAP',
        fullName: 'Manual Heap Lifecycle, Memory Leaks & Use-After-Free Dangling Pointers',
        layerBadge: 'C • MEMORY',
        overview: 'Heap memory allocated via `malloc()` persists across function returns until manually released with `free()`. Forgetting `free()` leaks RAM; reusing `p` after `free(p)` causes critical Use-After-Free (UAF) security bugs!',
        specs: [
          { label: 'MALLOC vs CALLOC', value: 'malloc = fast uninitialized | calloc = zeroed RAM' },
          { label: 'NULL CHECK', value: 'Always verify `if (p == NULL)` before dereferencing!' },
          { label: 'AFTER FREE', value: 'ALWAYS immediately write `p = NULL;`!' },
        ],
        nodes: MEM_CODE_NODES,
        interactiveModes: [
          {
            id: 'mem-leak',
            label: 'Bug: Forgot free(p) Leak',
            status: 'fault',
            badge: 'RAM LEAKED ON LOOP',
            summary: 'Overwriting `p` or returning without `free(p)` leaves orphan Heap bytes unreachable until OS kills the daemon (OOM).',
            samjho: 'Kamra (Heap RAM) book karke chaabi kho do (`p` overwrite bina `free` kiye) = Memory Leak! Long-running servers hang ho jate hain.',
            highlightNodes: ['mem'],
            brokenLinks: [{ from: 'ex', to: 'mem', label: '0x2004 Orphaned Leak!' }],
          },
          {
            id: 'uaf-dangling',
            label: 'Bug: Use-After-Free (Zero `p=NULL`)',
            status: 'fault',
            badge: 'SECURITY EXPLOIT RISK',
            summary: 'Calling `free(p)` returns memory to allocator while `p` still holds `0x2004` (Dangling Pointer). Writing `*p` later corrupts another object!',
            samjho: 'Hotel check-out (`free(p)`) ke baad purani chaabi (`p`) mat rakho — `p = NULL;` set karo warna agle guest ka data corrupt (Use-After-Free exploit) ho jayega!',
            highlightNodes: ['in', 'mem'],
            brokenLinks: [{ from: 'in', to: 'mem', label: '*p Touches Freed 0x2004!' }],
          },
        ],
        codeLines: [
          'int *p = (int*) malloc(4 * sizeof(int));',
          'if (p == NULL) return 1;    // Always verify!',
          'p[0] = 42;',
          'free(p); p = NULL;          // Stops Use-After-Free!',
        ],
        memorySnapshots: {
          0: { activeLine: 1, stack: [{ name: 'p (ptr)', val: '0x2004 (Heap)' }], heap: [{ addr: '0x2004', val: '16 Bytes [garbage]', status: 'malloc()' }] },
          1: { activeLine: 3, stack: [{ name: 'p (ptr)', val: '0x2004' }], heap: [{ addr: '0x2004', val: 'p[0] = 42', status: 'in use' }] },
          2: { activeLine: 4, stack: [{ name: 'p (ptr)', val: 'NULL (0x0)' }], heap: [{ addr: '0x2004', val: 'Released cleanly', status: 'freed' }] },
        },
        steps: [
          { title: 'ALLOCATE ON HEAP + CHECK NULL', subtitle: 'Stack pointer `p` points to 16-byte Heap block', detail: 'Check `p != NULL` right after `malloc` so out-of-memory conditions never trigger NULL pointer crashes.', samjho: '`malloc` OS se Heap mein space maangta hai — pehle check karo `NULL` to nahi mila!', from: 'in', to: 'mem', linkLabel: 'malloc(16) -> 0x2004', proto: 'ALLOC', tone: 'blue', size: '16 B' },
          { title: 'RELEASE & ZERO OUT (`p = NULL`)', subtitle: 'Closes dangling pointer Use-After-Free vulnerability', detail: 'Freeing returns block cleanly to allocator; clearing `p = NULL` guarantees accidental `*p` cannot corrupt live heap objects.', samjho: '`free(p)` ke turant baad `p = NULL` likhna ek senior C engineer ki sabse zaroori aadat hai!', from: 'ex', to: 'mem', linkLabel: 'free(p) + p = NULL OK', proto: 'CLEAN', tone: 'green', size: '0 Leaks' },
        ],
      }),
    ],
  },

  'excel-part2-ch8': {
    chapterId: 'excel-part2-ch8',
    scenarios: [
      buildScenario({
        id: 'xl-ch8-pivot',
        tabLabel: 'Topic 1: PivotTable 4 Quadrants (Filters/Cols/Rows/Values)',
        isImportant: true,
        matchKeywords: ['ch 8', 'pivottable', 'pivot', 'rows', 'columns', 'values', 'filters'],
        kind: 'memory',
        acronym: 'PIVOT TABLE',
        fullName: 'Instant Multi-Million Row Summary via Pivot Quadrants (Zero Manual Formulas)',
        layerBadge: 'EXCEL • ANALYTICS',
        overview: 'Drag raw tabular logs/sales columns into 4 quadrants: Filters (Global page slicer), Rows (Vertical groups), Columns (Cross-tab groups), Values (SUM/COUNT aggregations).',
        specs: [
          { label: 'VALUES QUADRANT', value: 'Drops Numbers here (SUM / COUNT / AVERAGE)' },
          { label: 'TRAP: COUNT vs SUM', value: 'Blank or 1 Text cell switches SUM -> Count quietly!' },
          { label: 'REFRESH', value: 'Alt+F5 refreshes Pivot cache after editing raw table!' },
        ],
        nodes: MEM_CODE_NODES,
        codeLines: [
          'Rows: Department  |  Columns: Region  |  Values: Sum of Spend',
          '// Format raw data as Ctrl+T Table FIRST so Pivot auto-expands!',
          'Alt + N + V  ->  Insert PivotTable',
        ],
        memorySnapshots: {
          0: { activeLine: 3, stack: [{ name: 'Source Table', val: 'Ctrl+T Clean Table' }, { name: 'Raw Rows', val: '50,000 rows' }] },
          1: { activeLine: 1, stack: [{ name: 'Row Axis', val: 'SOC / IT / HR' }, { name: 'Aggregated', val: 'SUM(Spend) Clean!' }] },
        },
        steps: [
          { title: 'CONVERT RAW RANGE TO TABLE (`Ctrl+T`) FIRST', subtitle: 'Ensures new rows automatically include when refreshing Pivot', detail: 'Every column header must be unique and non-empty with zero merged cells inside source data.', samjho: 'Pivot banane se pehle data par `Ctrl+T` lagao taaki kal naye rows jodne par sirf Refresh (`Alt+F5`) se report update ho jaye!', from: 'in', to: 'ex', linkLabel: 'Ctrl+T -> Insert Pivot', proto: 'CTRL+T', tone: 'blue', size: '50k Rows' },
          { title: 'DRAG FIELDS INTO 4 QUADRANTS & REFRESH', subtitle: 'Summarize 50,000 rows in 10 seconds cleanly', detail: 'Switch Values Field Settings between Sum, Count, % of Grand Total cleanly.', samjho: 'Text fields Rows/Columns mein, Numbers Values mein! Kabhi data change karo to Pivot par Right-Click -> Refresh (`Alt+F5`) dabana na bhulein.', from: 'ex', to: 'mem', linkLabel: 'Aggregate 4-Quadrant Grid', proto: 'PIVOT', tone: 'green', size: 'Summary' },
        ],
      }),
    ],
  },

  'eng-vol1-ch5': {
    chapterId: 'eng-vol1-ch5',
    scenarios: [
      buildScenario({
        id: 'eng5-articles',
        tabLabel: 'Topic 1: A vs An (SOUND Rule!) + THE + Zero Article Traps',
        isImportant: true,
        matchKeywords: ['article', 'a ', 'an ', 'the ', 'zero article', 'vowel sound'],
        kind: 'english',
        acronym: 'A / AN / THE',
        fullName: 'Sound Rule (`an hour`, `a university`), Specific `THE` & Zero Article General Plural',
        layerBadge: 'ENGLISH • CH 5',
        overview: 'NEVER pick `a` vs `an` by looking at spelling letters (a,e,i,o,u)! Listen strictly to the FIRST PRONUNCIATION SOUND: Vowel sound ("uh/aa/eh/ee/oo") takes `an`; Consonant sound ("yu/wah") takes `a`!',
        specs: [
          { label: 'AN + VOWEL SOUND', value: 'an hour (आवर), an honest man, an M.A. (एम-ए), an SMS' },
          { label: 'A + CONSONANT SOUND', value: 'a university (यूनिवर्सिटी = Y), a one-rupee note (व = W)' },
          { label: 'ZERO ARTICLE', value: 'No `THE` before general plural/abstract/meals (`Coffee wakes me`)' },
        ],
        nodes: ENG_STORY_NODES,
        interactiveModes: [
          {
            id: 'sound-trap',
            label: 'Test: `an hour` vs `a university`',
            status: 'compare',
            badge: 'SOUND WINS OVER SPELLING',
            summary: '"Hour" starts with letter H (silent!) -> sounds like "ower" (vowel!) -> `AN hour`. "University" starts with U -> sounds like "Yoo" (`Y` consonant!) -> `A university`!',
            samjho: 'A/An letter (`a,e,i,o,u`) dekh kar mat lagao — awaaz suno! "अ/आ/इ/ए/ओ" aaye to `AN` (jaise `an hour`, `an MLA`), aur "य/व" sound aaye to `A` (`a university`, `a one-day match`)!',
            highlightNodes: ['hi', 'gr', 'en'],
          },
          {
            id: 'zero-trap',
            label: 'Mistake: "The life is hard"',
            status: 'fault',
            badge: 'DROP THE FOR GENERAL',
            summary: 'Speaking generally about abstract nouns, languages, sports, or plurals drops `the`: say "Life is hard" and "Dogs are loyal", NOT "The dogs are loyal".',
            samjho: 'Aam baat (General) ke liye `The` nahi lagta: "Cricket is fun" (THE cricket galat!). Jab kisi KHAAS cheez ki baat ho tabhi `The` lagao ("The cricket match yesterday").',
            highlightNodes: ['gr', 'en'],
          },
        ],
        englishCards: {
          0: {
            hindiThought: 'Main ek ghante mein ek university jaunga.',
            slots: [{ role: 'Vowel Sound ("आ")', text: 'in an hour' }, { role: 'Y-Sound ("य")', text: 'to a university.' }],
            mistake: 'in a hour to an university.',
            natural: 'I will visit a university in an hour.',
          },
          1: {
            hindiThought: 'Wo ek honest officer aur ek M.B.A. hai.',
            slots: [{ role: 'Silent H ("ऑ")', text: 'an honest officer' }, { role: 'Sound ("एम")', text: 'an MBA.' }],
            mistake: 'He is a honest officer and a MBA.',
            natural: 'He is an honest officer and an MBA.',
          },
        },
        steps: [
          { title: 'CHECK FIRST SPOKEN SOUND (NOT LETTER)', subtitle: 'Vowel sound (अ/आ/इ/उ/ए) -> `an`; Consonant sound -> `a`', detail: 'Acronyms like FBI, FIR, MBA start with vowel sounds (`ef`, `em`), so ALL take `an`!', samjho: 'M.L.A. / S.P. / F.I.R. bolne mein "एम", "एस", "एफ" (ए vowel sound!) se shuru hote hain, isliye inke aage `an` lagta hai!', from: 'hi', to: 'gr', linkLabel: 'Listen First Sound -> A/An', proto: 'SOUND', tone: 'blue', size: 'Sound!' },
          { title: '`THE` ONLY WHEN SPECIFIC / BOTH KNOW WHICH ONE', subtitle: 'General concepts take Zero Article (nothing!)', detail: '"Open the door" = specific door in this room. "Doors keep heat in" = general doors -> Zero Article.', samjho: 'Dono ko pata hai kaun sa ("the password I sent") to `THE`, warna general baat par kuch nahi (Zero Article)!', from: 'gr', to: 'en', linkLabel: 'Specific = THE | Gen = Ø', proto: 'SPECIFIC', tone: 'green', size: 'Natural' },
        ],
      }),
    ],
  },

  'eng-vol2-ch11': {
    chapterId: 'eng-vol2-ch11',
    scenarios: [
      buildScenario({
        id: 'eng11-in-on-at',
        tabLabel: 'Topic 1: Time & Place Pyramid (`AT` < `ON` < `IN`) + Traps',
        isImportant: true,
        matchKeywords: ['11.', 'preposition', 'in ', 'on ', 'at ', 'since', 'for', 'between', 'among'],
        kind: 'english',
        acronym: 'AT / ON / IN',
        fullName: 'Zero-Confusion Pyramid for Time/Place + Fixed Verb Combinations',
        layerBadge: 'ENGLISH • CH 11',
        overview: 'Think like a zoom lens: `IN` = big enclosed box (Year, Month, City, Room); `ON` = flat line/surface (Days, Dates, Floor, Table); `AT` = exact pinpoint dot (Exact clock time, Exact door/counter).',
        specs: [
          { label: 'TIME PYRAMID', value: 'IN 2026 / July  ->  ON Monday / July 5  ->  AT 9:30 AM' },
          { label: 'PLACE PYRAMID', value: 'IN India / Room -> ON Main Road / Table -> AT the Door' },
          { label: 'NO PREPOSITION!', value: 'Discuss / Reach / Enter / Order / Married -> DROP to/about/in!' },
        ],
        nodes: ENG_STORY_NODES,
        compareMatrix: {
          title: 'Preposition Confusions & Indian-English Traps',
          headers: ['Situation', 'Correct English', 'Common Mistake (Avoid!)'],
          rows: [
            ['Discuss topic', 'Let us discuss this alert.', 'discuss ABOUT this alert [Wrong]'],
            ['Reach destination', 'I reached office at 9 AM.', 'reached TO / AT office [Wrong]'],
            ['Enter room/system', 'He entered the room.', 'entered INTO the room [Wrong]'],
            ['Watch/time by watch', 'What is the time BY your watch?', 'time IN your watch [Wrong]'],
          ],
        },
        englishCards: {
          0: {
            hindiThought: 'Hum Monday ko subah 10 baje Delhi mein milenge.',
            slots: [{ role: 'Day (Surface)', text: 'on Monday' }, { role: 'Clock Dot', text: 'at 10 AM' }, { role: 'City Box', text: 'in Delhi.' }],
            mistake: 'We will meet in Monday on 10 AM at Delhi.',
            natural: 'We will meet in Delhi on Monday at 10 AM.',
          },
          1: {
            hindiThought: 'Aao is bug par discuss karein jab main office pahunchu.',
            slots: [{ role: 'NO about!', text: 'Let us discuss this bug' }, { role: 'NO to!', text: 'when I reach office.' }],
            mistake: 'Let us discuss about this bug when I reach to office.',
            natural: 'Let us discuss this bug when I reach office.',
          },
        },
        steps: [
          { title: 'ZOOM LENS: IN (BOX) -> ON (DAY) -> AT (EXACT DOT)', subtitle: 'IN months/years/cities; ON days/dates/surfaces; AT exact times/spots', detail: 'Use `in` for large boundaries (`in August`, `in Delhi`), `on` for days/dates (`on Friday`, `on 15 Aug`), `at` for clock pinpoints (`at 6 PM`, `at the gate`).', samjho: 'Bade time/jagah (Saal, Mahina, Shahar) = `IN`; Din/Date/Surface = `ON`; Exact Ghadi ka time/Gate = `AT`!', from: 'hi', to: 'gr', linkLabel: 'Big IN -> Day ON -> Dot AT', proto: 'PYRAMID', tone: 'blue', size: 'Zoom' },
          { title: 'DROP EXTRA PREPOSITIONS AFTER TRANSITIVE VERBS', subtitle: 'Discuss, Reach, Enter, Return, Emphasize take NO extra preposition!', detail: 'Memorize top 5 interview fixes: `discuss X` (no about), `reach X` (no to), `enter room` (no into), `marry X` (no with).', samjho: 'Interview trap: "Discuss about", "Reach to office", "Enter into" sab galat hai — direct bolo "Discuss this" aur "Reach office"!', from: 'gr', to: 'en', linkLabel: 'Clean Verb -> Direct Object', proto: 'TRAP-FIX', tone: 'green', size: 'Natural' },
        ],
      }),
    ],
  },
};
