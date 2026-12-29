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
  Terminal,
  Trophy,
} from 'lucide-react';
import type { StudioThemeId } from '../../types/studio';

interface TopBarProps {
  shortContext?: string;
  breadcrumb?: string;
  subtitle?: string;
  focusView: boolean;
  desktopSidebarOpen?: boolean;
  onToggleFocus: () => void;
  onToggleMobileMenu: () => void;
  onOpenDesktopSidebar?: () => void;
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
  shortContext,
  breadcrumb,
  focusView,
  desktopSidebarOpen = true,
  onToggleFocus,
  onToggleMobileMenu,
  onOpenDesktopSidebar,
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
    <header
      data-testid="studio-topbar"
      className="relative z-20 flex h-13 shrink-0 items-center justify-between gap-2 border-b border-[#272d36] bg-[#0d1117]/95 px-2.5 sm:gap-3 sm:px-5"
    >
      {/* Left: 3-line Menu (Mobile always; Desktop shown cleanly when Sidebar slid closed) + Breadcrumb */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        {!focusView && (
          <>
            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-label="Open Library Menu"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#272d36] bg-[#161b22] text-zinc-300 transition hover:border-zinc-500 hover:text-white lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            {!desktopSidebarOpen && onOpenDesktopSidebar && (
              <button
                type="button"
                data-testid="topbar-open-sidebar-btn"
                onClick={onOpenDesktopSidebar}
                aria-label="Open Sidebar Library"
                title="Slide Library Sidebar Open"
                className="hidden lg:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#272d36] bg-[#161b22] text-zinc-200 transition-all duration-200 hover:border-[#3b82f6] hover:text-white"
              >
                <Menu className="h-4 w-4" />
              </button>
            )}
          </>
        )}

        {(breadcrumb || shortContext) && (
          <div
            data-testid="topbar-context-pill"
            className="hidden sm:flex min-w-0 items-center gap-1.5 rounded-md border border-[#272d36] bg-[#161b22] px-2.5 py-1 text-xs text-zinc-300"
          >
            <span className="truncate font-medium">
              {breadcrumb || shortContext}
            </span>
          </div>
        )}

        <button
          type="button"
          data-testid="topbar-about-dev-btn"
          onClick={onOpenAboutDeveloper}
          title="About Developer — Nitesh (@n1tesh_0x)"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#272d36] bg-[#161b22] px-2 sm:px-2.5 py-1 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 hover:text-white"
        >
          <Terminal className="h-3.5 w-3.5 shrink-0 text-[#3b82f6]" />
          <span className="hidden xl:inline">About Developer</span>
          <span className="hidden sm:inline font-mono text-[11px] text-zinc-300 xl:text-zinc-400">@n1tesh_0x</span>
        </button>

        {accessBadge && (
          <span
            data-testid="access-tier-badge"
            className="hidden 2xl:inline-flex shrink-0 items-center rounded border border-[#272d36] bg-[#161b22] px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-400"
          >
            {accessBadge}
          </span>
        )}
      </div>

      {/* Right: Concept A Restrained Command Search + Studio Controls */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          title="Quick Search anywhere (Ctrl + K)"
          className="inline-flex h-8 items-center gap-2 rounded-lg border border-[#272d36] bg-[#161b22] px-2 sm:px-2.5 text-xs text-zinc-300 transition hover:border-zinc-500 hover:text-white"
        >
          <Search className="h-3.5 w-3.5 text-zinc-400" />
          <span className="hidden lg:inline text-zinc-400">Search topics, ports...</span>
          <kbd className="hidden xl:inline rounded border border-[#272d36] bg-[#0d1117] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            Ctrl+K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onOpenMockInterview}
          title="Start Timed Mock Test across any book"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#272d36] bg-[#161b22] px-2 sm:px-2.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 hover:text-white"
        >
          <Trophy className="h-3.5 w-3.5 text-zinc-400" />
          <span className="hidden xl:inline">Mock Test</span>
        </button>

        <button
          type="button"
          data-testid="topbar-samjho-toggle"
          aria-pressed={samjhoMode}
          onClick={onToggleSamjho}
          title={`Samjho (Hinglish Intuition Boxes): ${samjhoMode ? 'ON' : 'OFF'}`}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
            samjhoMode
              ? 'sidebar-active-pill font-semibold'
              : 'border-[#272d36] bg-[#161b22] text-zinc-400 hover:border-zinc-500 hover:text-white'
          }`}
        >
          <Languages className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Samjho</span>
        </button>

        <button
          type="button"
          onClick={onOpenNotes}
          title="Chapter Notes & Vault Backup"
          className="relative inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#272d36] bg-[#161b22] px-2 sm:px-2.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
        >
          <BookMarked className="h-3.5 w-3.5 text-zinc-400" />
          <span className="hidden 2xl:inline">Notes</span>
          {hasNoteForCurrent && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
        </button>

        <button
          type="button"
          onClick={onCycleTheme}
          data-testid="theme-toggle-btn"
          title={`Switch between Night (Obsidian) and Day (Paper) — Active: ${isDay ? 'Paper Day' : 'Obsidian Night'}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#272d36] bg-[#161b22] px-2.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 hover:text-white"
        >
          {isDay ? (
            <Sun className="h-3.5 w-3.5 text-amber-500" />
          ) : (
            <Moon className="h-3.5 w-3.5 text-zinc-300" />
          )}
          <span className="hidden sm:inline">{isDay ? 'Day' : 'Night'}</span>
        </button>

        {allowAi && (
          <button
            type="button"
            data-testid="topbar-ai-tutor-btn"
            onClick={onOpenAiTutor}
            title="Open StdHacker AI Tutor (Switch between Book Tutor, English Coach & WWW inside)"
            className="btn-primary-mono inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition"
          >
            <Bot className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">AI Tutor</span>
          </button>
        )}

        <button
          type="button"
          onClick={onLockApp}
          aria-label="Lock Studio"
          title="Lock Studio (Passcode Required)"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#272d36] bg-[#161b22] text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-400"
        >
          <Lock className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleFocus}
          aria-label="Toggle Focus View"
          title="Focus Reader View (Press F)"
          className={`hidden sm:inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
            focusView
              ? 'sidebar-active-pill font-semibold'
              : 'border-[#272d36] bg-[#161b22] text-zinc-300 hover:border-zinc-500 hover:text-white'
          }`}
        >
          {focusView ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          <span className="hidden 2xl:inline">Focus</span>
        </button>
      </div>
    </header>
  );
}
