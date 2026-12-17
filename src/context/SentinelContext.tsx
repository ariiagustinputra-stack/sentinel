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
} from '../data/mockData';
import type {
  ActivityEvent,
  CaptureMode,
  ConversationThread,
  MemoryItem,
  MusicTrack,
  NavSectionId,
  NotificationItem,
  PolestarGuide,
  ProjectItem,
  SentinelSettings,
  SystemMetrics,
  TrayStatusState,
  WindowViewportMode,
} from '../types/sentinel';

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

  // Floating windows
  floatingArrow: FloatingArrowState;
  setFloatingArrow: React.Dispatch<React.SetStateAction<FloatingArrowState>>;
  floatingGuide: FloatingGuideState;
  setFloatingGuide: React.Dispatch<React.SetStateAction<FloatingGuideState>>;
  floatingVoice: FloatingVoiceState;
  setFloatingVoice: React.Dispatch<React.SetStateAction<FloatingVoiceState>>;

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
  const [captureMode, setCaptureModeState] = useState<CaptureMode>('OCR ONLY');
  const [captureStatus, setCaptureStatus] = useState<'Idle' | 'Active' | 'Paused' | 'Permission Required'>(
    'Permission Required'
  );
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
  const [floatingArrow, setFloatingArrow] = useState<FloatingArrowState>({
    visible: false,
    locked: false,
    opacity: 92,
    scale: 1,
    x: 420,
    y: 96,
    style: 'dart',
  });
  const [floatingGuide, setFloatingGuide] = useState<FloatingGuideState>({
    visible: false,
    compact: false,
    expanded: true,
    alwaysOnTop: true,
    opacity: 94,
    x: 920,
    y: 110,
  });
  const [floatingVoice, setFloatingVoice] = useState<FloatingVoiceState>({
    visible: false,
    voiceState: 'Idle',
    selectedVoice: 'Sentinel Neutral (Windows Neural)',
    speed: 1.0,
    volume: 80,
  });

  // Domain records
  const [threads, setThreads] = useState<ConversationThread[]>(MOCK_CONVERSATION_THREADS);
  const [memories, setMemories] = useState<MemoryItem[]>(MOCK_MEMORIES);
  const [projects, setProjects] = useState<ProjectItem[]>(MOCK_PROJECTS);
  const [history] = useState<ActivityEvent[]>(MOCK_ACTIVITY_HISTORY);
  const [settings, setSettings] = useState<SentinelSettings>(DEFAULT_SETTINGS);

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

  const toggleObjectiveComplete = useCallback((guideId: string, stepNumber: number, objId: string) => {
    void mockGamingGuide.toggleObjective(guideId, stepNumber, objId);
    setGuides((prev) =>
      prev.map((g) => {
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
      })
    );
  }, []);

  const updateSettings = useCallback((next: SentinelSettings) => {
    setSettings(next);
    void mockSettings.save(next);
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
      threads,
      setThreads,
      memories,
      setMemories,
      projects,
      setProjects,
      history,
      settings,
      updateSettings,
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
      floatingGuide,
      floatingVoice,
      threads,
      memories,
      projects,
      history,
      settings,
      updateSettings,
    ]
  );

  return <SentinelContext.Provider value={value}>{children}</SentinelContext.Provider>;
};

export function useSentinel() {
  const ctx = useContext(SentinelContext);
  if (!ctx) throw new Error('useSentinel must be used within SentinelProvider');
  return ctx;
}
