import type { ChapterItem } from '../types/studio';
import { NETWORKING_CHAPTERS } from './networkingData';
import { LINUX_BASH_CHAPTERS } from './linuxBashData';
import { PYTHON_CHAPTERS } from './pythonData';
import { C_CHAPTERS } from './cLangData';
import { EXCEL_CHAPTERS } from './excelData';

export const ALL_CHAPTERS: ChapterItem[] = [
  ...NETWORKING_CHAPTERS,
  ...LINUX_BASH_CHAPTERS,
  ...PYTHON_CHAPTERS,
  ...C_CHAPTERS,
  ...EXCEL_CHAPTERS,
];
