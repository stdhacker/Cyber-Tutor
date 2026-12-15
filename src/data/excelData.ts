import type { ChapterItem } from '../types/studio';

export const EXCEL_SHORTCUTS = [
  { keys: 'Ctrl + S / Ctrl + Z / Ctrl + Y', action: 'Save / Undo / Redo' },
  { keys: 'Ctrl + Arrow Key', action: 'Jump to edge of current data block' },
  { keys: 'Ctrl + Shift + Arrow Key', action: 'Select all cells to edge of data' },
  { keys: 'Ctrl + Space / Shift + Space', action: 'Select entire Column / entire Row' },
  { keys: 'Ctrl + T', action: 'Convert range into a Dynamic Excel Table' },
  { keys: 'Ctrl + Shift + L', action: 'Toggle AutoFilter dropdowns on/off' },
  { keys: 'F2', action: 'Edit active cell inline' },
  { keys: 'F4 (while editing ref)', action: 'Cycle Absolute/Mixed locks ($A$1 -> A$1 -> $A1 -> A1)' },
  { keys: 'Alt + =', action: 'AutoSum adjacent column or row' },
  { keys: 'Ctrl + E', action: 'Flash Fill (pattern-based splitting/cleaning)' },
  { keys: 'Ctrl + ; / Ctrl + Shift + :', action: 'Insert Today Date / Current Time' },
  { keys: 'Alt + F1', action: 'Insert instant embedded chart from selected table' },
];

export const EXCEL_CHAPTERS: ChapterItem[] = [
  {
    id: 'excel-formulas-clean',
    trackId: 'excel',
    volumeOrPart: 'Excel Ch 1–6: Workspace, Cleaning & Formulas',
    code: 'Ch 1–6',
    title: 'Data Cleaning, $A$1 Locking, IF/COUNTIF/SUMIF & VLOOKUP/XLOOKUP',
    subtitle: 'Turn messy security/inventory exports into clean structured tables with zero copy-down formula bugs.',
    bookPages: 'Excel Book • pp. 1–16',
    recommendedWorkbench: 'excel-lab',
    workbenchPresetLabel: 'Open Excel Formula & Clean Lab',
    keyTools: ['$A$1 Absolute Ref', 'TRIM / PROPER', 'COUNTIF / SUMIF', 'VLOOKUP / XLOOKUP', 'Remove Duplicates'],
    steps: [
      {
        num: '01',
        title: 'Why `$A$1` Locking Matters When Dragging Formulas',
        practicalTakeaway:
          'Relative `B2*E1` shifts when dragged down (`B3*E2` -> BUG!). Lock the tax/threshold cell with F4 (`B2*$E$1`) so the multiplier stays fixed.',
        samjho:
          'Agar har row ko ek hi fixed tax ya threshold cell se multiply karna hai, toh `$` lagao (taala laga do) warna neeche drag karte hi formula khisak jayega!',
        commandOrSnippet: '=B2*$F$2\n=IF(C2>=5,"ALERT","OK")\n=COUNTIF(D2:D8,"CRITICAL")',
        tryIt: {
          id: 'try-ex-grid',
          label: 'Clean & Compute Live Sheet',
          prompt: 'Edit cells, toggle `$` lock mode, click Clean Spaces (TRIM) & Remove Duplicates in Excel Interactive Lab!',
          actionHint: 'Test Formula Bar + Clean Data buttons.',
        },
      },
      {
        num: '02',
        title: 'Clean Raw CSV Exports Before Any Analysis',
        practicalTakeaway:
          'Remove hidden leading/trailing spaces (`=TRIM(A2)`), normalize casing (`=UPPER`/`=PROPER`), split delimiter columns (`Text to Columns` or `Ctrl+E` Flash Fill), and strip duplicate rows.',
      },
    ],
    quiz: [
      {
        id: 'eq-1',
        question: 'If cell C2 has `=B2*E1` and you drag it down to C3, what must `E1` be written as so C3 still multiplies by E1?',
        options: ['#E1', '$E$1', '@E1', 'LOCK(E1)'],
        correctIndex: 1,
        explanation: 'Pressing F4 changes `E1` to `$E$1` (absolute reference), locking both column E and row 1 during autofill.',
        bookRef: 'Excel Ch 4',
      },
    ],
  },
  {
    id: 'excel-heatmap-pivot',
    trackId: 'excel',
    volumeOrPart: 'Excel Ch 7–13: Charts, Heat Maps, PivotTables & Shortcuts',
    code: 'Ch 7–13',
    title: 'Heat Maps (Color Scales), PivotTables, Dashboards & Power Shortcuts',
    subtitle: 'Spot outliers visually with Conditional Formatting Heat Maps, summarize thousands of rows in 10 seconds.',
    bookPages: 'Excel Book • pp. 17–33',
    recommendedWorkbench: 'excel-lab',
    workbenchPresetLabel: 'Open Heat Map, Pivot & Shortcut Drill',
    keyTools: ['Color Scales (Heat Map)', 'PivotTable', 'Slicers', 'Histogram / Scatter', 'Ctrl+T / Ctrl+E'],
    steps: [
      {
        num: '01',
        title: 'Conditional Formatting Heat Maps for Fast Triage',
        practicalTakeaway:
          'Apply a 3-Color Scale to latency, failed login counts, or risk scores so high-severity cells pop out red while safe baselines stay green/slate.',
        tryIt: {
          id: 'try-ex-heat',
          label: 'Toggle Live Heat Map & Pivot Summary',
          prompt: 'Switch Heat Map ON and check Pivot Group-By Severity/Host inside Excel Lab.',
          actionHint: 'Enable Heat Map toggle and inspect Pivot Breakdown.',
        },
      },
      {
        num: '02',
        title: 'PivotTables + Slicers = Zero-Formula Dashboards',
        practicalTakeaway:
          'Convert raw data to a Table (`Ctrl+T`), Insert PivotTable, drag Category to Rows and Count/Sum to Values, then connect visual Slicers.',
      },
    ],
    quiz: [
      {
        id: 'eq-2',
        question: 'Which keyboard shortcut converts a plain range into a structured dynamic Excel Table?',
        options: ['Ctrl + Alt + V', 'Ctrl + T', 'Ctrl + Shift + N', 'Alt + F4'],
        correctIndex: 1,
        explanation: '`Ctrl + T` converts a tabular range into an Excel Table with auto-expanding formulas and styling.',
        bookRef: 'Excel Ch 3 / Ch 13',
      },
    ],
  },
];
