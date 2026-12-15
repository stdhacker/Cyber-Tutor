import type { ChapterItem } from '../types/studio';

export const C_CHAPTERS: ChapterItem[] = [
  {
    id: 'c-phase-1-6',
    trackId: 'c-lang',
    volumeOrPart: 'Parts 1 & 2: Core C (Phases 1–6)',
    code: 'Phases 1–6',
    title: 'Compilation Pipeline, Operators, Control Flow, Arrays & Strings',
    subtitle: 'Preprocess -> Compile -> Assemble -> Link, null-terminated char arrays & bounds safety.',
    bookPages: 'C Guide • Parts 1–2',
    recommendedWorkbench: 'c-memory',
    workbenchPresetLabel: 'Open C Memory Visualizer',
    keyTools: ['gcc -Wall -Wextra -g', 'sizeof', 'char[] + \\0', 'Linear/Binary Search', 'strncpy'],
    steps: [
      {
        num: '01',
        title: '4 Stages of C Compilation',
        practicalTakeaway:
          'gcc runs Preprocessor (`#include`, `#define` -> `.i`) -> Compiler (`.s` assembly) -> Assembler (`.o` machine code) -> Linker (final executable linking libc).',
        samjho:
          '`#include` file copy-paste karta hai (Preprocessor), fir C code Assembly banta hai (Compiler), fir 0/1 machine bytes (Assembler), aur aakhir me `printf` jaisi library judti hai (Linker)!',
        commandOrSnippet: 'gcc -Wall -Wextra -g program.c -o program\ngcc -E program.c -o program.i   # Stop after preprocessor',
      },
      {
        num: '02',
        title: 'Strings End With `\\0` (Buffer Overflow Root Cause)',
        practicalTakeaway:
          'A string `"NITESH"` needs 7 bytes (`6 chars + \\0`). Writing past the end with unsafe `gets()` or unchecked `strcpy()` overwrites adjacent stack variables or return addresses!',
        commandOrSnippet: 'char buf[16];\nfgets(buf, sizeof(buf), stdin);  // Safe bounded input (never gets!)',
      },
    ],
    quiz: [
      {
        id: 'cq-1',
        question: 'How many bytes of storage does `char name[] = "HACK";` allocate in C?',
        options: ['4 bytes', '5 bytes (includes null terminator \\0)', '8 bytes', 'Depends on OS'],
        correctIndex: 1,
        explanation: 'String literals in C automatically append the null terminator `\\0`, so 4 characters + 1 null byte = 5 bytes.',
        bookRef: 'C Part 2 Phase 6',
      },
    ],
  },
  {
    id: 'c-phase-7-10',
    trackId: 'c-lang',
    volumeOrPart: 'Parts 2 & 3: Pointers, Heap & Structs (Phases 7–10)',
    code: 'Phases 7–10',
    title: 'Pointers (*p, **q), Stack vs Heap (malloc/free), Structs & Files',
    subtitle: 'Address arithmetic, dangling pointers, double-free prevention & binary/text file I/O.',
    bookPages: 'C Guide • Parts 2–3',
    recommendedWorkbench: 'c-memory',
    workbenchPresetLabel: 'Visualize Pointers & Heap',
    keyTools: ['&x / *p / **q', 'malloc / calloc / free', 'struct / union', 'fopen / fread', 'valgrind'],
    steps: [
      {
        num: '01',
        title: 'Pointer Arithmetic Jumps by `sizeof(type)`',
        practicalTakeaway:
          'If `int *p` points to address `0x1000` (4-byte int), `p + 1` becomes `0x1004` — NOT `0x1001`! Double pointer `int **q = &p` stores the address of pointer `p`.',
        samjho:
          '`*p` matlab "us address ke ghar ke andar jhaanko", aur `&x` matlab "x ka ghar kis address par hai". `p + 1` agle element par koodta hai!',
        commandOrSnippet: 'int x = 42;\nint *p = &x;\nint **q = &p;\n**q = 99;  // x becomes 99!',
        tryIt: {
          id: 'try-c-ptr',
          label: 'Modify *p and **q Live',
          prompt: 'Step through pointer dereferencing (`*p = 99`, `p + 1`) and `malloc`/`free` inside the C Memory Visualizer.',
          actionHint: 'Click Dereference & Malloc buttons in C Memory Lab.',
        },
      },
      {
        num: '02',
        title: 'Heap Discipline: Always Check NULL, Never Use-After-Free',
        practicalTakeaway:
          'Every `malloc`/`calloc` must have a matching `free(ptr)` followed immediately by `ptr = NULL;` to eliminate dangling pointer / Use-After-Free (UAF) bugs.',
        commandOrSnippet: 'int *arr = calloc(5, sizeof(int));\nif (!arr) return 1;\n/* use arr */\nfree(arr);\narr = NULL;',
      },
    ],
    quiz: [
      {
        id: 'cq-2',
        question: 'If `int *p` holds address `0x1000` and `sizeof(int) == 4`, what address is `p + 3`?',
        options: ['0x1003', '0x1006', '0x100C (0x1000 + 12 bytes)', '0x1012'],
        correctIndex: 2,
        explanation: 'Pointer addition scales by sizeof(*p): 3 * 4 = 12 bytes = 0xC, giving 0x100C.',
        bookRef: 'C Part 2 Phase 7',
      },
    ],
  },
  {
    id: 'c-phase-11-14',
    trackId: 'c-lang',
    volumeOrPart: 'Parts 3 & 4: Preprocessor, DS&A & Debugging (Phases 11–14)',
    code: 'Phases 11–14',
    title: 'Linked Lists, Stack/Queue, BST, Merge/Quick Sort & GDB/Valgrind',
    subtitle: 'Dynamic node chains, LIFO/FIFO structures, tree traversals, O(n log n) sorts & leak hunting.',
    bookPages: 'C Guide • Parts 3–4',
    recommendedWorkbench: 'c-memory',
    workbenchPresetLabel: 'Explore DS&A & Sort Visualizer',
    keyTools: ['Linked List', 'Stack / Queue', 'BST Traversals', 'Quick / Merge Sort', 'gdb / valgrind'],
    steps: [
      {
        num: '01',
        title: 'Linked Lists, Stacks (LIFO) & Queues (FIFO)',
        practicalTakeaway:
          'Unlike arrays, Linked Lists allocate nodes anywhere on the Heap and link via `struct Node *next`. Stacks (`push/pop`) power function calls & backtracking; Queues (`enqueue/dequeue`) power BFS.',
        tryIt: {
          id: 'try-c-dsa',
          label: 'Insert Nodes & Traverse BST',
          prompt: 'Switch to the DS&A Visualizer tab in C Lab to push/pop Stack, build a Linked List, or trace BST Inorder/Preorder/Postorder!',
          actionHint: 'Click DS&A Visualizer & Sorting Tabs.',
        },
      },
      {
        num: '02',
        title: 'Debugging Crashes with GDB & Valgrind',
        practicalTakeaway:
          'Compile with `-g`, run `valgrind --leak-check=full ./app` to catch unfreed heap blocks and invalid reads/writes before they become security vulnerabilities.',
        commandOrSnippet: 'gcc -g app.c -o app\nvalgrind --leak-check=full --track-origins=yes ./app',
      },
    ],
    quiz: [
      {
        id: 'cq-3',
        question: 'Which Binary Search Tree (BST) traversal visits all stored integers in sorted ascending order?',
        options: ['Preorder (Root, Left, Right)', 'Inorder (Left, Root, Right)', 'Postorder (Left, Right, Root)', 'Level-order BFS'],
        correctIndex: 1,
        explanation: 'In a BST, Left < Root < Right, so Inorder (Left -> Root -> Right) always yields sorted ascending values.',
        bookRef: 'C Part 4 Phase 12',
      },
    ],
  },
];
