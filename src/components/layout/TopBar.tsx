import {
  BookMarked,
  Bot,
  Languages,
  Lock,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Search,
  Sun,
  Trophy,
  UserCheck,
} from 'lucide-react';
import type { StudioThemeId } from '../../types/studio';

interface TopBarProps {
  breadcrumb: string;
  subtitle?: string;
  focusView: boolean;
  onToggleFocus: () => void;
  onToggleMobileMenu: () => void;
  onOpenCommandPalette: () => void;
  onOpenMockInterview: () => void;
  onOpenAiTutor: () => void;
  samjhoMode: boolean;
  onToggleSamjho: () => void;
  onOpenNotes: () => void;
  hasNoteForCurrent: boolean;
  theme: StudioThemeId;
  onCycleTheme: () => void;
  onOpenAboutDeveloper: () => void;
  onLockApp: () => void;
  allowAi?: boolean;
  accessBadge?: string;
}

export function TopBar({
  breadcrumb,
  subtitle,
  focusView,
  onToggleFocus,
  onToggleMobileMenu,
  onOpenCommandPalette,
  onOpenMockInterview,
  onOpenAiTutor,
  samjhoMode,
  onToggleSamjho,
  onOpenNotes,
  hasNoteForCurrent,
  theme,
  onCycleTheme,
  onOpenAboutDeveloper,
  onLockApp,
  allowAi = true,
  accessBadge,
}: TopBarProps) {
  const isDay = theme === 'paper';

  return (
    <header className="relative z-20 flex h-13 shrink-0 items-center justify-between gap-3 border-b border-zinc-800 bg-[#09090b]/95 px-4 sm:px-5">
      {/* Left: Title & Breadcrumb */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        {!focusView && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Open Library Menu"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>
        )}
        <div className="min-w-0">
          <div className="truncate text-[13px] font-semibold text-white">{breadcrumb}</div>
          {subtitle && (
            <div className="truncate text-[11px] text-zinc-400">{subtitle}</div>
          )}
        </div>
      </div>

      {/* Right: Clean Monochrome Utility Strip */}
      <div className="flex shrink-0 items-center gap-1.5">
        {accessBadge && (
          <span
            data-testid="access-tier-badge"
            className="hidden xl:inline-flex items-center rounded border border-zinc-800 bg-zinc-900/90 px-2 py-1 font-mono text-[10px] font-semibold text-zinc-300"
          >
            {accessBadge}
          </span>
        )}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          title="Quick Search anywhere (Ctrl + K)"
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-xs text-zinc-300 transition hover:border-zinc-600 hover:text-white"
        >
          <Search className="h-3.5 w-3.5 text-zinc-400" />
          <span className="hidden md:inline text-zinc-400">Search...</span>
          <kbd className="hidden lg:inline rounded border border-zinc-700 bg-zinc-950 px-1.5 py-0.5 font-mono text-[9px] text-zinc-400">
            Ctrl+K
          </kbd>
        </button>

        {allowAi && (
          <button
            type="button"
            data-testid="topbar-ai-tutor-btn"
            onClick={onOpenAiTutor}
            title="Open StdHacker AI Tutor (Switch between Book Tutor, English Coach & WWW inside)"
            className="btn-primary-mono inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition"
          >
            <Bot className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">AI Tutor</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenMockInterview}
          title="Start Timed Mock Test across any book"
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-600 hover:text-white"
        >
          <Trophy className="h-3.5 w-3.5 text-amber-400" />
          <span className="hidden xl:inline">Mock Test</span>
        </button>

        {/* Compact Utility Group */}
        <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900/60 p-0.5">
          <button
            type="button"
            onClick={onToggleSamjho}
            title="Toggle Samjho Hinglish intuition hints"
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
              samjhoMode ? 'bg-amber-500/15 text-amber-300' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Languages className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Samjho</span>
          </button>

          <button
            type="button"
            onClick={onOpenNotes}
            title="Chapter Notes & Backup"
            className="relative inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-zinc-300 transition hover:text-white"
          >
            <BookMarked className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Notes</span>
            {hasNoteForCurrent && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={onCycleTheme}
            data-testid="theme-toggle-btn"
            title={`Switch between Night (Black) and Day (White) — Active: ${isDay ? 'Day Mode' : 'Night Mode'}`}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-zinc-200 transition hover:bg-zinc-800 hover:text-white"
          >
            {isDay ? (
              <Sun className="h-3.5 w-3.5 text-amber-500" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-zinc-200" />
            )}
            <span className="hidden sm:inline">{isDay ? 'Day' : 'Night'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAboutDeveloper}
            title="About Developer — Nitesh (@n1tesh_0x)"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-zinc-300 transition hover:text-white"
          >
            <UserCheck className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onLockApp}
            title="Lock Studio (Passcode Required)"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-zinc-300 transition hover:text-rose-400"
          >
            <Lock className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleFocus}
          title="Focus Reader View (Press F)"
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
            focusView
              ? 'border-zinc-500 bg-zinc-800 text-white'
              : 'border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:border-zinc-600 hover:text-white'
          }`}
        >
          {focusView ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          <span className="hidden lg:inline">Focus</span>
        </button>
      </div>
    </header>
  );
}
