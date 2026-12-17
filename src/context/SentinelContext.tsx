import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  mockAIAdapter,
  mockGamingGuide,
  mockLiveCapture,
  mockMemory,
  mockMusicPlayback,
  mockNotifications,
  mockSettings,
  mockSystemMonitor,
} from '../adapters/mockAdapter';
import {
  DEFAULT_SETTINGS,
  INITIAL_SYSTEM_METRICS,
  MOCK_ACTIVITY_HISTORY,
  MOCK_CONVERSATION_THREADS,
  MOCK_MEMORIES,
  MOCK_MUSIC_TRACKS,
  MOCK_NOTIFICATIONS,
  MOCK_POLESTAR_GUIDES,
  MOCK_PROJECTS,
  MOCK_RESEARCH_REPORTS,
} from '../data/mockData';
import type {
  ActivityEvent,
  AIAdvisorState,
  BrowserRequestPayload,
  CaptureMode,
  ConversationThread,
  GameDetectionState,
  GuideEngineState,
  LiveIntelligenceState,
  MemoryItem,
  MusicTrack,
  NavSectionId,
  NotificationItem,
  OverlayId,
  OverlayWindowConfig,
  PolestarGuide,
  ProcessingState,
  ProjectItem,
  QuestSimEvent,
  QuestSimStatus,
  ResearchReport,
  ResearchRequestPayload,
  SentinelSettings,
  SystemMetrics,
  TrayStatusState,
  WindowViewportMode,
} from '../types/sentinel';

function getDefaultOverlays(): Record<OverlayId, OverlayWindowConfig> {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
  return {
    'quest-guide': {
      id: 'quest-guide',
      label: 'Quest Guide',
      visible: false,
      x: Math.max(24, vw - 376),
      y: 68,
      width: 348,
      height: 396,
      minWidth: 270,
      minHeight: 220,
      opacity: 94,
      locked: false,
      compact: false,
      fontSize: 'md',
      clickThrough: false,
      alwaysOnTop: true,
    },
    'nav-arrow': {
      id: 'nav-arrow',
      label: 'Navigation Arrow',
      visible: false,
      x: Math.max(24, vw - 660),
      y: 68,
      width: 268,
      height: 296,
      minWidth: 220,
      minHeight: 210,
      opacity: 92,
      locked: false,
      compact: false,
      fontSize: 'md',
      clickThrough: false,
      alwaysOnTop: true,
    },
    'ai-assistant': {
      id: 'ai-assistant',
      label: 'AI Assistant',
      visible: false,
      x: 24,
      y: Math.max(68, vh - 410),
      width: 344,
      height: 324,
      minWidth: 270,
      minHeight: 230,
      opacity: 95,
      locked: false,
      compact: false,
      fontSize: 'md',
      clickThrough: false,
      alwaysOnTop: true,
    },
    'mini-player': {
      id: 'mini-player',
      label: 'Mini Music Player',
      visible: false,
      x: Math.max(24, Math.round(vw / 2 - 175)),
      y: Math.max(68, vh - 240),
      width: 350,
      height: 162,
      minWidth: 270,
      minHeight: 124,
      opacity: 94,
      locked: false,
      compact: false,
      fontSize: 'md',
      clickThrough: false,
      alwaysOnTop: false,
    },
    notifications: {
      id: 'notifications',
      label: 'Notification Overlay',
      visible: false,
      x: Math.max(24, vw - 376),
      y: Math.max(68, vh - 310),
      width: 348,
      height: 232,
      minWidth: 260,
      minHeight: 160,
      opacity: 95,
      locked: false,
      compact: false,
      fontSize: 'md',
      clickThrough: false,
      alwaysOnTop: true,
    },
  };
}

interface FloatingArrowState {
  visible: boolean;
  locked: boolean;
  opacity: number;
  scale: number;
  x: number;
  y: number;
  style: 'dart' | 'compass';
}

interface FloatingGuideState {
  visible: boolean;
  compact: boolean;
  expanded: boolean;
  alwaysOnTop: boolean;
  opacity: number;
  x: number;
  y: number;
}

interface FloatingVoiceState {
  visible: boolean;
  voiceState: 'Idle' | 'Listening' | 'Processing' | 'Speaking';
  selectedVoice: string;
  speed: number;
  volume: number;
}

interface SentinelContextValue {
  activeSection: NavSectionId;
  setActiveSection: (section: NavSectionId) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  viewportMode: WindowViewportMode;
  setViewportMode: (mode: WindowViewportMode) => void;
  windowMinimized: boolean;
  setWindowMinimized: (minimized: boolean) => void;
  windowMaximized: boolean;
  setWindowMaximized: (maximized: boolean) => void;
  closeModalOpen: boolean;
  setCloseModalOpen: (open: boolean) => void;

  // Live metrics & monitoring
  metrics: SystemMetrics;
  monitoringPaused: boolean;
  toggleMonitoring: () => void;
  trayStatus: TrayStatusState;
  setTrayStatus: (status: TrayStatusState) => void;
  captureMode: CaptureMode;
  setCaptureMode: (mode: CaptureMode) => void;
  captureStatus: 'Idle' | 'Active' | 'Paused' | 'Permission Required';
  setCaptureStatus: (s: 'Idle' | 'Active' | 'Paused' | 'Permission Required') => void;
  liveIntelligenceState: LiveIntelligenceState;
  gameDetectionState: GameDetectionState;
  guideEngineState: GuideEngineState;
  aiAdvisorState: AIAdvisorState;
  setAiAdvisorState: React.Dispatch<React.SetStateAction<AIAdvisorState>>;
  processingState: ProcessingState;
  guideUpdateLatencyMs: number;
  aiRequestCount: number;
  incrementAiRequestCount: () => void;
  focusMode: boolean;
  setFocusMode: (v: boolean) => void;
  gamingMode: boolean;
  setGamingMode: (v: boolean) => void;

  // Global overlays
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  notificationsOpen: boolean;
  setNotificationsOpen: (open: boolean) => void;
  trayPreviewOpen: boolean;
  setTrayPreviewOpen: (open: boolean) => void;

  // Notifications & toasts
  notifications: NotificationItem[];
  dndEnabled: boolean;
  setDndEnabled: (v: boolean) => void;
  toasts: NotificationItem[];
  pushToast: (item: Omit<NotificationItem, 'id' | 'timestamp' | 'read' | 'snoozed'>) => void;
  dismissToast: (id: string) => void;
  markNotificationRead: (id: string) => void;
  dismissNotification: (id: string) => void;
  snoozeNotification: (id: string) => void;

  // Music player
  tracks: MusicTrack[];
  currentTrackId: string;
  setCurrentTrackId: (id: string) => void;
  isPlaying: boolean;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  shuffle: boolean;
  setShuffle: (v: boolean) => void;
  repeat: 'off' | 'all' | 'one';
  setRepeat: (v: 'off' | 'all' | 'one') => void;
  volume: number;
  setVolume: (v: number) => void;
  muted: boolean;
  setMuted: (v: boolean) => void;
  trackProgressSec: number;
  setTrackProgressSec: (s: number) => void;
  duckingActive: boolean;
  triggerDuckingPreview: () => void;
  toggleTrackFavorite: (id: string) => void;

  // Gaming guide shared state (syncs Gaming module & Floating Quest Guide)
  guides: PolestarGuide[];
  activeGuideId: string;
  setActiveGuideId: (id: string) => void;
  activeStepIndex: number;
  setActiveStepIndex: (idx: number) => void;
  toggleGuideFavorite: (id: string) => void;
  toggleObjectiveComplete: (guideId: string, stepNumber: number, objId: string) => void;

  // Floating windows (legacy + unified 5-overlay manager)
  floatingArrow: FloatingArrowState;
  setFloatingArrow: React.Dispatch<React.SetStateAction<FloatingArrowState>>;
  floatingGuide: FloatingGuideState;
  setFloatingGuide: React.Dispatch<React.SetStateAction<FloatingGuideState>>;
  floatingVoice: FloatingVoiceState;
  setFloatingVoice: React.Dispatch<React.SetStateAction<FloatingVoiceState>>;
  overlays: Record<OverlayId, OverlayWindowConfig>;
  updateOverlay: (id: OverlayId, patch: Partial<OverlayWindowConfig>) => void;
  toggleOverlay: (id: OverlayId) => void;
  resetOverlay: (id: OverlayId) => void;
  resetAllOverlays: () => void;

  // Polestar Interactive Quest Progression Simulator
  questSimStatus: QuestSimStatus;
  questSimLog: QuestSimEvent[];
  navBearingDeg: number;
  navDistanceYards: number;
  chainRecoveryActive: boolean;
  simulateQuestAction: (
    action: 'accept' | 'increment' | 'complete' | 'turnin' | 'deviate' | 'recover' | 'reset'
  ) => void;

  // Shared domain data
  threads: ConversationThread[];
  setThreads: React.Dispatch<React.SetStateAction<ConversationThread[]>>;
  memories: MemoryItem[];
  setMemories: React.Dispatch<React.SetStateAction<MemoryItem[]>>;
  projects: ProjectItem[];
  setProjects: React.Dispatch<React.SetStateAction<ProjectItem[]>>;
  history: ActivityEvent[];
  settings: SentinelSettings;
  updateSettings: (next: SentinelSettings) => void;
  queuedAssistantPrompt: string | null;
  setQueuedAssistantPrompt: (p: string | null) => void;

  // Internet Intelligence & Integrated Web Browser orchestration
  internetOnline: boolean;
  setInternetOnline: (online: boolean) => void;
  researchHistory: ResearchReport[];
  setResearchHistory: React.Dispatch<React.SetStateAction<ResearchReport[]>>;
  queuedResearchRequest: ResearchRequestPayload | null;
  setQueuedResearchRequest: (req: ResearchRequestPayload | null) => void;
  requestInternetResearch: (req: ResearchRequestPayload) => void;
  queuedBrowserRequest: BrowserRequestPayload | null;
  setQueuedBrowserRequest: (req: BrowserRequestPayload | null) => void;
  openInSentinelBrowser: (req: BrowserRequestPayload) => void;
}

const SentinelContext = createContext<SentinelContextValue | null>(null);

export const SentinelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [viewportMode, setViewportMode] = useState<WindowViewportMode>('responsive');
  const [windowMinimized, setWindowMinimized] = useState(false);
  const [windowMaximized, setWindowMaximized] = useState(false);
  const [closeModalOpen, setCloseModalOpen] = useState(false);

  const [metrics, setMetrics] = useState<SystemMetrics>(INITIAL_SYSTEM_METRICS);
  const [monitoringPaused, setMonitoringPaused] = useState(false);
  const [trayStatus, setTrayStatus] = useState<TrayStatusState>('Monitoring');
  const [captureMode, setCaptureModeState] = useState<CaptureMode>('Live Intelligence');
  const [captureStatus, setCaptureStatus] = useState<'Idle' | 'Active' | 'Paused' | 'Permission Required'>('Active');
  const [guideUpdating, setGuideUpdating] = useState(false);
  const [aiAdvisorState, setAiAdvisorState] = useState<AIAdvisorState>('Standby');
  const [guideUpdateLatencyMs, setGuideUpdateLatencyMs] = useState<number>(18);
  const [aiRequestCount, setAiRequestCount] = useState<number>(0);
  const [focusMode, setFocusMode] = useState(false);
  const [gamingMode, setGamingMode] = useState(true);

  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [trayPreviewOpen, setTrayPreviewOpen] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);
  const [dndEnabled, setDndEnabled] = useState(false);
  const [toasts, setToasts] = useState<NotificationItem[]>([]);

  // Music state
  const [tracks, setTracks] = useState<MusicTrack[]>(MOCK_MUSIC_TRACKS);
  const [currentTrackId, setCurrentTrackId] = useState<string>(MOCK_MUSIC_TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<'off' | 'all' | 'one'>('all');
  const [volume, setVolume] = useState(65);
  const [muted, setMuted] = useState(false);
  const [trackProgressSec, setTrackProgressSec] = useState(52);
  const [duckingActive, setDuckingActive] = useState(false);

  // Gaming guide state
  const [guides, setGuides] = useState<PolestarGuide[]>(MOCK_POLESTAR_GUIDES);
  const [activeGuideId, setActiveGuideId] = useState<string>(MOCK_POLESTAR_GUIDES[0].id);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(1); // Step 14 in Westfall guide

  // Floating previews
  const [floatingArrow, setFloatingArrowState] = useState<FloatingArrowState>({
    visible: false,
    locked: false,
    opacity: 92,
    scale: 1,
    x: 420,
    y: 96,
    style: 'dart',
  });
  const [floatingGuide, setFloatingGuideState] = useState<FloatingGuideState>({
    visible: false,
    compact: false,
    expanded: true,
    alwaysOnTop: true,
    opacity: 94,
    x: 920,
    y: 110,
  });
  const [floatingVoice, setFloatingVoiceState] = useState<FloatingVoiceState>({
    visible: false,
    voiceState: 'Idle',
    selectedVoice: 'Sentinel Neutral (Windows Neural)',
    speed: 1.0,
    volume: 80,
  });

  const [overlays, setOverlays] = useState<Record<OverlayId, OverlayWindowConfig>>(() => getDefaultOverlays());

  const setFloatingArrow: React.Dispatch<React.SetStateAction<FloatingArrowState>> = useCallback((updater) => {
    setFloatingArrowState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      setOverlays((ov) => ({
        ...ov,
        'nav-arrow': {
          ...ov['nav-arrow'],
          visible: next.visible,
          locked: next.locked,
          opacity: next.opacity,
          x: next.x,
          y: next.y,
        },
      }));
      return next;
    });
  }, []);

  const setFloatingGuide: React.Dispatch<React.SetStateAction<FloatingGuideState>> = useCallback((updater) => {
    setFloatingGuideState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      setOverlays((ov) => ({
        ...ov,
        'quest-guide': {
          ...ov['quest-guide'],
          visible: next.visible,
          compact: next.compact,
          alwaysOnTop: next.alwaysOnTop,
          opacity: next.opacity,
          x: next.x,
          y: next.y,
        },
      }));
      return next;
    });
  }, []);

  const setFloatingVoice: React.Dispatch<React.SetStateAction<FloatingVoiceState>> = useCallback((updater) => {
    setFloatingVoiceState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      setOverlays((ov) => ({
        ...ov,
        'ai-assistant': {
          ...ov['ai-assistant'],
          visible: next.visible,
        },
      }));
      return next;
    });
  }, []);

  // Polestar Interactive Quest Progression Simulator state
  const [questSimStatus, setQuestSimStatus] = useState<QuestSimStatus>('In Progress');
  const [navBearingDeg, setNavBearingDeg] = useState<number>(218);
  const [navDistanceYards, setNavDistanceYards] = useState<number>(184);
  const [chainRecoveryActive, setChainRecoveryActive] = useState<boolean>(false);
  const [questSimLog, setQuestSimLog] = useState<QuestSimEvent[]>([
    {
      id: 'qsim-0',
      timestamp: '08:14:20',
      event: 'Route Loaded (Simulated)',
      detail: 'Westfall — Defias & Sentinel Hill (14–19) · Step 14/29 active.',
    },
  ]);

  // Domain records
  const [threads, setThreads] = useState<ConversationThread[]>(MOCK_CONVERSATION_THREADS);
  const [memories, setMemories] = useState<MemoryItem[]>(MOCK_MEMORIES);
  const [projects, setProjects] = useState<ProjectItem[]>(MOCK_PROJECTS);
  const [history] = useState<ActivityEvent[]>(MOCK_ACTIVITY_HISTORY);
  const [settings, setSettings] = useState<SentinelSettings>(DEFAULT_SETTINGS);
  const [queuedAssistantPrompt, setQueuedAssistantPrompt] = useState<string | null>(null);
  const [internetOnline, setInternetOnline] = useState(true);
  const [researchHistory, setResearchHistory] = useState<ResearchReport[]>(MOCK_RESEARCH_REPORTS);
  const [queuedResearchRequest, setQueuedResearchRequest] = useState<ResearchRequestPayload | null>(null);
  const [queuedBrowserRequest, setQueuedBrowserRequest] = useState<BrowserRequestPayload | null>(null);

  // Initial hydrate via mock adapters (keeps contract parity)
  useEffect(() => {
    void mockSystemMonitor.getMetrics().then((res) => res.data && setMetrics(res.data));
    void mockGamingGuide.getGuides().then((res) => res.data && setGuides(res.data));
    void mockMusicPlayback.getLibrary().then((res) => res.data && setTracks(res.data));
    void mockAIAdapter.getThreads().then((res) => res.data && setThreads(res.data));
    void mockMemory.list().then((res) => res.data && setMemories(res.data));
    void mockNotifications.list().then((res) => res.data && setNotifications(res.data));
    void mockSettings.load().then((res) => res.data && setSettings(res.data));
  }, []);

  // Theme & appearance tokens sync
  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const useDark = settings.appearance.theme === 'dark' || (settings.appearance.theme === 'system' && prefersDark);
    root.classList.toggle('dark', useDark);
    root.setAttribute('data-accent', settings.appearance.accent);
    root.classList.toggle('reduced-motion', settings.appearance.reducedMotion);
    const fontPx =
      settings.appearance.fontSize === 'Small' ? '13px' : settings.appearance.fontSize === 'Large' ? '15px' : '14px';
    root.style.fontSize = fontPx;
  }, [settings.appearance]);

  // Subscribe to simulated metrics unless minimized or paused
  useEffect(() => {
    if (monitoringPaused || (windowMinimized && settings.performance.pauseUiWhenMinimized)) {
      return;
    }
    return mockSystemMonitor.subscribe((next) => setMetrics(next));
  }, [monitoringPaused, windowMinimized, settings.performance.pauseUiWhenMinimized]);

  // Simulated music progress ticker (only runs while playing)
  useEffect(() => {
    if (!isPlaying) return;
    const current = tracks.find((t) => t.id === currentTrackId);
    const dur = current?.durationSec ?? 220;
    const id = window.setInterval(() => {
      setTrackProgressSec((prev) => {
        if (prev + 1 >= dur) {
          const idx = tracks.findIndex((t) => t.id === currentTrackId);
          const nextIdx = (idx + 1) % tracks.length;
          setCurrentTrackId(tracks[nextIdx].id);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, currentTrackId, tracks]);

  // Global keyboard shortcuts (Ctrl+K for search, Alt+1..0 for modules)
  useEffect(() => {
    const sectionOrder: NavSectionId[] = [
      'overview',
      'assistant',
      'computer',
      'gaming',
      'entertainment',
      'productivity',
      'live-intelligence',
      'memory',
      'history',
      'settings',
    ];
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.altKey && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        setActiveSection('internet-intelligence');
      } else if (e.altKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setActiveSection('browser');
      } else if (e.altKey && e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        const idx = Number(e.key) - 1;
        if (sectionOrder[idx]) setActiveSection(sectionOrder[idx]);
      } else if (e.altKey && e.key === '0') {
        e.preventDefault();
        setActiveSection('settings');
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotificationsOpen(false);
        setTrayPreviewOpen(false);
        setCloseModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pushToast = useCallback(
    (item: Omit<NotificationItem, 'id' | 'timestamp' | 'read' | 'snoozed'>) => {
      if (dndEnabled) return;
      const toast: NotificationItem = {
        ...item,
        id: `toast-${Date.now()}`,
        timestamp: 'Just now',
        read: false,
        snoozed: false,
      };
      setToasts((prev) => [toast, ...prev].slice(0, 3));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, 4500);
    },
    [dndEnabled]
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    void mockNotifications.markRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    void mockNotifications.dismiss(id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const snoozeNotification = useCallback((id: string) => {
    void mockNotifications.snooze(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, snoozed: true, read: true } : n)));
  }, []);

  const toggleMonitoring = useCallback(() => {
    setMonitoringPaused((prev) => {
      const next = !prev;
      setTrayStatus(next ? 'Paused' : gamingMode ? 'Gaming' : 'Monitoring');
      return next;
    });
  }, [gamingMode]);

  const setCaptureMode = useCallback((mode: CaptureMode) => {
    setCaptureModeState(mode);
    void mockLiveCapture.setMode(mode);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((p) => {
      const next = !p;
      if (next) void mockMusicPlayback.play(currentTrackId);
      else void mockMusicPlayback.pause();
      return next;
    });
  }, [currentTrackId]);

  const nextTrack = useCallback(() => {
    const idx = tracks.findIndex((t) => t.id === currentTrackId);
    const nextIdx = shuffle ? Math.floor(Math.random() * tracks.length) : (idx + 1) % tracks.length;
    setCurrentTrackId(tracks[nextIdx].id);
    setTrackProgressSec(0);
  }, [tracks, currentTrackId, shuffle]);

  const prevTrack = useCallback(() => {
    const idx = tracks.findIndex((t) => t.id === currentTrackId);
    const prevIdx = (idx - 1 + tracks.length) % tracks.length;
    setCurrentTrackId(tracks[prevIdx].id);
    setTrackProgressSec(0);
  }, [tracks, currentTrackId]);

  const triggerDuckingPreview = useCallback(() => {
    void mockMusicPlayback.previewAudioDucking();
    setDuckingActive(true);
    window.setTimeout(() => setDuckingActive(false), 2200);
  }, []);

  const toggleTrackFavorite = useCallback((id: string) => {
    setTracks((prev) => prev.map((t) => (t.id === id ? { ...t, favorite: !t.favorite } : t)));
  }, []);

  const toggleGuideFavorite = useCallback((id: string) => {
    setGuides((prev) => prev.map((g) => (g.id === id ? { ...g, favorite: !g.favorite } : g)));
  }, []);

  const updateOverlay = useCallback((id: OverlayId, patch: Partial<OverlayWindowConfig>) => {
    setOverlays((prev) => {
      const updated = { ...prev[id], ...patch };
      if (id === 'quest-guide') {
        setFloatingGuideState((g) => ({
          ...g,
          visible: updated.visible,
          compact: updated.compact,
          alwaysOnTop: updated.alwaysOnTop,
          opacity: updated.opacity,
          x: updated.x,
          y: updated.y,
        }));
      } else if (id === 'nav-arrow') {
        setFloatingArrowState((a) => ({
          ...a,
          visible: updated.visible,
          locked: updated.locked,
          opacity: updated.opacity,
          x: updated.x,
          y: updated.y,
        }));
      } else if (id === 'ai-assistant') {
        setFloatingVoiceState((v) => ({ ...v, visible: updated.visible }));
      }
      return { ...prev, [id]: updated };
    });
  }, []);

  const toggleOverlay = useCallback(
    (id: OverlayId) => {
      updateOverlay(id, { visible: !overlays[id].visible });
    },
    [overlays, updateOverlay]
  );

  const resetOverlay = useCallback(
    (id: OverlayId) => {
      const defaults = getDefaultOverlays()[id];
      updateOverlay(id, { ...defaults, visible: overlays[id].visible });
    },
    [overlays, updateOverlay]
  );

  const resetAllOverlays = useCallback(() => {
    const defaults = getDefaultOverlays();
    setOverlays((prev) => {
      const next = { ...defaults };
      (Object.keys(next) as OverlayId[]).forEach((k) => {
        next[k] = { ...defaults[k], visible: prev[k].visible };
      });
      return next;
    });
  }, []);

  const appendSimLog = useCallback((event: string, detail: string, autoProgressed = false) => {
    const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setQuestSimLog((prev) => [{ id: `qsim-${Date.now()}-${Math.random()}`, timestamp: ts, event, detail, autoProgressed }, ...prev].slice(0, 10));
  }, []);

  const incrementAiRequestCount = useCallback(() => {
    setAiRequestCount((c) => c + 1);
  }, []);

  const liveIntelligenceState: LiveIntelligenceState = useMemo(() => {
    if (captureMode === 'Off' || captureStatus === 'Idle' || !settings.privacy.screenMonitoringPermitted) {
      return 'Offline';
    }
    if (monitoringPaused || captureStatus === 'Paused' || captureStatus === 'Permission Required') {
      return 'Paused';
    }
    return 'Active';
  }, [captureMode, captureStatus, monitoringPaused, settings.privacy.screenMonitoringPermitted]);

  const gameDetectionState: GameDetectionState = useMemo(() => {
    if (gamingMode && metrics.activeGame && liveIntelligenceState !== 'Offline') {
      return 'Connected';
    }
    return 'Not Detected';
  }, [gamingMode, metrics.activeGame, liveIntelligenceState]);

  const guideEngineState: GuideEngineState = useMemo(() => {
    if (liveIntelligenceState !== 'Active' || gameDetectionState !== 'Connected') {
      return 'Waiting for Evidence';
    }
    if (guideUpdating) {
      return 'Updating';
    }
    return 'Tracking';
  }, [liveIntelligenceState, gameDetectionState, guideUpdating]);

  const processingState: ProcessingState = useMemo(() => {
    if (captureMode === 'AI Assisted' || aiAdvisorState !== 'Standby') {
      return 'AI Assisted';
    }
    return 'Local';
  }, [captureMode, aiAdvisorState]);

  const pulseGuideUpdating = useCallback((latency = 17) => {
    setGuideUpdateLatencyMs(latency);
    setGuideUpdating(true);
    window.setTimeout(() => setGuideUpdating(false), 650);
  }, []);

  const checkAutoProgress = useCallback(
    (nextGuides: PolestarGuide[], gId: string, stepIdx: number) => {
      const g = nextGuides.find((x) => x.id === gId);
      const step = g?.steps[stepIdx];
      if (!g || !step) return;
      const allDone = step.objectives.length > 0 && step.objectives.every((o) => o.completed);
      if (allDone && stepIdx < g.steps.length - 1) {
        const nextStep = g.steps[stepIdx + 1];
        pulseGuideUpdating(16);
        window.setTimeout(() => {
          setActiveStepIndex(stepIdx + 1);
          setNavBearingDeg((b) => (b + 48) % 360);
          setNavDistanceYards(nextStep.distanceYards);
          setQuestSimStatus('Available');
          setGuides((curr) =>
            curr.map((cg) =>
              cg.id === gId ? { ...cg, completedSteps: Math.min(cg.totalSteps, cg.completedSteps + 1) } : cg
            )
          );
          appendSimLog(
            `Auto-Progressed -> Step ${nextStep.stepNumber}`,
            `All Step ${step.stepNumber} objectives complete. Overlay updated to ${nextStep.focusNpc} (${nextStep.coords}).`,
            true
          );
          pushToast({
            title: `Polestar Auto-Advance: Step ${nextStep.stepNumber}`,
            message: `Now guiding toward ${nextStep.focusNpc} at ${nextStep.zone} (${nextStep.coords}).`,
            category: 'Quest recommendation',
            priority: 'normal',
          });
        }, 450);
      }
    },
    [appendSimLog, pulseGuideUpdating, pushToast]
  );

  const toggleObjectiveComplete = useCallback(
    (guideId: string, stepNumber: number, objId: string) => {
      void mockGamingGuide.toggleObjective(guideId, stepNumber, objId);
      setGuides((prev) => {
        const next = prev.map((g) => {
          if (g.id !== guideId) return g;
          return {
            ...g,
            steps: g.steps.map((s) => {
              if (s.stepNumber !== stepNumber) return s;
              const updateList = (list: typeof s.objectives) =>
                list.map((o) =>
                  o.id === objId
                    ? {
                        ...o,
                        completed: !o.completed,
                        current: !o.completed ? o.required : 0,
                      }
                    : o
                );
              return {
                ...s,
                objectives: updateList(s.objectives),
                whileHere: updateList(s.whileHere),
              };
            }),
          };
        });
        const guideObj = next.find((g) => g.id === guideId);
        const sIdx = guideObj?.steps.findIndex((s) => s.stepNumber === stepNumber) ?? -1;
        if (sIdx >= 0) checkAutoProgress(next, guideId, sIdx);
        return next;
      });
    },
    [checkAutoProgress]
  );

  const simulateQuestAction = useCallback(
    (action: 'accept' | 'increment' | 'complete' | 'turnin' | 'deviate' | 'recover' | 'reset') => {
      if (action === 'reset') {
        setGuides(MOCK_POLESTAR_GUIDES);
        setActiveGuideId(MOCK_POLESTAR_GUIDES[0].id);
        setActiveStepIndex(1);
        setQuestSimStatus('In Progress');
        setNavBearingDeg(218);
        setNavDistanceYards(184);
        setChainRecoveryActive(false);
        setAiAdvisorState('Standby');
        setGuideUpdateLatencyMs(18);
        appendSimLog('Simulation Reset', 'Restored Westfall Step 14/29 simulated baseline. Qwen returned to Standby.');
        return;
      }

      if (action === 'deviate') {
        setQuestSimStatus('Deviation Detected');
        setChainRecoveryActive(true);
        setNavBearingDeg(35);
        setNavDistanceYards(410);
        setAiAdvisorState('Analyzing');
        setAiRequestCount((c) => c + 1);
        window.setTimeout(() => {
          setAiAdvisorState('Advising');
        }, 450);
        appendSimLog(
          'Qwen Exception Analysis (Sim)',
          'Route deviation or missing prerequisite #166 detected. AI Advisor Advising recovery at Sentinel Hill (56.3, 47.5).'
        );
        pushToast({
          title: 'AI Advisor · Advising (Simulated)',
          message: 'Chain gap detected: speak with Gryan Stoutmantle (56.3, 47.5) before Deadmines.',
          category: 'Gaming correction',
          priority: 'high',
        });
        return;
      }

      if (action === 'recover') {
        setChainRecoveryActive(false);
        setQuestSimStatus('In Progress');
        setAiAdvisorState('Standby');
        setNavBearingDeg(218);
        setNavDistanceYards(184);
        pulseGuideUpdating(15);
        appendSimLog('Quest Chain Recovered', 'Aligned route back to active Polestar step. Qwen returned to Standby.');
        return;
      }

      pulseGuideUpdating(17);

      setGuides((prev) => {
        const g = prev.find((x) => x.id === activeGuideId) ?? prev[0];
        const step = g?.steps[activeStepIndex];
        if (!g || !step) return prev;

        let changedDesc = '';
        const nextGuides = prev.map((guide) => {
          if (guide.id !== g.id) return guide;
          return {
            ...guide,
            steps: guide.steps.map((s, idx) => {
              if (idx !== activeStepIndex) return s;
              const nextObjs = s.objectives.map((o) => ({ ...o }));
              if (action === 'accept') {
                const target = nextObjs.find((o) => o.kind === 'accept' && !o.completed) ?? nextObjs[0];
                if (target) {
                  target.current = target.required;
                  target.completed = true;
                  changedDesc = `Accepted: ${target.text}`;
                  setQuestSimStatus('Accepted');
                }
              } else if (action === 'increment') {
                const target =
                  nextObjs.find((o) => (o.kind === 'kill' || o.kind === 'loot') && !o.completed) ??
                  nextObjs.find((o) => !o.completed);
                if (target) {
                  target.current = Math.min(target.required, target.current + 1);
                  if (target.current >= target.required) target.completed = true;
                  changedDesc = `${target.text}: ${target.current}/${target.required}`;
                  setNavDistanceYards((d) => Math.max(12, d - 18));
                  const allNonTurninDone = nextObjs.every((x) => x.completed);
                  setQuestSimStatus(allNonTurninDone ? 'Ready to Turn In' : 'In Progress');
                }
              } else if (action === 'complete') {
                nextObjs.forEach((o) => {
                  if (o.kind !== 'turnin') {
                    o.current = o.required;
                    o.completed = true;
                  }
                });
                changedDesc = `All Step ${s.stepNumber} tasks completed`;
                setQuestSimStatus('Ready to Turn In');
                setNavDistanceYards(14);
              } else if (action === 'turnin') {
                nextObjs.forEach((o) => {
                  o.current = o.required;
                  o.completed = true;
                });
                changedDesc = `Turned in Step ${s.stepNumber} quests`;
                setQuestSimStatus('Turned In');
              }
              return { ...s, objectives: nextObjs };
            }),
          };
        });

        if (changedDesc) {
          appendSimLog(`Quest Event: ${action.toUpperCase()}`, changedDesc);
        }
        checkAutoProgress(nextGuides, g.id, activeStepIndex);
        return nextGuides;
      });
    },
    [activeGuideId, activeStepIndex, appendSimLog, checkAutoProgress, pushToast]
  );

  const updateSettings = useCallback((next: SentinelSettings) => {
    setSettings(next);
    void mockSettings.save(next);
  }, []);

  const requestInternetResearch = useCallback((req: ResearchRequestPayload) => {
    setQueuedResearchRequest(req);
    setActiveSection('internet-intelligence');
  }, []);

  const openInSentinelBrowser = useCallback((req: BrowserRequestPayload) => {
    setQueuedBrowserRequest(req);
    setActiveSection('browser');
  }, []);

  const value = useMemo<SentinelContextValue>(
    () => ({
      activeSection,
      setActiveSection,
      sidebarCollapsed,
      setSidebarCollapsed,
      viewportMode,
      setViewportMode,
      windowMinimized,
      setWindowMinimized,
      windowMaximized,
      setWindowMaximized,
      closeModalOpen,
      setCloseModalOpen,
      metrics,
      monitoringPaused,
      toggleMonitoring,
      trayStatus,
      setTrayStatus,
      captureMode,
      setCaptureMode,
      captureStatus,
      setCaptureStatus,
      liveIntelligenceState,
      gameDetectionState,
      guideEngineState,
      aiAdvisorState,
      setAiAdvisorState,
      processingState,
      guideUpdateLatencyMs,
      aiRequestCount,
      incrementAiRequestCount,
      focusMode,
      setFocusMode,
      gamingMode,
      setGamingMode,
      searchOpen,
      setSearchOpen,
      notificationsOpen,
      setNotificationsOpen,
      trayPreviewOpen,
      setTrayPreviewOpen,
      notifications,
      dndEnabled,
      setDndEnabled,
      toasts,
      pushToast,
      dismissToast,
      markNotificationRead,
      dismissNotification,
      snoozeNotification,
      tracks,
      currentTrackId,
      setCurrentTrackId,
      isPlaying,
      togglePlay,
      nextTrack,
      prevTrack,
      shuffle,
      setShuffle,
      repeat,
      setRepeat,
      volume,
      setVolume,
      muted,
      setMuted,
      trackProgressSec,
      setTrackProgressSec,
      duckingActive,
      triggerDuckingPreview,
      toggleTrackFavorite,
      guides,
      activeGuideId,
      setActiveGuideId,
      activeStepIndex,
      setActiveStepIndex,
      toggleGuideFavorite,
      toggleObjectiveComplete,
      floatingArrow,
      setFloatingArrow,
      floatingGuide,
      setFloatingGuide,
      floatingVoice,
      setFloatingVoice,
      overlays,
      updateOverlay,
      toggleOverlay,
      resetOverlay,
      resetAllOverlays,
      questSimStatus,
      questSimLog,
      navBearingDeg,
      navDistanceYards,
      chainRecoveryActive,
      simulateQuestAction,
      threads,
      setThreads,
      memories,
      setMemories,
      projects,
      setProjects,
      history,
      settings,
      updateSettings,
      queuedAssistantPrompt,
      setQueuedAssistantPrompt,
      internetOnline,
      setInternetOnline,
      researchHistory,
      setResearchHistory,
      queuedResearchRequest,
      setQueuedResearchRequest,
      requestInternetResearch,
      queuedBrowserRequest,
      setQueuedBrowserRequest,
      openInSentinelBrowser,
    }),
    [
      activeSection,
      sidebarCollapsed,
      viewportMode,
      windowMinimized,
      windowMaximized,
      closeModalOpen,
      metrics,
      monitoringPaused,
      toggleMonitoring,
      trayStatus,
      captureMode,
      setCaptureMode,
      captureStatus,
      liveIntelligenceState,
      gameDetectionState,
      guideEngineState,
      aiAdvisorState,
      processingState,
      guideUpdateLatencyMs,
      aiRequestCount,
      incrementAiRequestCount,
      focusMode,
      gamingMode,
      searchOpen,
      notificationsOpen,
      trayPreviewOpen,
      notifications,
      dndEnabled,
      toasts,
      pushToast,
      dismissToast,
      markNotificationRead,
      dismissNotification,
      snoozeNotification,
      tracks,
      currentTrackId,
      isPlaying,
      togglePlay,
      nextTrack,
      prevTrack,
      shuffle,
      repeat,
      volume,
      muted,
      trackProgressSec,
      duckingActive,
      triggerDuckingPreview,
      toggleTrackFavorite,
      guides,
      activeGuideId,
      activeStepIndex,
      toggleGuideFavorite,
      toggleObjectiveComplete,
      floatingArrow,
      setFloatingArrow,
      floatingGuide,
      setFloatingGuide,
      floatingVoice,
      setFloatingVoice,
      overlays,
      updateOverlay,
      toggleOverlay,
      resetOverlay,
      resetAllOverlays,
      questSimStatus,
      questSimLog,
      navBearingDeg,
      navDistanceYards,
      chainRecoveryActive,
      simulateQuestAction,
      threads,
      memories,
      projects,
      history,
      settings,
      updateSettings,
      queuedAssistantPrompt,
      internetOnline,
      researchHistory,
      queuedResearchRequest,
      requestInternetResearch,
      queuedBrowserRequest,
      openInSentinelBrowser,
    ]
  );

  return <SentinelContext.Provider value={value}>{children}</SentinelContext.Provider>;
};

export function useSentinel() {
  const ctx = useContext(SentinelContext);
  if (!ctx) throw new Error('useSentinel must be used within SentinelProvider');
  return ctx;
}
