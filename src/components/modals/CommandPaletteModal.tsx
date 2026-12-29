import {
  BookOpen,
  Bot,
  CornerDownLeft,
  FlaskConical,
  Lock,
  Palette,
  Search,
  Trophy,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { WORKBENCHES } from '../../data/catalog';
import type { AccessPolicy, BookChapter, WorkbenchId } from '../../types/studio';
import { isChapterUnlocked, isTrackAllowed, isWorkbenchAllowed } from '../../utils/accessPolicy';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapters: BookChapter[];
  accessPolicy: AccessPolicy;
  allowAi?: boolean;
  onSelectChapter: (chapterId: string) => void;
  onSelectWorkbench: (workbenchId: WorkbenchId) => void;
  onRequestUnlock?: (title: string, reason?: string) => void;
  onOpenAiTutor: () => void;
  onOpenMockInterview: () => void;
  onOpenAboutDeveloper: () => void;
  onCycleTheme: () => void;
  onLockApp: () => void;
}

export function CommandPaletteModal({
  isOpen,
  onClose,
  chapters,
  accessPolicy,
  allowAi = true,
  onSelectChapter,
  onSelectWorkbench,
  onRequestUnlock,
  onOpenAiTutor,
  onOpenMockInterview,
  onOpenAboutDeveloper,
  onCycleTheme,
  onLockApp,
}: CommandPaletteModalProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const actions = useMemo(() => {
    const quick = [
      ...(allowAi
        ? [{ id: 'act-ai', kind: 'action' as const, label: 'Open AI Tutor (App Books + WWW)', badge: 'AI', icon: Bot, run: onOpenAiTutor }]
        : []),
      { id: 'act-mock', kind: 'action' as const, label: 'Start Book-by-Book Mock Interview', badge: 'TEST', icon: Trophy, run: onOpenMockInterview },
      { id: 'act-dev', kind: 'action' as const, label: 'About Developer — Nitesh (@n1tesh_0x)', badge: 'INFO', icon: UserCheck, run: onOpenAboutDeveloper },
      { id: 'act-theme', kind: 'action' as const, label: 'Toggle Night (Black) / Day (White) Mode', badge: 'THEME', icon: Palette, run: onCycleTheme },
      { id: 'act-lock', kind: 'action' as const, label: 'Lock StdHacker Studio', badge: 'LOCK', icon: Lock, run: onLockApp },
    ];

    const q = query.trim().toLowerCase();
    const matchedQuick = q ? quick.filter((a) => a.label.toLowerCase().includes(q)) : quick.slice(0, 4);

    const matchedLabs = WORKBENCHES.filter(
      (w) =>
        isTrackAllowed(w.trackId, accessPolicy) &&
        (!q ||
          w.title.toLowerCase().includes(q) ||
          w.shortTitle.toLowerCase().includes(q) ||
          w.trackId.toLowerCase().includes(q))
    )
      .slice(0, q ? 8 : 3)
      .map((w) => {
        const wbOpen = isWorkbenchAllowed(w, accessPolicy);
        return {
          id: `wb-${w.id}`,
          kind: 'workbench' as const,
          label: w.title,
          badge: wbOpen ? w.shortTitle : 'LOCKED',
          icon: wbOpen ? FlaskConical : Lock,
          locked: !wbOpen,
          run: () => {
            if (!wbOpen) {
              onRequestUnlock?.(w.title, 'Preview Mode (6147) includes 1 Lab per book in Volume 1.');
              return;
            }
            onSelectWorkbench(w.id);
          },
        };
      });

    const matchedChapters = (q
      ? chapters.filter(
          (c) =>
            c.code.toLowerCase().includes(q) ||
            c.title.toLowerCase().includes(q) ||
            c.volumeLabel.toLowerCase().includes(q) ||
            c.trackId.toLowerCase().includes(q)
        )
      : chapters
    )
      .slice(0, q ? 18 : 6)
      .map((c) => {
        const chOpen = isChapterUnlocked(c, accessPolicy, chapters);
        return {
          id: c.id,
          kind: 'chapter' as const,
          label: `${c.code} — ${c.title}`,
          badge: chOpen ? c.volumeLabel : 'LOCKED',
          icon: chOpen ? BookOpen : Lock,
          locked: !chOpen,
          run: () => {
            if (!chOpen) {
              onRequestUnlock?.(
                `${c.code} — ${c.title}`,
                'Preview Mode (6147) includes the first 3 chapters of Volume 1 per book.'
              );
              return;
            }
            onSelectChapter(c.id);
          },
        };
      });

    return [...matchedQuick, ...matchedLabs, ...matchedChapters];
  }, [
    query,
    chapters,
    accessPolicy,
    allowAi,
    onSelectChapter,
    onSelectWorkbench,
    onRequestUnlock,
    onOpenAiTutor,
    onOpenMockInterview,
    onOpenAboutDeveloper,
    onCycleTheme,
    onLockApp,
  ]);

  if (!isOpen) return null;

  const executeItem = (idx: number) => {
    const item = actions[idx];
    if (!item) return;
    onClose();
    item.run();
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-black/75 p-4 pt-[max(3.5rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-zinc-800 bg-[#0c0c0f] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-zinc-800 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(actions.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                executeItem(activeIdx);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              }
            }}
            placeholder="Jump to any chapter (e.g. Nouns, ARP, Linux Ch 4), lab, or action..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Search"
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {actions.length === 0 ? (
            <div className="py-10 text-center text-xs text-zinc-400">
              No matching chapters, labs, or commands found.
            </div>
          ) : (
            <div className="space-y-0.5">
              {actions.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => executeItem(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs transition ${
                      active
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-300 hover:bg-zinc-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          item.kind === 'workbench'
                            ? 'text-emerald-400'
                            : item.kind === 'action'
                            ? 'text-white'
                            : 'text-zinc-400'
                        }`}
                      />
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-zinc-400 max-w-[170px] truncate">
                        {item.badge}
                      </span>
                      {active && <CornerDownLeft className="h-3 w-3 text-white" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-zinc-800 bg-zinc-950 px-4 py-2 text-[10px] font-mono text-zinc-500">
          <span>↑↓ Navigate • Enter Open • Esc Close</span>
          <span>{chapters.length} Chapters • {WORKBENCHES.length} Labs</span>
        </div>
      </div>
    </div>
  );
}
