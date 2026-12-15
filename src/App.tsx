import { useEffect, useMemo, useRef, useState } from 'react';
import { ProfileGateModal } from './components/auth/ProfileGateModal';
import { Sidebar, type ActiveView } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { RoadmapTrack } from './components/RoadmapTrack';
import { AboutDeveloperModal } from './components/modals/AboutDeveloperModal';
import { AppLockModal } from './components/modals/AppLockModal';
import { CommandPaletteModal } from './components/modals/CommandPaletteModal';
import { AiTutorDrawer } from './components/studio/AiTutorDrawer';
import { BookNotesDrawer } from './components/studio/BookNotesDrawer';
import { LessonChapterView } from './components/studio/LessonChapterView';
import { MockInterviewModal } from './components/studio/MockInterviewModal';
import { NiteshWatermark } from './components/studio/NiteshWatermark';
import { OverviewDashboard } from './components/studio/OverviewDashboard';
import { WorkbenchRenderer } from './components/studio/WorkbenchRenderer';
import { ALL_BOOK_CHAPTERS, getVolumesForTrack } from './data/bookRegistry';
import { WORKBENCHES } from './data/catalog';
import type {
  AccessPolicy,
  PinnedQuestion,
  StudioState,
  StudioThemeId,
  TrackId,
  UserAiPreferences,
  UserProfile,
  UserVaultStore,
  WorkbenchId,
} from './types/studio';
import {
  ACCESS_POLICIES,
  isChapterAllowed,
  isTrackAllowed,
  isVolumeAllowed,
  isWorkbenchAllowed,
} from './utils/accessPolicy';
import { setSpeechAccessEnabled } from './utils/audioPlayer';
import { buildUserStudyContext } from './utils/userContext';
import {
  createUserProfile,
  DEFAULT_STUDIO_STATE,
  getLegacyStudioState,
  loadLocalVault,
  sanitizeAiPreferences,
  sanitizeState,
  saveLocalVault,
  VAULT_STORAGE_KEY,
} from './utils/userVault';

declare global {
  interface Window {
    stdhackerAPI?: {
      getAppInfo: () => Promise<Record<string, unknown>>;
      saveStateFile: (jsonString: string) => Promise<{ ok: boolean; path?: string }>;
      loadStateFile: () => Promise<{ ok: boolean; data: string | null }>;
      saveVaultFile?: (jsonString: string) => Promise<{ ok: boolean; path?: string }>;
      loadVaultFile?: () => Promise<{ ok: boolean; data: string | null }>;
      aiChat?: (payload: {
        providerType: 'gemini-native' | 'openai-compat';
        baseUrl: string;
        apiKey: string;
        model: string;
        temperature?: number;
        enableWebSearch?: boolean;
        webQuery?: string;
        systemPrompt: string;
        messages: { role: 'user' | 'assistant'; content: string }[];
      }) => Promise<{
        ok: boolean;
        text?: string;
        modelUsed?: string;
        latencyMs?: number;
        error?: string;
        webSources?: { title: string; url: string }[];
      }>;
      listModels?: (payload: {
        providerType: 'gemini-native' | 'openai-compat';
        baseUrl: string;
        apiKey: string;
      }) => Promise<{ ok: boolean; models: string[]; error?: string }>;
      ttsAudio?: (payload: {
        text: string;
        lang?: 'hi' | 'en-IN' | 'en-US';
        voice?: string;
        rate?: number;
        preferOffline?: boolean;
      }) => Promise<{ ok: boolean; dataUrls?: string[]; mime?: string; source?: string; error?: string }>;
      translateToHindi?: (payload: {
        text: string;
        heading?: string;
      }) => Promise<{ ok: boolean; hindiText?: string; cached?: boolean; error?: string }>;
      verifyAppPin?: (pin: string) => Promise<{ ok: boolean }>;
      openExternal?: (url: string) => Promise<{ ok: boolean }>;
    };
  }
}

export default function App() {
  const [accessPolicy, setAccessPolicy] = useState<AccessPolicy | null>(null);
  const appLocked = accessPolicy === null;
  const activePolicy: AccessPolicy = accessPolicy ?? ACCESS_POLICIES.full;
  const [vault, setVault] = useState<UserVaultStore>(loadLocalVault);
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(
    () => !loadLocalVault().activeUserId
  );
  const [selectedTrack, setSelectedTrack] = useState<TrackId>('networking');
  const [selectedVolumeId, setSelectedVolumeId] = useState<string>(
    () => getVolumesForTrack('networking')[0]?.volumeId ?? ''
  );
  const [activeView, setActiveView] = useState<ActiveView>({ kind: 'overview' });
  const [focusView, setFocusView] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [mockOpen, setMockOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [aiTutorOpen, setAiTutorOpen] = useState(false);
  const [aiCoachMode, setAiCoachMode] = useState<'cyber' | 'english'>('cyber');
  const [pinnedQuestion, setPinnedQuestion] = useState<PinnedQuestion | null>(null);
  const [aiAutoPrompt, setAiAutoPrompt] = useState<string | null>(null);
  const [fallbackTheme, setFallbackTheme] = useState<StudioThemeId>(() => {
    try {
      const saved = localStorage.getItem('stdhacker-theme-v1');
      if (saved === 'paper') return 'paper';
    } catch {
      // ignore
    }
    return 'obsidian';
  });

  const searchInputRef = useRef<HTMLInputElement>(null);

  const activeUser = useMemo(
    () => vault.profiles.find((p) => p.id === vault.activeUserId) ?? null,
    [vault]
  );

  const state = activeUser?.state ?? DEFAULT_STUDIO_STATE;
  const activeTheme: StudioThemeId = state.theme === 'paper' ? 'paper' : fallbackTheme === 'paper' && !activeUser ? 'paper' : 'obsidian';

  const setState = (updater: StudioState | ((prev: StudioState) => StudioState)) => {
    setVault((prevVault) => {
      if (!prevVault.activeUserId) return prevVault;
      const now = new Date().toISOString();
      return {
        ...prevVault,
        profiles: prevVault.profiles.map((p) => {
          if (p.id !== prevVault.activeUserId) return p;
          const nextState = typeof updater === 'function' ? updater(p.state) : updater;
          return { ...p, lastActiveAt: now, state: nextState };
        }),
      };
    });
  };

  // Persist user theme selection cleanly between Night (obsidian) and Day (paper)
  useEffect(() => {
    try {
      localStorage.setItem('stdhacker-theme-v1', activeTheme);
    } catch {
      // ignore
    }
  }, [activeTheme]);

  // Track active study day for Daily Streak Counter
  useEffect(() => {
    if (appLocked || !activeUser) return;
    const today = new Date().toISOString().slice(0, 10);
    const existing = activeUser.state.studyDates ?? [];
    if (!existing.includes(today)) {
      setState((s) => ({
        ...s,
        studyDates: [...(s.studyDates ?? []), today].slice(-90),
      }));
    }
  }, [appLocked, activeUser?.id]);

  const cycleTheme = () => {
    const next: StudioThemeId = activeTheme === 'paper' ? 'obsidian' : 'paper';
    setFallbackTheme(next);
    if (activeUser) {
      setState((s) => ({ ...s, theme: next }));
    }
  };

  const legacyState = useMemo(() => getLegacyStudioState(), [vault.profiles.length]);

  // Sync Electron desktop user-vault file on mount if localStorage had no vault yet
  useEffect(() => {
    window.stdhackerAPI?.loadVaultFile?.().then((res) => {
      if (res?.ok && res.data && !localStorage.getItem(VAULT_STORAGE_KEY)) {
        try {
          const parsed = JSON.parse(res.data) as Partial<UserVaultStore>;
          if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
            const cleaned: UserVaultStore = {
              version: 2,
              activeUserId: parsed.activeUserId || null,
              profiles: parsed.profiles,
            };
            setVault(cleaned);
            setProfileModalOpen(!cleaned.activeUserId);
          }
        } catch {
          // ignore malformed vault file
        }
      }
    });
  }, []);

  // Persist user vault to localStorage & Electron userData vault file (never stores API keys)
  useEffect(() => {
    saveLocalVault(vault);
  }, [vault]);

  // Global keyboard shortcuts (Ctrl+K, Alt+Left/Right, '/', 'F', 'Space', 'Escape')
  const shortcutRef = useRef({
    appLocked: true,
    activeViewKind: 'overview' as ActiveView['kind'],
    handleNav: (_dir: 'prev' | 'next') => {},
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (shortcutRef.current.appLocked) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }

      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setAboutOpen(false);
        setNotesOpen(false);
        setMobileMenuOpen(false);
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        shortcutRef.current.handleNav('prev');
        return;
      }
      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        shortcutRef.current.handleNav('next');
        return;
      }

      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        setFocusView(false);
        setTimeout(() => searchInputRef.current?.focus(), 30);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setFocusView((v) => !v);
      } else if (
        e.key === ' ' &&
        shortcutRef.current.activeViewKind === 'chapter' &&
        target?.tagName !== 'BUTTON' &&
        target?.tagName !== 'A'
      ) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('stdhacker:toggle-audio'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const allowedChapters = useMemo(
    () => ALL_BOOK_CHAPTERS.filter((ch) => isChapterAllowed(ch, activePolicy)),
    [activePolicy]
  );

  const allowedWorkbenches = useMemo(
    () => WORKBENCHES.filter((wb) => isWorkbenchAllowed(wb, activePolicy)),
    [activePolicy]
  );

  const handleUnlockWithPolicy = (policy: AccessPolicy) => {
    setAccessPolicy(policy);
    setSpeechAccessEnabled(policy.allowSpeech);
    if (!policy.allowAi) {
      setAiTutorOpen(false);
      setPinnedQuestion(null);
      setAiAutoPrompt(null);
    }
    if (!policy.allowEnglishAi && aiCoachMode === 'english') {
      setAiCoachMode('cyber');
    }

    const firstTrack = policy.allowedTracks[0] ?? 'networking';
    const firstAllowedVol =
      getVolumesForTrack(firstTrack).find((v) => isVolumeAllowed(firstTrack, v.volumeId, policy))
        ?.volumeId ?? '';

    if (
      !isTrackAllowed(selectedTrack, policy) ||
      !isVolumeAllowed(selectedTrack, selectedVolumeId, policy)
    ) {
      setSelectedTrack(firstTrack);
      setSelectedVolumeId(firstAllowedVol);
    }

    if (activeView.kind === 'chapter') {
      const ch = ALL_BOOK_CHAPTERS.find((c) => c.id === activeView.chapterId);
      if (!ch || !isChapterAllowed(ch, policy)) {
        setActiveView({ kind: 'overview' });
      }
    } else if (activeView.kind === 'workbench') {
      const wb = WORKBENCHES.find((w) => w.id === activeView.workbenchId);
      if (!wb || !isWorkbenchAllowed(wb, policy)) {
        setActiveView({ kind: 'overview' });
      }
    } else if (activeView.kind === 'roadmap' && !isTrackAllowed('roadmap', policy)) {
      setActiveView({ kind: 'overview' });
    }
  };

  const handleLockStudio = () => {
    setSpeechAccessEnabled(false);
    setAiTutorOpen(false);
    setPaletteOpen(false);
    setAccessPolicy(null);
  };

  const currentChapter = useMemo(() => {
    if (activeView.kind !== 'chapter') return null;
    return allowedChapters.find((c) => c.id === activeView.chapterId) ?? null;
  }, [activeView, allowedChapters]);

  const currentWorkbench = useMemo(() => {
    if (activeView.kind !== 'workbench') return null;
    return allowedWorkbenches.find((w) => w.id === activeView.workbenchId) ?? null;
  }, [activeView, allowedWorkbenches]);

  const contextId =
    activeView.kind === 'chapter'
      ? activeView.chapterId
      : activeView.kind === 'workbench'
      ? activeView.workbenchId
      : activeView.kind;

  const breadcrumb =
    activeView.kind === 'overview'
      ? 'StdHacker Studio • Overview'
      : activeView.kind === 'roadmap'
      ? 'Upcoming Tracks • Endpoint DFIR, Cloud IAM IR & Malware Triage'
      : activeView.kind === 'chapter' && currentChapter
      ? `${currentChapter.code} — ${currentChapter.title}`
      : activeView.kind === 'workbench' && currentWorkbench
      ? currentWorkbench.title
      : 'StdHacker Studio';

  const subtitle =
    activeView.kind === 'chapter' && currentChapter
      ? `${currentChapter.volumeLabel}${currentChapter.bookPages ? ` (${currentChapter.bookPages})` : ''}`
      : activeView.kind === 'workbench' && currentWorkbench
      ? currentWorkbench.tagline
      : `StdHacker v2.1 • ${activeUser?.name || 'Guest'} • @n1tesh_0x`;

  const openTrackVolume = (trackId: TrackId, volumeId?: string) => {
    if (!isTrackAllowed(trackId, activePolicy)) return;
    setSelectedTrack(trackId);
    if (trackId === 'roadmap') {
      setSelectedVolumeId('');
      setActiveView({ kind: 'roadmap' });
      return;
    }
    const volumes = getVolumesForTrack(trackId).filter((v) =>
      isVolumeAllowed(trackId, v.volumeId, activePolicy)
    );
    const targetVolId =
      volumeId && isVolumeAllowed(trackId, volumeId, activePolicy)
        ? volumeId
        : volumes[0]?.volumeId ?? '';
    setSelectedVolumeId(targetVolId);
    const firstCh =
      allowedChapters.find(
        (c) => c.trackId === trackId && (!targetVolId || c.volumeId === targetVolId)
      ) ?? allowedChapters.find((c) => c.trackId === trackId);
    if (firstCh) {
      setActiveView({ kind: 'chapter', chapterId: firstCh.id });
    }
  };

  const openWorkbench = (workbenchId: WorkbenchId) => {
    const wb = allowedWorkbenches.find((w) => w.id === workbenchId);
    if (!wb) return;
    setSelectedTrack(wb.trackId);
    const keepActive =
      wb.trackId === selectedTrack &&
      wb.volumeIds?.includes(selectedVolumeId);
    if (!keepActive) {
      const candidateVol =
        wb.volumeIds?.find((v) => isVolumeAllowed(wb.trackId, v, activePolicy)) ??
        getVolumesForTrack(wb.trackId).find((v) => isVolumeAllowed(wb.trackId, v.volumeId, activePolicy))?.volumeId ??
        '';
      setSelectedVolumeId(candidateVol);
    }
    setActiveView({ kind: 'workbench', workbenchId });
  };

  const handleContinueLearning = () => {
    if (allowedChapters.length === 0) return;
    const nextIncomplete = allowedChapters.find(
      (c) => !state.completedChapters.includes(c.id)
    );
    const target = nextIncomplete ?? allowedChapters[0];
    setSelectedTrack(target.trackId);
    setSelectedVolumeId(target.volumeId);
    setActiveView({ kind: 'chapter', chapterId: target.id });
  };

  const siblingNav = useMemo(() => {
    if (!currentChapter) return { hasPrev: false, hasNext: false };
    const idx = allowedChapters.findIndex((c) => c.id === currentChapter.id);
    return {
      hasPrev: idx > 0,
      hasNext: idx >= 0 && idx < allowedChapters.length - 1,
    };
  }, [currentChapter, allowedChapters]);

  const handleNavigateSibling = (dir: 'prev' | 'next') => {
    if (!currentChapter) return;
    const idx = allowedChapters.findIndex((c) => c.id === currentChapter.id);
    const nextIdx = dir === 'prev' ? idx - 1 : idx + 1;
    const nextCh = allowedChapters[nextIdx];
    if (!nextCh) return;
    setSelectedTrack(nextCh.trackId);
    setSelectedVolumeId(nextCh.volumeId);
    setActiveView({ kind: 'chapter', chapterId: nextCh.id });
  };

  shortcutRef.current = {
    appLocked,
    activeViewKind: activeView.kind,
    handleNav: handleNavigateSibling,
  };

  const userStudyContext = useMemo(
    () => buildUserStudyContext(activeUser, allowedChapters, currentChapter),
    [activeUser, allowedChapters, currentChapter]
  );

  const handleLoginOrCreateByName = (name: string, importLegacy: boolean) => {
    const clean = name.trim().replace(/\s+/g, ' ');
    if (!clean) return;
    const now = new Date().toISOString();
    setVault((prev) => {
      const existing = prev.profiles.find((p) => p.name.toLowerCase() === clean.toLowerCase());
      if (existing) {
        return {
          ...prev,
          activeUserId: existing.id,
          profiles: prev.profiles.map((p) =>
            p.id === existing.id ? { ...p, lastActiveAt: now } : p
          ),
        };
      }
      const created = createUserProfile(
        clean,
        importLegacy && legacyState ? legacyState : undefined
      );
      return {
        ...prev,
        activeUserId: created.id,
        profiles: [created, ...prev.profiles],
      };
    });
    setProfileModalOpen(false);
  };

  const handleSelectProfile = (userId: string) => {
    const now = new Date().toISOString();
    setVault((prev) => ({
      ...prev,
      activeUserId: userId,
      profiles: prev.profiles.map((p) => (p.id === userId ? { ...p, lastActiveAt: now } : p)),
    }));
    setProfileModalOpen(false);
  };

  const handleDeleteProfile = (userId: string) => {
    setVault((prev) => {
      const remaining = prev.profiles.filter((p) => p.id !== userId);
      const nextActive =
        prev.activeUserId === userId ? remaining[0]?.id ?? null : prev.activeUserId;
      return { ...prev, activeUserId: nextActive, profiles: remaining };
    });
  };

  const handleExportProfile = (user: UserProfile) => {
    const safeSlug = user.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'student';
    const blob = new Blob([JSON.stringify(user, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stdhacker-profile-${safeSlug}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportProfileJson = (jsonText: string) => {
    try {
      const raw = JSON.parse(jsonText) as Partial<UserProfile> & Partial<StudioState>;
      if (typeof raw.name === 'string' && raw.state) {
        const imported: UserProfile = {
          id: `usr_imp_${Date.now().toString(36)}`,
          name: raw.name.trim() || 'Imported Student',
          createdAt: raw.createdAt || new Date().toISOString(),
          lastActiveAt: new Date().toISOString(),
          state: sanitizeState(raw.state),
          aiPreferences: sanitizeAiPreferences(raw.aiPreferences),
        };
        setVault((prev) => ({
          ...prev,
          activeUserId: imported.id,
          profiles: [imported, ...prev.profiles],
        }));
        setProfileModalOpen(false);
      } else {
        handleImportBackup(jsonText);
        setProfileModalOpen(false);
      }
    } catch {
      alert('Invalid StdHacker profile JSON file.');
    }
  };

  const handleSaveAiPreferences = (prefs: UserAiPreferences) => {
    setVault((prev) => {
      if (!prev.activeUserId) return prev;
      return {
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === prev.activeUserId ? { ...p, aiPreferences: prefs } : p
        ),
      };
    });
  };

  const handleExportBackup = () => {
    if (activeUser) {
      handleExportProfile(activeUser);
      return;
    }
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stdhacker-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<StudioState> & Partial<UserProfile>;
      if (parsed.state) {
        setState(sanitizeState(parsed.state));
        return;
      }
      setState(sanitizeState(parsed));
    } catch {
      alert('Invalid StdHacker JSON backup file.');
    }
  };

  const openChapterById = (chapterId: string) => {
    const ch = allowedChapters.find((c) => c.id === chapterId);
    if (ch) {
      setSelectedTrack(ch.trackId);
      setSelectedVolumeId(ch.volumeId);
      setActiveView({ kind: 'chapter', chapterId: ch.id });
    }
  };

  const openAiWithQuestion = (item?: PinnedQuestion, autoPrompt?: string) => {
    if (!activePolicy.allowAi) return;
    const isEngChapter =
      item?.chapterId?.startsWith('eng-') || currentChapter?.trackId === 'english';
    setAiCoachMode(activePolicy.allowEnglishAi && isEngChapter ? 'english' : 'cyber');
    if (item) {
      setPinnedQuestion(item);
      setAiAutoPrompt(
        autoPrompt ??
          (item.kind === 'mcq'
            ? 'Explain this question simply: why is the correct option right, why are other options wrong, and what is the real-world concept?'
            : 'Explain this interview question simply with a crisp 30-second spoken interview answer + practical example.')
      );
    } else if (autoPrompt) {
      setAiAutoPrompt(autoPrompt);
    }
    setAiTutorOpen(true);
  };

  if (appLocked) {
    return (
      <div className="auth-constant-surface relative flex h-screen w-screen overflow-hidden bg-[#06090f] text-slate-100">
        <AppLockModal
          isOpen
          onUnlock={handleUnlockWithPolicy}
        />
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <div
        id="studio-shell"
        data-theme={activeTheme}
        className="relative flex h-full w-full overflow-hidden bg-[#09090b] text-zinc-100"
      >
      <NiteshWatermark />

      {!focusView && (
        <>
          <div className="hidden h-full lg:flex">
            <Sidebar
              selectedTrack={selectedTrack}
              selectedVolumeId={selectedVolumeId}
              onSelectTrack={(t) => {
                openTrackVolume(t);
                setMobileMenuOpen(false);
              }}
              onSelectVolume={(volId) => {
                openTrackVolume(selectedTrack, volId);
                setMobileMenuOpen(false);
              }}
              activeView={activeView}
              onNavigate={(view) => {
                if (view.kind === 'chapter') {
                  const ch = allowedChapters.find((c) => c.id === view.chapterId);
                  if (ch) {
                    setSelectedTrack(ch.trackId);
                    setSelectedVolumeId(ch.volumeId);
                  } else {
                    return;
                  }
                } else if (view.kind === 'workbench') {
                  openWorkbench(view.workbenchId);
                  setMobileMenuOpen(false);
                  return;
                }
                setActiveView(view);
                setMobileMenuOpen(false);
              }}
              chapters={allowedChapters}
              completedChapters={state.completedChapters}
              bookmarkedChapters={state.bookmarkedChapters}
              searchInputRef={searchInputRef}
              activeUserName={activeUser?.name}
              accessPolicy={activePolicy}
              onOpenAccountSwitcher={() => setProfileModalOpen(true)}
              onOpenAboutDeveloper={() => setAboutOpen(true)}
            />
          </div>

          {mobileMenuOpen && (
            <div className="fixed inset-0 z-40 flex lg:hidden">
              <div
                className="fixed inset-0 bg-black/70 backdrop-blur-sm"
                onClick={() => setMobileMenuOpen(false)}
              />
              <div className="relative z-50 flex h-full">
                <Sidebar
                  selectedTrack={selectedTrack}
                  selectedVolumeId={selectedVolumeId}
                  onSelectTrack={(t) => {
                    openTrackVolume(t);
                    setMobileMenuOpen(false);
                  }}
                  onSelectVolume={(volId) => {
                    openTrackVolume(selectedTrack, volId);
                    setMobileMenuOpen(false);
                  }}
                  activeView={activeView}
                  onNavigate={(view) => {
                    if (view.kind === 'chapter') {
                      const ch = allowedChapters.find((c) => c.id === view.chapterId);
                      if (ch) {
                        setSelectedTrack(ch.trackId);
                        setSelectedVolumeId(ch.volumeId);
                      } else {
                        return;
                      }
                    } else if (view.kind === 'workbench') {
                      openWorkbench(view.workbenchId);
                      setMobileMenuOpen(false);
                      return;
                    }
                    setActiveView(view);
                    setMobileMenuOpen(false);
                  }}
                  chapters={allowedChapters}
                  completedChapters={state.completedChapters}
                  bookmarkedChapters={state.bookmarkedChapters}
                  searchInputRef={searchInputRef}
                  activeUserName={activeUser?.name}
                  accessPolicy={activePolicy}
                  onOpenAccountSwitcher={() => {
                    setMobileMenuOpen(false);
                    setProfileModalOpen(true);
                  }}
                  onOpenAboutDeveloper={() => {
                    setMobileMenuOpen(false);
                    setAboutOpen(true);
                  }}
                />
              </div>
            </div>
          )}
        </>
      )}

      <div className="relative z-20 flex min-w-0 flex-1 flex-col bg-studio-canvas">
        <TopBar
          breadcrumb={breadcrumb}
          subtitle={subtitle}
          focusView={focusView}
          onToggleFocus={() => setFocusView((v) => !v)}
          onToggleMobileMenu={() => setMobileMenuOpen((m) => !m)}
          onOpenCommandPalette={() => setPaletteOpen(true)}
          onOpenMockInterview={() => setMockOpen(true)}
          onOpenAiTutor={() => {
            if (!activePolicy.allowAi) return;
            setAiCoachMode(
              activePolicy.allowEnglishAi && currentChapter?.trackId === 'english'
                ? 'english'
                : 'cyber'
            );
            setAiTutorOpen(true);
          }}
          samjhoMode={state.samjhoMode}
          onToggleSamjho={() =>
            setState((s) => ({ ...s, samjhoMode: !s.samjhoMode }))
          }
          onOpenNotes={() => setNotesOpen(true)}
          hasNoteForCurrent={Boolean(state.notes[contextId]?.trim())}
          theme={activeTheme}
          onCycleTheme={cycleTheme}
          onOpenAboutDeveloper={() => setAboutOpen(true)}
          onLockApp={handleLockStudio}
          allowAi={activePolicy.allowAi}
          accessBadge={activePolicy.badge}
        />

        <main className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {activeView.kind === 'overview' && (
            <OverviewDashboard
              chapters={allowedChapters}
              completedChapters={state.completedChapters}
              quizScores={state.quizScores}
              studyDates={state.studyDates ?? []}
              activeUserName={activeUser?.name}
              accessPolicy={activePolicy}
              onContinueLearning={handleContinueLearning}
              onSelectTrackVolume={openTrackVolume}
              onOpenChapter={openChapterById}
              onOpenWorkbench={openWorkbench}
              onOpenRoadmap={() => {
                if (!isTrackAllowed('roadmap', activePolicy)) return;
                setSelectedTrack('roadmap');
                setActiveView({ kind: 'roadmap' });
              }}
              onOpenAboutDeveloper={() => setAboutOpen(true)}
            />
          )}

          {activeView.kind === 'roadmap' && <RoadmapTrack />}

          {activeView.kind === 'chapter' && currentChapter && (
            <LessonChapterView
              key={currentChapter.id}
              chapter={currentChapter}
              samjhoMode={state.samjhoMode}
              isCompleted={state.completedChapters.includes(currentChapter.id)}
              isBookmarked={state.bookmarkedChapters.includes(currentChapter.id)}
              savedScore={state.quizScores[currentChapter.id]}
              onToggleComplete={(id) =>
                setState((s) => ({
                  ...s,
                  completedChapters: s.completedChapters.includes(id)
                    ? s.completedChapters.filter((x) => x !== id)
                    : [...s.completedChapters, id],
                }))
              }
              onToggleBookmark={(id) =>
                setState((s) => ({
                  ...s,
                  bookmarkedChapters: s.bookmarkedChapters.includes(id)
                    ? s.bookmarkedChapters.filter((x) => x !== id)
                    : [...s.bookmarkedChapters, id],
                }))
              }
              onSaveQuizScore={(id, correct, total) =>
                setState((s) => ({
                  ...s,
                  quizScores: { ...s.quizScores, [id]: { correct, total } },
                }))
              }
              onOpenFullWorkbench={openWorkbench}
              onAskAi={activePolicy.allowAi ? openAiWithQuestion : undefined}
              onNavigateSibling={handleNavigateSibling}
              hasPrev={siblingNav.hasPrev}
              hasNext={siblingNav.hasNext}
              readerFontSize={state.readerFontSize ?? 'md'}
              readerWidth={state.readerWidth ?? 'focused'}
              onChangeReaderFontSize={(sz) =>
                setState((s) => ({ ...s, readerFontSize: sz }))
              }
              onChangeReaderWidth={(w) =>
                setState((s) => ({ ...s, readerWidth: w }))
              }
              allowAi={activePolicy.allowAi}
              allowSpeech={activePolicy.allowSpeech}
            />
          )}

          {activeView.kind === 'workbench' && (
            <div className="space-y-4">
              {/* Quick Workbench Switcher Pill Strip for Current Track */}
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {allowedWorkbenches.filter(
                    (w) =>
                      w.trackId === selectedTrack &&
                      (!selectedVolumeId || !w.volumeIds?.length || w.volumeIds.includes(selectedVolumeId))
                  ).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => openWorkbench(w.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                        activeView.workbenchId === w.id
                          ? 'btn-primary-mono font-bold'
                          : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                      }`}
                    >
                      {w.shortTitle}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const ch = allowedChapters.find(
                      (c) => c.recommendedWorkbench === activeView.workbenchId
                    );
                    if (ch) {
                      setSelectedTrack(ch.trackId);
                      setSelectedVolumeId(ch.volumeId);
                      setActiveView({ kind: 'chapter', chapterId: ch.id });
                    } else {
                      setActiveView({ kind: 'overview' });
                    }
                  }}
                  className="text-xs font-medium text-zinc-300 hover:text-white"
                >
                  View Related Book Chapter -&gt;
                </button>
              </div>

              <WorkbenchRenderer id={activeView.workbenchId} allowSpeech={activePolicy.allowSpeech} />
            </div>
          )}
        </main>
      </div>

      <BookNotesDrawer
        isOpen={notesOpen}
        contextId={contextId}
        contextTitle={breadcrumb}
        noteValue={state.notes[contextId] ?? ''}
        onChangeNote={(id, value) =>
          setState((s) => ({ ...s, notes: { ...s.notes, [id]: value } }))
        }
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onClose={() => setNotesOpen(false)}
      />

      <MockInterviewModal
        isOpen={mockOpen}
        chapters={allowedChapters}
        defaultTrackId={selectedTrack}
        defaultVolumeId={selectedVolumeId}
        onClose={() => setMockOpen(false)}
        onAskAi={activePolicy.allowAi ? (item) => openAiWithQuestion(item) : undefined}
      />

      {activePolicy.allowAi && (
        <AiTutorDrawer
          key={activeUser?.id || 'guest'}
          isOpen={aiTutorOpen}
          onClose={() => setAiTutorOpen(false)}
          activeChapter={currentChapter}
          allChapters={allowedChapters}
          pinnedQuestion={pinnedQuestion}
          autoPrompt={aiAutoPrompt}
          onConsumeAutoPrompt={() => setAiAutoPrompt(null)}
          onUnpinQuestion={() => setPinnedQuestion(null)}
          onOpenChapter={(chapterId) => {
            openChapterById(chapterId);
            setAiTutorOpen(false);
          }}
          userContext={userStudyContext}
          initialAiPreferences={activeUser?.aiPreferences}
          onSaveAiPreferences={handleSaveAiPreferences}
          coachMode={activePolicy.allowEnglishAi ? aiCoachMode : 'cyber'}
          onChangeCoachMode={(mode) => {
            if (!activePolicy.allowEnglishAi && mode === 'english') return;
            setAiCoachMode(mode);
          }}
          allowEnglishAi={activePolicy.allowEnglishAi}
          allowSpeech={activePolicy.allowSpeech}
        />
      )}

      <CommandPaletteModal
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        chapters={allowedChapters}
        workbenches={allowedWorkbenches}
        allowAi={activePolicy.allowAi}
        onSelectChapter={openChapterById}
        onSelectWorkbench={openWorkbench}
        onOpenAiTutor={() => {
          if (!activePolicy.allowAi) return;
          setAiCoachMode(
            activePolicy.allowEnglishAi && currentChapter?.trackId === 'english'
              ? 'english'
              : 'cyber'
          );
          setAiTutorOpen(true);
        }}
        onOpenMockInterview={() => setMockOpen(true)}
        onOpenAboutDeveloper={() => setAboutOpen(true)}
        onCycleTheme={cycleTheme}
        onLockApp={handleLockStudio}
      />

      <AboutDeveloperModal
        isOpen={aboutOpen}
        onClose={() => setAboutOpen(false)}
      />
      </div>

      {/* Constant-Theme Login / Account & Passcode Gates (Never affected by Day/Night toggle) */}
      <ProfileGateModal
        isOpen={!appLocked && (!activeUser || profileModalOpen)}
        canClose={Boolean(activeUser)}
        profiles={vault.profiles}
        activeUserId={vault.activeUserId}
        totalChapters={allowedChapters.length}
        legacyState={legacyState}
        onLoginOrCreateByName={handleLoginOrCreateByName}
        onSelectProfile={handleSelectProfile}
        onDeleteProfile={handleDeleteProfile}
        onExportProfile={handleExportProfile}
        onImportProfileJson={handleImportProfileJson}
        onClose={() => setProfileModalOpen(false)}
      />

      <AppLockModal
        isOpen={appLocked}
        onUnlock={handleUnlockWithPolicy}
      />
    </div>
  );
}
