import type {
  ActivityEvent,
  AssistantMode,
  CaptureMode,
  CoachVerdict,
  ConversationThread,
  GitHubRepoSnapshot,
  MemoryItem,
  MusicTrack,
  NavSectionId,
  NotificationItem,
  PolestarGuide,
  ProcessItem,
  ProjectItem,
  ReaderDocument,
  ResearchCitation,
  ResearchMode,
  ResearchReport,
  SearchProvider,
  SentinelSettings,
  StorageDrive,
  SystemMetrics,
  TrayStatusState,
  TroubleshootingIssue,
  VerificationStatus,
  WindowsDiagnosticEvent,
} from '../types/sentinel';

/**
 * Typed Backend Adapter Contracts for Codex Integration (D:\proyek\SENTINEL-SIX-FIX).
 * Each interface separates UI presentation from the Python/native desktop engine.
 * In this frontend prototype, mockAdapter.ts implements simulated local responses
 * and clearly marks unimplemented native capabilities as unavailable.
 */

export interface AdapterResult<T> {
  ok: boolean;
  simulated: boolean;
  data?: T;
  error?: string;
}

export interface ISystemMonitorAdapter {
  getMetrics(): Promise<AdapterResult<SystemMetrics>>;
  getStorageDrives(): Promise<AdapterResult<StorageDrive[]>>;
  getTopProcesses(): Promise<AdapterResult<ProcessItem[]>>;
  subscribe(onUpdate: (metrics: SystemMetrics) => void): () => void;
}

export interface IWindowsDiagnosticsAdapter {
  getEvents(): Promise<AdapterResult<WindowsDiagnosticEvent[]>>;
  getTroubleshootingIssues(): Promise<AdapterResult<TroubleshootingIssue[]>>;
  approveRemediation(issueId: string): Promise<AdapterResult<{ executed: boolean; message: string }>>;
}

export interface IAIRequestAdapter {
  getStatus(): Promise<AdapterResult<{ available: boolean; provider: string; model: string; rpm: number; quotaUsedPercent: number }>>;
  getThreads(): Promise<AdapterResult<ConversationThread[]>>;
  sendMessage(params: {
    threadId: string;
    prompt: string;
    mode: AssistantMode;
    sharedContextKeys: string[];
  }): Promise<AdapterResult<{ reply: string; confidence: number; evidence: string[] }>>;
  stopGeneration(threadId: string): Promise<void>;
  testProviderConnection(provider: string): Promise<AdapterResult<{ latencyMs: number; message: string }>>;
}

export interface IInternetResearchAdapter {
  getStatus(): Promise<
    AdapterResult<{
      online: boolean;
      internetEnabled: boolean;
      localFirstActive: boolean;
      networkUsageMbToday: number;
      cacheSizeMb: number;
      activeProvider: SearchProvider;
    }>
  >;
  runResearch(params: {
    query: string;
    mode: ResearchMode;
    originModule: NavSectionId;
  }): Promise<AdapterResult<ResearchReport>>;
  readWebsite(url: string): Promise<AdapterResult<ReaderDocument>>;
  exploreGitHubRepo(repoSlugOrUrl: string): Promise<AdapterResult<GitHubRepoSnapshot>>;
  cancelResearch(researchId: string): Promise<AdapterResult<void>>;
  clearCache(): Promise<AdapterResult<void>>;
}

/**
 * Native Browser Adapter Contract for Codex Desktop Host Integration.
 * Note: Microsoft Edge WebView2 is documented as a potential Windows runtime reference,
 * with final host/engine selection owned by SENTINEL Core (Codex).
 */
export interface BrowserAdapter {
  getRuntimeInfo(): Promise<
    AdapterResult<{
      referenceEngine: string;
      runtimeDecisionOwner: 'Codex';
      activeRenderer: 'Frontend Prototype' | 'Native Host';
      suspendedWhenInactive: boolean;
    }>
  >;
  navigate(tabId: string, urlOrQuery: string): Promise<AdapterResult<{ url: string; title: string }>>;
  summarizeCurrentPage(params: {
    url: string;
    title: string;
  }): Promise<
    AdapterResult<{
      summary: string;
      verifiedClaims: string[];
      unverifiedClaims: string[];
      citations: ResearchCitation[];
    }>
  >;
  verifyPageInformation(url: string): Promise<
    AdapterResult<{
      status: VerificationStatus;
      confidence: number;
      citations: ResearchCitation[];
      safetyNote: string;
    }>
  >;
  openExternalBrowser(url: string): Promise<AdapterResult<{ launched: boolean; message: string }>>;
  requestDownloadApproval(downloadId: string): Promise<
    AdapterResult<{
      approved: boolean;
      autoExecutePrevented: true;
      message: string;
    }>
  >;
}

export interface ILiveCaptureAdapter {
  getState(): Promise<
    AdapterResult<{
      status: 'Idle' | 'Active' | 'Paused' | 'Permission Required';
      mode: CaptureMode;
      selectedMonitor: string;
      selectedApp: string;
      fps: number;
      lastVisualChange: string;
      latencyMs: number;
    }>
  >;
  setMode(mode: CaptureMode): Promise<AdapterResult<void>>;
  start(): Promise<AdapterResult<void>>;
  pause(): Promise<AdapterResult<void>>;
  stop(): Promise<AdapterResult<void>>;
}

export interface IOCRAdapter {
  getStatus(): Promise<AdapterResult<{ status: 'Standby' | 'Ready' | 'Paused' | 'Unavailable'; lastRegion: string; confidence: number }>>;
}

export interface IVisionAdapter {
  getStatus(): Promise<AdapterResult<{ status: 'Standby' | 'Exception-Triggered' | 'Cooldown' | 'Unavailable'; requestsLastHour: number }>>;
}

export interface IGamingGuideAdapter {
  getGuides(): Promise<AdapterResult<PolestarGuide[]>>;
  setActiveStep(guideId: string, stepNumber: number): Promise<AdapterResult<void>>;
  toggleObjective(guideId: string, stepNumber: number, objectiveId: string): Promise<AdapterResult<void>>;
  getCoachEvaluation(): Promise<
    AdapterResult<{
      verdict: CoachVerdict;
      currentActivity: string;
      recommendedActivity: string;
      deviation: string;
      evidence: string;
      explanation: string;
      correction: string;
      confidence: number;
      engineMode: 'Local Guide Engine' | 'Exception AI Assisted' | 'Cooldown';
    }>
  >;
  requestAiCorrection(reason: string): Promise<AdapterResult<{ message: string }>>;
}

export interface INavigationAdapter {
  getWaypointState(): Promise<
    AdapterResult<{
      connected: boolean;
      targetName: string;
      zone: string;
      coords: string;
      distanceYards: number | null;
      bearingDeg: number | null;
      statusText: string;
    }>
  >;
}

export interface IMusicPlaybackAdapter {
  getLibrary(): Promise<AdapterResult<MusicTrack[]>>;
  play(trackId: string): Promise<AdapterResult<void>>;
  pause(): Promise<AdapterResult<void>>;
  seek(seconds: number): Promise<AdapterResult<void>>;
  setVolume(volumePercent: number): Promise<AdapterResult<void>>;
  previewAudioDucking(): Promise<AdapterResult<void>>;
}

export interface ICodexAdapter {
  getStatus(): Promise<
    AdapterResult<{
      connected: boolean;
      activeProject: string;
      currentTask: string;
      model: string;
      quotaRemaining: string;
      rateLimitStatus: 'Nominal' | 'Cooldown' | 'Unavailable';
      lastCheckpoint: string;
      qualityScore: string;
      auditSummary: string;
      testSummary: string;
    }>
  >;
  openCodex(): Promise<AdapterResult<void>>;
  requestCodeAudit(projectPath: string): Promise<AdapterResult<{ reportId: string; status: string }>>;
}

export interface IMemoryAdapter {
  list(): Promise<AdapterResult<MemoryItem[]>>;
  update(item: MemoryItem): Promise<AdapterResult<MemoryItem>>;
  remove(id: string): Promise<AdapterResult<void>>;
  exportAll(): Promise<AdapterResult<string>>;
}

export interface INotificationAdapter {
  list(): Promise<AdapterResult<NotificationItem[]>>;
  markRead(id: string): Promise<void>;
  dismiss(id: string): Promise<void>;
  snooze(id: string): Promise<void>;
}

export interface INativeWindowAdapter {
  minimize(): void;
  maximizeOrRestore(): void;
  close(): void;
  setAlwaysOnTop(windowId: string, enabled: boolean): void;
}

export interface ISystemTrayAdapter {
  getState(): TrayStatusState;
  triggerAction(action: string): void;
}

export interface IVoiceAdapter {
  getState(): {
    micPermission: 'Not Requested (Prototype)' | 'Granted' | 'Denied';
    state: 'Idle' | 'Listening' | 'Processing' | 'Speaking';
    selectedVoice: string;
    speed: number;
    volume: number;
  };
  simulatePushToTalk(): void;
  stopSpeaking(): void;
}

export interface ISettingsAdapter {
  load(): Promise<AdapterResult<SentinelSettings>>;
  save(settings: SentinelSettings): Promise<AdapterResult<void>>;
  getActivityHistory(): Promise<AdapterResult<ActivityEvent[]>>;
  getProjects(): Promise<AdapterResult<ProjectItem[]>>;
}
