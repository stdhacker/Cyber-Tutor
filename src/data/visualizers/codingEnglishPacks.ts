import type { ChapterVisualizerPack } from '../../types/visualExplorer';
import { buildScenario, ENG_STORY_NODES, MEM_CODE_NODES } from './builders';

export const CODING_ENGLISH_PACKS: Record<string, ChapterVisualizerPack> = {
  'python-part1-ch0': {
    chapterId: 'python-part1-ch0',
    scenarios: [
      buildScenario({
        id: 'py-ch0-exec',
        tabLabel: 'Topic 1: Source -> Bytecode -> Python VM & Symbols',
        isImportant: true,
        kind: 'memory',
        acronym: 'PYTHON VM',
        fullName: 'How Python Reads Quotes, Brackets, Colons & Indentation',
        layerBadge: 'PYTHON • CH 0',
        overview: 'Python compiles `.py` to bytecode and executes top-to-bottom via PVM. Four spaces of indentation define blocks instead of `{}`.',
        specs: [
          { label: 'QUOTES', value: '"text" = Literal text (String) | No quotes = Variable' },
          { label: 'COLON + INDENT', value: ': opens a block; 4 spaces MUST align inside!' },
          { label: 'COMMON TRAP', value: 'NameError = missing quotes or typo in name' },
        ],
        codeLines: [
          'target_ip = "192.168.1.50"',
          'if target_ip != "":',
          '    print("Scanning:", target_ip)',
        ],
        memorySnapshots: {
          0: { activeLine: 1, stack: [{ name: 'target_ip', val: '"192.168.1.50" (str)' }] },
          1: { activeLine: 2, stack: [{ name: 'condition', val: 'True (block entered)' }] },
          2: { activeLine: 3, stack: [{ name: 'stdout', val: 'Scanning: 192.168.1.50' }] },
        },
        steps: [
          { title: 'QUOTES DISTINGUISH DATA VS VARIABLE', subtitle: '"192.168.1.50" is String data; target_ip is Variable', detail: 'Forgetting quotes causes SyntaxError or NameError because Python looks for a variable.', samjho: 'Quotes lagane par Python use seedha Text samajhta hai; bina quotes ke wo use Variable ka naam dhundhta hai!', from: 'in', to: 'ex', linkLabel: 'Parse Quotes & Tokens', proto: 'SYNTAX', tone: 'blue', size: '3 lines' },
          { title: 'COLON (:) + 4-SPACE INDENTATION', subtitle: 'Indentation defines code ownership inside `if` / loops', detail: 'Mixing tabs and spaces triggers `IndentationError`.', samjho: 'Python mein `{}` curly brackets nahi hote — colon `:` ke baad 4 spaces se pata chalta hai kaun si line block ke andar hai.', from: 'ex', to: 'mem', linkLabel: 'Execute Print to Console', proto: 'PVM', tone: 'green', size: 'stdout' },
        ],
      }),
    ],
  },

  'python-part1-ch1': {
    chapterId: 'python-part1-ch1',
    scenarios: [
      buildScenario({
        id: 'py-ch1-types',
        tabLabel: 'Topic 1: Dynamic Binding & Type Traps (int vs str "443")',
        isImportant: true,
        kind: 'memory',
        acronym: 'TYPES & RAM',
        fullName: 'Python Name Labels -> Typed Heap Objects (int / float / str / bool)',
        layerBadge: 'PYTHON • CH 1',
        overview: 'Variables in Python are labels pointing to typed objects in RAM. `"443"` (str) + `1` crashes with `TypeError` until cast with `int("443")`.',
        specs: [
          { label: '4 CORE TYPES', value: 'int (443), float (3.14), str ("ip"), bool (True/False)' },
          { label: 'INPUT TRAP', value: 'input() ALWAYS returns `str` — cast with int()!' },
          { label: 'CHECK TYPE', value: 'type(var) inspects actual runtime class' },
        ],
        codeLines: [
          'port_text = "443"       # <class str>',
          'port_num = int(port_text) # 443 <class int>',
          'is_https = (port_num == 443)',
        ],
        memorySnapshots: {
          0: { activeLine: 1, stack: [{ name: 'port_text', val: '"443" (str)' }] },
          1: { activeLine: 2, stack: [{ name: 'port_num', val: '443 (int)' }], heap: [{ addr: '0x2A', val: 'int(443)', status: 'allocated' }] },
          2: { activeLine: 3, stack: [{ name: 'is_https', val: 'True (bool)' }] },
        },
        steps: [
          { title: 'LABEL BINDS TO OBJECT TYPE', subtitle: '"443" is string text, NOT math integer 443', detail: 'Comparing `"443" == 443` evaluates to `False`! Always verify types.', samjho: '"443" aur 443 Python ke liye bilkul alag hain — `"443"` shabd hai aur `443` number! Compare karne se `False` aayega.', from: 'in', to: 'ex', linkLabel: 'int("443") Cast', proto: 'CAST', tone: 'blue', size: '28 B' },
          { title: 'BOOLEAN EXPRESSION EVALUATES', subtitle: '443 == 443 -> True (Capital T!)', detail: 'In Python, `True` and `False` always start with uppercase.', samjho: '`bool` value mein `True` aur `False` ka pehla akshar hamesha Capital hota hai.', from: 'ex', to: 'mem', linkLabel: 'Store bool(True)', proto: 'BOOL', tone: 'green', size: '1 B' },
        ],
      }),
    ],
  },

  'python-part1-ch2': {
    chapterId: 'python-part1-ch2',
    scenarios: [
      buildScenario({
        id: 'py-ch2-ops',
        tabLabel: 'Topic 1: `/`, `//`, `%`, Comparison (`==`) & `and`/`or`/`not`',
        isImportant: true,
        kind: 'memory',
        acronym: 'OPERATORS',
        fullName: 'Arithmetic vs Modulo (`%`) vs Short-Circuit Logic (`and`/`or`)',
        layerBadge: 'PYTHON • CH 2',
        overview: 'Single `=` assigns a value, double `==` checks equality! Division `/` returns float (`5/2 == 2.5`) while `//` drops decimals (`2`) and `%` gives remainder (`1`).',
        specs: [
          { label: '/ vs //', value: '5 / 2 = 2.5 (float)  |  5 // 2 = 2 (floor int)' },
          { label: '= vs ==', value: 'x = 5 (assign)  |  x == 5 (True/False check)' },
          { label: 'SHORT-CIRCUIT', value: '`and` stops early if left side is False!' },
        ],
        codeLines: [
          'failed = 6; blocked = False',
          'is_even = (failed % 2 == 0)',
          'alert = (failed > 5) and (not blocked)',
        ],
        memorySnapshots: {
          0: { activeLine: 1, stack: [{ name: 'failed', val: '6' }, { name: 'blocked', val: 'False' }] },
          1: { activeLine: 2, stack: [{ name: 'failed % 2', val: '0 -> True' }] },
          2: { activeLine: 3, stack: [{ name: 'alert', val: 'True (Fire Alert!)' }] },
        },
        steps: [
          { title: 'ARITHMETIC & MODULO (`%`) CHECK', subtitle: '6 % 2 == 0 remainder -> Even check', detail: 'Modulo `%` returns remainder — essential for even/odd, wrap-around & hash buckets.', samjho: '`%` (Modulo) division ka bacha hua Remainder deta hai — Even/Odd aur loop intervals ke liye gold!', from: 'in', to: 'ex', linkLabel: '6 % 2 == 0 -> True', proto: 'MATH', tone: 'blue', size: 'Op' },
          { title: 'LOGICAL GATES (`and`, `or`, `not`)', subtitle: '(6 > 5) is True AND (not False) is True -> Trigger Alert', detail: 'In Python use `and`/`or`/`not` words (NOT `&&`/`||` from C!).', samjho: '`=` value daalta hai, `==` compare karta hai, aur Python mein conditions jodne ke liye `and`/`or` words likhte hain.', from: 'ex', to: 'mem', linkLabel: 'alert = True', proto: 'LOGIC', tone: 'green', size: 'bool' },
        ],
      }),
    ],
  },

  'python-part1-ch12': {
    chapterId: 'python-part1-ch12',
    scenarios: [
      buildScenario({
        id: 'py-ch12-oop',
        tabLabel: 'Topic 1: Class Blueprint -> `__init__` -> Heap Instances (`self`)',
        isImportant: true,
        kind: 'memory',
        acronym: 'PYTHON OOP',
        fullName: 'How Class Blueprints Stamp Distinct Objects in Memory (`self`)',
        layerBadge: 'PYTHON • OOP',
        overview: 'A `class` is a blueprint; calling `Host("10.0.0.5")` allocates a distinct Heap object and passes it automatically as `self` into `__init__`.',
        specs: [
          { label: 'SELF', value: 'Auto-passed reference to the current object instance' },
          { label: 'TRAP', value: 'Mutable class attribute (list=[]) is shared by ALL objects!' },
          { label: 'FIX', value: 'Always initialize `self.alerts = []` inside `__init__`' },
        ],
        codeLines: [
          'class Host:',
          '    def __init__(self, ip): self.ip = ip; self.risk = 0',
          'h1 = Host("10.0.0.5"); h2 = Host("10.0.0.9")',
          'h1.risk += 10  # Does NOT touch h2.risk!',
        ],
        memorySnapshots: {
          0: { activeLine: 2, stack: [{ name: 'class', val: 'Host' }], heap: [{ addr: 'Class', val: 'Host blueprint in RAM', status: 'blueprint' }] },
          1: { activeLine: 3, stack: [{ name: 'h1', val: '-> 0xA1' }, { name: 'h2', val: '-> 0xB2' }], heap: [{ addr: '0xA1', val: 'ip="10.0.0.5", risk=0', status: 'allocated' }, { addr: '0xB2', val: 'ip="10.0.0.9", risk=0', status: 'allocated' }] },
          2: { activeLine: 4, stack: [{ name: 'h1.risk', val: '10' }, { name: 'h2.risk', val: '0 (Isolated!)' }], heap: [{ addr: '0xA1', val: 'ip="10.0.0.5", risk=10', status: 'allocated' }, { addr: '0xB2', val: 'ip="10.0.0.9", risk=0', status: 'allocated' }] },
        },
        steps: [
          { title: 'CALL `Host(...)` -> ALLOCATE IN HEAP', subtitle: '`__init__(self, ip)` populates distinct instance memory', detail: 'Each call builds its own namespace dictionary isolated on the heap.', samjho: 'Class naksha (blueprint) hai aur `h1`, `h2` usse bane alag-alag ghar hain — `self` batata hai kis object ki baat ho rahi hai!', from: 'in', to: 'ex', linkLabel: '__init__(h1), __init__(h2)', proto: 'INIT', tone: 'blue', size: '2 Objs' },
          { title: 'MUTATING `h1.risk` LEAVES `h2` SAFE', subtitle: 'Instance attributes live separately per object', detail: 'Putting `self.alerts = []` inside `__init__` prevents shared-list cross-contamination.', samjho: '`h1.risk` badhane se `h2.risk` par zero asar — bas yaad rakho mutable list hamesha `__init__` mein `self.` se banana!', from: 'ex', to: 'mem', linkLabel: 'h1 Isolated From h2', proto: 'HEAP-OK', tone: 'green', size: '0xA1' },
        ],
      }),
    ],
  },

  'c-lang-part1-phase1': {
    chapterId: 'c-lang-part1-phase1',
    scenarios: [
      buildScenario({
        id: 'c-p1-compile',
        tabLabel: 'Topic 1: C Structure + 4-Stage GCC Compile (`.c` -> `.exe`)',
        isImportant: true,
        kind: 'memory',
        acronym: 'GCC 4-STEP',
        fullName: 'Preprocess -> Compile -> Assemble -> Link -> Stack Frame `main()`',
        layerBadge: 'C • PHASE 1',
        overview: 'Unlike Python, C compiles down to native CPU machine code via 4 stages (`Preprocess #include -> Compile -> Assemble -> Link libc`), starting execution inside `int main(void)`.',
        specs: [
          { label: 'STAGE 1-2', value: 'Preprocessor (#include) -> Assembly (.s)' },
          { label: 'STAGE 3-4', value: 'Assembler (.o) -> Linker (libc printf -> Binary)' },
          { label: 'SYNTAX LAW', value: 'Every statement ends with `;` & blocks use `{}`' },
        ],
        codeLines: [
          '#include <stdio.h>',
          'int main(void) {',
          '    int port = 22;',
          '    printf("SSH=%d\\n", port);',
          '    return 0;',
          '}',
        ],
        memorySnapshots: {
          0: { activeLine: 1, stack: [{ name: 'Stage', val: 'Preprocessor copies stdio.h' }] },
          1: { activeLine: 3, stack: [{ name: 'main() Stack', val: 'port = 22 (4 bytes int)' }] },
          2: { activeLine: 5, stack: [{ name: 'stdout', val: 'SSH=22' }, { name: 'exit', val: 'return 0 (OK)' }] },
        },
        steps: [
          { title: 'GCC PREPROCESS & LINK `libc`', subtitle: 'Expands `#include <stdio.h>` & links `printf` implementation', detail: 'Linker resolves symbols across object files into an executable binary.', samjho: 'C direct CPU machine code banta hai: pehle `#include` headers judte hain, phir compile + link hokar fast binary banti hai!', from: 'in', to: 'ex', linkLabel: 'gcc main.c -o app', proto: 'GCC', tone: 'blue', size: 'ELF/PE' },
          { title: 'OS LOADS `main()` & RETURNS 0', subtitle: '`int port = 22;` reserves 4 exact Stack bytes', detail: '`return 0;` signals clean success to the calling shell.', samjho: 'Program `main()` se shuru hota hai, har variable ko fixed bytes RAM milti hai, aur `return 0;` matlab bina error exit.', from: 'ex', to: 'mem', linkLabel: 'Stack 4B + Exit 0', proto: 'STACK', tone: 'green', size: '4 B' },
        ],
      }),
    ],
  },

  'c-lang-part1-phase2': {
    chapterId: 'c-lang-part1-phase2',
    scenarios: [
      buildScenario({
        id: 'c-p2-ops',
        tabLabel: 'Topic 1: Integer Division, `++x` vs `x++` & Logic Traps',
        isImportant: true,
        kind: 'memory',
        acronym: 'C OPS',
        fullName: 'C Integer Truncation (`5/2 == 2`), `= vs ==` Trap & Pre/Post Increment',
        layerBadge: 'C • PHASE 2',
        overview: 'In C, `int / int` silently drops decimals (`5 / 2 == 2`!). Worse, `if (x = 5)` compiles cleanly and sets `x = 5` instead of comparing!',
        specs: [
          { label: 'INT DIV TRAP', value: '5 / 2 == 2   |   (float)5 / 2 == 2.5' },
          { label: 'PRE vs POST', value: '++x adds FIRST then uses; x++ uses OLD value then adds' },
          { label: 'C LOGICAL', value: '&& (AND), || (OR), ! (NOT) — non-zero = True!' },
        ],
        codeLines: [
          'int a = 5, b = 2;',
          'float wrong = a / b;          // 2.0 (truncated BEFORE store!)',
          'float right = (float)a / b;   // 2.5',
          'int x = 10, y = x++;          // y = 10, x becomes 11!',
        ],
        memorySnapshots: {
          0: { activeLine: 2, stack: [{ name: 'a / b', val: '2 (int truncates .5!)' }, { name: 'wrong', val: '2.0f' }] },
          1: { activeLine: 3, stack: [{ name: '(float)a / b', val: '2.5f (cast first!)' }, { name: 'right', val: '2.5f' }] },
          2: { activeLine: 4, stack: [{ name: 'y (old x)', val: '10' }, { name: 'x (after)', val: '11' }] },
        },
        steps: [
          { title: 'INTEGER DIVISION SILENTLY TRUNCATES', subtitle: 'Cast `(float)a / b` BEFORE division happens!', detail: 'Dividing two ints computes integer quotient first, even if stored in a `float` variable.', samjho: '`int / int` point ke baad sab kaat deta hai (`5/2 = 2`)! Sahi answer `2.5` ke liye pehle `(float)` cast lagao!', from: 'in', to: 'ex', linkLabel: '(float)a / b -> 2.5', proto: 'CAST', tone: 'amber', size: '4 B' },
          { title: '`y = x++` (USE FIRST) VS `y = ++x` (ADD FIRST)', subtitle: 'Post-increment hands old value 10 to `y`, then increments `x`', detail: 'Also avoid `if (a = 1)` assignment bug — compile with `-Wall` to catch it!', samjho: '`x++` mein pehle purani value milti hai phir badhti hai; `++x` mein pehle badhti hai phir milti hai!', from: 'ex', to: 'mem', linkLabel: 'y=10, x=11', proto: 'INC', tone: 'green', size: '8 B' },
        ],
      }),
    ],
  },

  'excel-part1-ch1': {
    chapterId: 'excel-part1-ch1',
    scenarios: [
      buildScenario({
        id: 'xl-ch1-grid',
        tabLabel: 'Topic 1: Workbook -> Worksheet -> Row/Column Grid (A1)',
        isImportant: true,
        kind: 'memory',
        acronym: 'EXCEL GRID',
        fullName: 'Cell Addressing (Column Letter + Row Number = C4) & Ranges',
        layerBadge: 'EXCEL • CH 1',
        overview: 'Every Excel box (Cell) has a unique GPS address: Column Letter + Row Number (`B3`). Every formula MUST begin with `=`!',
        specs: [
          { label: 'ADDRESS', value: 'Column Letter (A,B,C) + Row Number (1,2,3) -> C4' },
          { label: 'RANGE', value: 'A1:D10 (`:` selects block from A1 through D10)' },
          { label: 'GOLDEN RULE', value: 'Never enter formula without starting `=` sign!' },
        ],
        codeLines: [
          'Cell A1: 120   |   Cell A2: 80',
          'Formula in A3:  =A1+A2   (Dynamic -> updates auto!)',
          'Range Sum:      =SUM(A1:A2)   -> 200',
        ],
        memorySnapshots: {
          0: { activeLine: 1, stack: [{ name: 'A1', val: '120 (Number)' }, { name: 'A2', val: '80 (Number)' }] },
          1: { activeLine: 2, stack: [{ name: 'A3 Stored', val: '=A1+A2' }, { name: 'A3 Display', val: '200' }] },
          2: { activeLine: 3, stack: [{ name: 'Range A1:A2', val: 'Selected 2 cells' }, { name: 'SUM', val: '200 (Auto-Recalc!)' }] },
        },
        steps: [
          { title: 'COLUMN + ROW ADDRESSING (`A1`, `C4`)', subtitle: 'Name Box shows active cell address; Formula Bar shows real `=`', detail: 'Pointing to cell references instead of hardcoded numbers makes sheets auto-update when inputs change.', samjho: 'Formula mein `=120+80` likhne ke bajay `=A1+A2` likho — kal A1 badlega to Answer apne aap update hoga!', from: 'in', to: 'ex', linkLabel: '=A1+A2 (Reference!)', proto: 'REF', tone: 'blue', size: 'Cell' },
          { title: 'FORMULA ENGINE AUTO-RECALCULATES', subtitle: 'Colon `A1:A10` spans continuous blocks cleanly', detail: 'Ctrl + Arrow keys jump across data edges fast without mouse scrolling.', samjho: '`:` (Colon) matlab "yahan se wahan tak" (`A1:A10`). Aur bina `=` lagaye Excel use plain text samjhta hai!', from: 'ex', to: 'mem', linkLabel: '=SUM(A1:A10) OK', proto: 'RECALC', tone: 'green', size: '200' },
        ],
      }),
    ],
  },

  'excel-part1-ch2': {
    chapterId: 'excel-part1-ch2',
    scenarios: [
      buildScenario({
        id: 'xl-ch2-format',
        tabLabel: 'Topic 1: Data Types (Number Right vs Text Left) & Date Serials',
        isImportant: true,
        kind: 'memory',
        acronym: 'DATA TYPES',
        fullName: 'Excel Hidden Alignment Clue, `###` Width Trap & `Ctrl+1` Formatting',
        layerBadge: 'EXCEL • CH 2',
        overview: 'Numbers align RIGHT automatically; Text aligns LEFT! If a number is stuck on the LEFT (with quotes/space), `SUM()` ignores it silently!',
        specs: [
          { label: 'TEXT vs NUM', value: 'Left = Text (SUM skips!)  |  Right = True Number' },
          { label: '### ERROR', value: 'NOT an error — Column is just too narrow! Double-click border' },
          { label: 'NEW LINE IN CELL', value: 'Alt + Enter (Enter jumps to next cell!)' },
        ],
        codeLines: [
          'Cell A1: "500"   (Aligned LEFT -> Text! SUM = 0!)',
          'Cell B1:  500    (Aligned RIGHT -> True Number)',
          'Cell C1:  #####  -> Double-click column border (AutoFit)',
        ],
        memorySnapshots: {
          0: { activeLine: 1, stack: [{ name: 'A1 Align', val: 'LEFT (Text Trap!)' }, { name: 'SUM(A1)', val: '0' }] },
          1: { activeLine: 2, stack: [{ name: 'B1 Align', val: 'RIGHT (Valid Number)' }, { name: 'Display', val: '₹500.00 via Ctrl+1' }] },
          2: { activeLine: 3, stack: [{ name: '### Fix', val: 'Double-click Col divider' }, { name: 'Alt+Enter', val: 'Line break inside cell' }] },
        },
        steps: [
          { title: 'SPOT LEFT-ALIGNED NUMBER TRAP', subtitle: 'Text numbers fail `SUM` and `VLOOKUP` matches', detail: 'In Excel, genuine numbers & dates always default to right-alignment.', samjho: 'Sabse tez check: agar number cell ke LEFT chipka hai to wo Text bana baitha hai — `SUM` use zero maanega!', from: 'in', to: 'ex', linkLabel: 'Convert Text -> Number', attack: true, proto: 'TYPE-TRAP', tone: 'rose', size: 'Cell' },
          { title: '`Ctrl+1` DISPLAY FORMAT VS UNDERLYING VALUE', subtitle: 'Formatting changes looks (₹ / % / Date), not the raw value', detail: 'Dates are stored as integer serial numbers (e.g. `1 = Jan 1, 1900`), allowing date math!', samjho: '`###` dekh kar ghabrao mat — sirf column chhota pad gaya hai, header border par double-click karo aur `Ctrl+1` se formatting set karo.', from: 'ex', to: 'mem', linkLabel: 'Ctrl+1 + AutoFit OK', proto: 'FORMAT', tone: 'green', size: 'Clean' },
        ],
      }),
    ],
  },

  'eng-vol1-ch1': {
    chapterId: 'eng-vol1-ch1',
    scenarios: [
      buildScenario({
        id: 'eng1-phonics',
        tabLabel: 'Topic 1: Short vs Long Vowels (`/ɪ/` vs `/iː/`) + Silent Letters',
        isImportant: true,
        kind: 'english',
        acronym: 'PHONICS',
        fullName: 'Clear English Pronunciation: Ship vs Sheep, /v/ vs /w/ & Silent K/B/W',
        layerBadge: 'ENGLISH • CH 1',
        overview: 'Fixes common Indian-English traps: distinguishing `ship` (short) vs `sheep` (long), upper-teeth `/v/` (`very`) vs round-lips `/w/` (`water`), and silent letters (`know`, `debt`).',
        specs: [
          { label: 'SHORT vs LONG', value: 'ship (chhota i) vs sheep (lamba ee) | live vs leave' },
          { label: '/v/ vs /w/', value: 'very (lower lip + upper teeth) vs water (gol lips "O")' },
          { label: 'SILENT KEYS', value: 'KN (know), MB (comb), WR (write), H (honest/hour)' },
        ],
        englishCards: {
          0: {
            hindiThought: 'Main yahan rehta hoon vs Main 5 baje niklunga',
            slots: [{ role: 'Short /ɪ/', text: 'live (रेहना)' }, { role: 'VS', text: '<->' }, { role: 'Long /iː/', text: 'leave (छोड़ना)' }],
            mistake: 'Pronouncing both "live" and "leave" identically.',
            natural: 'I live (/lɪv/) in Delhi; I leave (/liːv/) at 5 PM.',
          },
          1: {
            hindiThought: 'Mujhe pata hai / Emandaar / Likhna',
            slots: [{ role: 'kn- (silent k)', text: 'know (नो)' }, { role: '-mb (silent b)', text: 'climb (क्लाइम)' }, { role: 'h- (silent h)', text: 'honest (ऑनेस्ट)' }],
            mistake: 'Saying "k-now", "clim-b", or "h-onest".',
            natural: 'Say "no", "klime", and "on-est" smoothly!',
          },
        },
        steps: [
          { title: 'VOWEL LENGTH CHANGES MEANING', subtitle: 'ship / sheep, fit / feet, full / fool', detail: 'Holding vowel sound longer changes both word meaning and clarity.', samjho: 'Chhote vs lambe vowel ka fark (`ship` vs `sheep`, `live` vs `leave`) bolne se English bilkul clear sunai deti hai!', from: 'hi', to: 'gr', linkLabel: 'Contrast /ɪ/ vs /iː/', proto: 'VOWELS', tone: 'blue', size: 'Sounds' },
          { title: 'SILENT LETTER PATTERNS (`kn`, `mb`, `wr`, `gh`)', subtitle: 'Knife, Debt, Psychology, Honest — never sound hidden letters', detail: 'Memorizing 6 silent-letter pairs fixes 90% of pronunciation hesitation.', samjho: 'English spelling purani hai par awaaz simple rule follow karti hai: `kn` mein `k` chup, `mb` mein `b` chup, `honest` mein `h` chup!', from: 'gr', to: 'en', linkLabel: 'Speak Smoothly!', proto: 'SILENT', tone: 'green', size: 'Fluent' },
        ],
      }),
    ],
  },

  'eng-vol1-ch2': {
    chapterId: 'eng-vol1-ch2',
    scenarios: [
      buildScenario({
        id: 'eng2-word-order',
        tabLabel: 'Topic 1: Hindi (S-O-V) -> English (S-V-O) Flip Bridge',
        isImportant: true,
        kind: 'english',
        acronym: 'S -> V -> O',
        fullName: 'Why Hindi Speakers Freeze: Flipping End Verb to Slot #2',
        layerBadge: 'ENGLISH • CH 2',
        overview: 'Hindi puts the Verb at the very END ("Main roz English padhta hoon" = S-O-V). English ALWAYS puts Subject + Verb FIRST ("I study English daily" = S-V-O)!',
        specs: [
          { label: 'HINDI ORDER', value: 'Subject + Object + Verb (Action sabse end mein)' },
          { label: 'ENGLISH ORDER', value: 'Subject + Verb + Object + Place + Time (MPT)' },
          { label: 'GOLDEN RULE', value: 'Action (Verb) hamesha Subject ke turant baad bolo!' },
        ],
        englishCards: {
          0: {
            hindiThought: 'Main (S) roz (T) office mein (P) kaam (O) karta hoon (V).',
            slots: [{ role: 'Subject', text: 'Main (I)' }, { role: 'Object', text: 'kaam' }, { role: 'Verb END', text: 'karta hoon' }],
            mistake: 'I office daily work do. (Hindi order copy!)',
            natural: 'Move Verb to Slot #2 right after Subject!',
          },
          1: {
            hindiThought: 'Main roz office mein kaam karta hoon.',
            slots: [{ role: '1. Subject', text: 'I' }, { role: '2. Verb', text: 'work' }, { role: '3. Place', text: 'in the office' }, { role: '4. Time', text: 'every day.' }],
            mistake: 'I every day in office work.',
            natural: 'I work in the office every day.',
          },
        },
        steps: [
          { title: 'SPOT HINDI S-O-V HABIT', subtitle: 'Hindi pushes Action Verb (`karta hoon`) to the end', detail: 'Translating word-by-word in Hindi order creates broken English sentences.', samjho: 'Hindi mein Verb sabse aakhir mein aati hai ("Main chai peeta hoon") — yahin dimaag atak jata hai!', from: 'hi', to: 'gr', linkLabel: 'Hindi Ends With Verb', proto: 'HINDI-SOV', tone: 'amber', size: 'Flip!' },
          { title: 'ENGLISH LOCKS `S + V + O + PLACE + TIME`', subtitle: 'Say Subject + Action FIRST, add Place then Time at end', detail: 'Formula: WHO -> DOES WHAT -> WHERE -> WHEN (`I drink tea at home in the morning`).', samjho: 'Bas ek rule pakdo: PEHLE Kaun + Kya Karta Hai (`I drink tea`), PHIR Kahan (`at home`), PHIR Kab (`every day`)!', from: 'gr', to: 'en', linkLabel: 'I + work + place + time', proto: 'ENG-SVO', tone: 'green', size: 'Natural' },
        ],
      }),
    ],
  },

  'python-part2-a2': {
    chapterId: 'python-part2-a2',
    scenarios: [
      buildScenario({
        id: 'py-fim-hashlib',
        tabLabel: 'Topic 1: File Integrity Monitor (hashlib SHA-256)',
        isImportant: true,
        kind: 'memory',
        acronym: 'PYTHON FIM',
        fullName: 'Chunked SHA-256 Hashing with pathlib & hashlib',
        layerBadge: 'PYTHON • CYBER',
        overview: 'Reads files in 64KB chunks via `iter()` so large logs/binaries never exhaust RAM, then compares SHA-256 digests against a baseline.',
        specs: [
          { label: 'MODULE', value: 'pathlib.Path + hashlib.sha256()' },
          { label: 'CHUNK SIZE', value: '65536 bytes (64 KB streaming)' },
          { label: 'ALERT', value: 'Digest mismatch = Tampering detected' },
        ],
        nodes: MEM_CODE_NODES,
        codeLines: [
          'h = hashlib.sha256()',
          'for chunk in iter(lambda: f.read(65536), b""):',
          '    h.update(chunk)',
          'if h.hexdigest() != baseline[path]: alert(path)',
        ],
        memorySnapshots: {
          0: { activeLine: 1, stack: [{ name: 'h', val: 'sha256_init' }, { name: 'chunk', val: 'pending' }] },
          1: { activeLine: 2, stack: [{ name: 'chunk', val: '65536 bytes' }, { name: 'ram_used', val: '64 KB (safe)' }] },
          2: { activeLine: 4, stack: [{ name: 'hexdigest', val: '9f8e...3a1b' }, { name: 'status', val: 'TAMPER ALERT!' }] },
        },
        steps: [
          { title: 'STREAM 64KB CHUNKS', subtitle: 'Reads file safely without loading GBs into RAM', detail: 'File bytes stream through `h.update(chunk)` incrementally.', samjho: 'Poori 2GB file ek saath RAM mein load karne ke bajay 64KB ke chhote tukdon mein hash banta hai.', from: 'in', to: 'ex', linkLabel: 'Read 64KB Chunk', proto: 'CHUNK', tone: 'blue', size: '64 KB' },
          { title: 'BASELINE DIGEST COMPARE', subtitle: 'Compare live SHA-256 vs known-good baseline', detail: 'Even 1 flipped bit changes the entire SHA-256 digest (Avalanche Effect).', samjho: 'File mein ek dot bhi badla to poora SHA-256 hash badal jata hai — turant File Integrity Alert!', from: 'ex', to: 'mem', linkLabel: 'SHA-256 Mismatch -> Alert', proto: 'FIM-OK', tone: 'green', size: '32 B' },
        ],
      }),
    ],
  },

  'excel-part1-ch4': {
    chapterId: 'excel-part1-ch4',
    scenarios: [
      buildScenario({
        id: 'xl-lock-vlookup',
        tabLabel: 'Topic 1: $A$1 Absolute Locking & VLOOKUP',
        isImportant: true,
        kind: 'memory',
        acronym: 'EXCEL',
        fullName: 'Cell Locking ($A$1), IF Logic & VLOOKUP Exact Match (FALSE)',
        layerBadge: 'EXCEL • FORMULAS',
        overview: 'Dragging formulas down shifts relative cells (A2->A3); `$A$1` locks the lookup table range so VLOOKUP never breaks.',
        specs: [
          { label: 'F4 SHORTCUT', value: 'Toggles $A$1 (Absolute) vs A1 (Relative)' },
          { label: 'VLOOKUP', value: '=VLOOKUP(key, $D$2:$E$50, 2, FALSE)' },
          { label: 'EXACT MATCH', value: 'Always use FALSE / 0 for IDs & IPs!' },
        ],
        nodes: MEM_CODE_NODES,
        codeLines: [
          '=VLOOKUP(A2, $D$2:$E$10, 2, FALSE)',
          '// Drag to Row 3:',
          '=VLOOKUP(A3, $D$2:$E$10, 2, FALSE)',
        ],
        memorySnapshots: {
          0: { activeLine: 1, stack: [{ name: 'A2 (Key)', val: '10.0.0.5' }, { name: 'Table', val: '$D$2:$E$10 (Locked)' }] },
          1: { activeLine: 1, stack: [{ name: 'Lookup', val: '10.0.0.5' }, { name: 'Match Col 2', val: 'Finance-PC' }] },
          2: { activeLine: 3, stack: [{ name: 'A3 (Shifted)', val: '10.0.0.8' }, { name: 'Table', val: '$D$2:$E$10 (Fixed!)' }] },
        },
        steps: [
          { title: 'LOCK TABLE WITH $ (F4)', subtitle: 'Prevents lookup table from sliding down on drag', detail: 'Without `$D$2:$E$10`, dragging down shifts the table to D3:E11 and returns `#N/A` errors.', samjho: '`$` lagana (F4 key) table par taala lagane jaisa hai — formula niche drag karne par bhi table apni jagah fix rehti hai!', from: 'in', to: 'ex', linkLabel: 'Lock $D$2:$E$10', proto: 'F4-LOCK', tone: 'blue', size: 'Cell' },
          { title: 'EXACT MATCH (FALSE / 0)', subtitle: 'Returns Finance-PC or #N/A safely', detail: 'Using `FALSE` guarantees exact match instead of wrong approximate match.', samjho: 'Last mein `FALSE` (ya `0`) dalne se galat approximate value kabhi nahi aati.', from: 'ex', to: 'mem', linkLabel: 'Exact Match -> Output', proto: 'VLOOKUP', tone: 'green', size: 'Value' },
        ],
      }),
    ],
  },

  'eng-vol3-ch14': {
    chapterId: 'eng-vol3-ch14',
    scenarios: [
      buildScenario({
        id: 'eng14-present',
        tabLabel: 'Topic 1: Simple vs Continuous vs Perfect (Time Line)',
        isImportant: true,
        kind: 'english',
        acronym: 'PRESENT 4x',
        fullName: 'Present Tense All 4 Forms (Habit, Now, Done, Since/For)',
        layerBadge: 'ENGLISH • TENSES',
        overview: 'Separates daily habits (Simple Present V1/V5), right-now actions (is/am/are + V-ing), completed results (has/have + V3), and duration (has/have been + V-ing + since/for).',
        specs: [
          { label: 'SIMPLE', value: 'Habit: He works / Does he work? (Do/Does + V1)' },
          { label: 'CONTINUOUS', value: 'Right now: is/am/are + V-ing' },
          { label: 'PERFECT', value: 'Just done: has/have + V3' },
          { label: 'PERF CONT', value: 'Time given: has/have been + V-ing + since/for' },
        ],
        nodes: ENG_STORY_NODES,
        englishCards: {
          0: {
            hindiThought: 'Woh roz subah practice karta hai. (Habit)',
            slots: [{ role: 'Subject', text: 'He' }, { role: 'V5 (s/es)', text: 'practices' }, { role: 'Time', text: 'every morning.' }],
            mistake: 'He is practicing every morning.',
            natural: 'He practices every morning.',
          },
          1: {
            hindiThought: 'Woh roz subah practice karta hai. (Habit)',
            slots: [{ role: 'Subject', text: 'He' }, { role: 'V5 (s/es)', text: 'practices' }, { role: 'Time', text: 'every morning.' }],
            mistake: 'He does not practices.',
            natural: 'He practices every morning. / Does he practice?',
          },
          2: {
            hindiThought: 'Main 2 ghante se padh raha hoon. (Time + Raha hoon)',
            slots: [{ role: 'Subject', text: 'I' }, { role: 'Helping Verb', text: 'have been' }, { role: 'V-ing', text: 'studying' }, { role: 'Duration', text: 'for 2 hours.' }],
            mistake: 'I am studying for 2 hours.',
            natural: 'I have been studying for 2 hours.',
          },
        },
        steps: [
          { title: 'HABIT -> SIMPLE PRESENT (V1/V5)', subtitle: 'He/She/It + V5(s/es); Does + V1 in questions', detail: 'Daily routines use Simple Present, NEVER Continuous. After Does/Do, always drop the `-s` (V1).', samjho: 'Roz ki aadat ke liye Simple Present (`practices`), aur `Does` lagte hi `s` hatakar `V1` (`Does he practice?`)!', from: 'hi', to: 'en', linkLabel: 'Habit -> V1/V5', proto: 'SIMPLE', tone: 'blue', size: '5 words' },
          { title: 'TIME + RAHA HOON -> HAVE BEEN + V-ING', subtitle: 'Use since (point) / for (duration), never is/am/are', detail: 'Whenever duration ("2 ghante se", "subah se") appears with ongoing action, use `have/has been + V-ing`.', samjho: 'Agar "raha hoon" ke saath TIME bhi ho ("2 ghante se"), to `am` nahi `have been + V-ing` + `for/since` lagta hai!', from: 'gr', to: 'en', linkLabel: 'have been + V-ing + for 2h', proto: 'PERF-C', tone: 'green', size: '7 words' },
        ],
      }),
    ],
  },

  'eng-vol3-ch15': {
    chapterId: 'eng-vol3-ch15',
    scenarios: [
      buildScenario({
        id: 'eng15-past-did',
        tabLabel: 'Topic 1: V2 Positive vs DID + V1 Trap (`did went` Error!)',
        isImportant: true,
        kind: 'english',
        acronym: 'PAST + DID',
        fullName: 'Simple Past Golden Rule (V2 Positive, Always DID + V1 Negative/Question)',
        layerBadge: 'ENGLISH • CH 15',
        overview: 'In Simple Past, ONLY positive statements take V2 (`I went`, `He came`). The moment `did` / `didn\'t` enters, the main verb drops back to V1 (`Did you go?`, `He didn\'t come`)!',
        specs: [
          { label: 'POSITIVE', value: 'Subject + V2 (`I went`, `She sent the email`)' },
          { label: 'NEGATIVE', value: 'Subject + didn\'t + V1 (`I didn\'t go` — NEVER went!)' },
          { label: 'QUESTION', value: 'Did + Subject + V1? (`Did you see?` — NEVER saw!)' },
        ],
        englishCards: {
          0: {
            hindiThought: 'Kya tum kal wahan gaye the? / Main nahi gaya.',
            slots: [{ role: 'Helper (V2 Done!)', text: 'Did' }, { role: 'Subject', text: 'you' }, { role: 'V1 Base Form!', text: 'go there' }, { role: 'Time', text: 'yesterday?' }],
            mistake: 'Did you went there yesterday? / I didn\'t went.',
            natural: 'Did you go there yesterday? No, I didn\'t go.',
          },
          1: {
            hindiThought: 'Doctor ke aane se pehle mareez theek ho chuka tha. (2 Actions)',
            slots: [{ role: '1st Action (had+V3)', text: 'The train had left' }, { role: 'Bridge', text: 'before' }, { role: '2nd Action (V2)', text: 'I reached the station.' }],
            mistake: 'Train left before I reached (unclear sequence!).',
            natural: 'The train had already left before I reached the station.',
          },
        },
        steps: [
          { title: 'NEVER USE `DID + V2` TOGETHER!', subtitle: '`did` already carries the past tense -> keep verb in V1', detail: 'Most common interview mistake: saying "I didn\'t knew" or "Did you saw?". Always "didn\'t know" / "Did you see?".', samjho: '`Did` ne pehle hi Past ka bojh utha liya — isliye uske saath hamesha Base Verb (`V1`: `go`, `know`, `come`) aati hai!', from: 'hi', to: 'gr', linkLabel: 'did + V1 (Drop V2!)', attack: true, proto: 'DID-V1', tone: 'rose', size: 'Trap Fix' },
          { title: 'TWO PAST ACTIONS -> EARLIER = `had + V3`', subtitle: 'Action #1 gets Past Perfect (`had + V3`); Action #2 gets V2', detail: 'Use `had + V3` only when showing one past event finished BEFORE another past event.', samjho: 'Jab Past mein 2 kaam aage-peeche hue hon, jo PEHLE hua use `had + V3` do aur jo BAAD mein hua use `V2`!', from: 'gr', to: 'en', linkLabel: '1st: had+V3 -> 2nd: V2', proto: 'SEQUENCE', tone: 'green', size: 'Natural' },
        ],
      }),
    ],
  },
};
