export type NavSectionId =
  | 'overview'
  | 'assistant'
  | 'internet-intelligence'
  | 'browser'
  | 'computer'
  | 'gaming'
  | 'entertainment'
  | 'productivity'
  | 'live-intelligence'
  | 'memory'
  | 'history'
  | 'settings';

export type WindowViewportMode = 'responsive' | '1280x720' | '1366x768' | '1920x1080' | '2560x1440' | 'compact';

export type OverlayId = 'quest-guide' | 'nav-arrow' | 'ai-assistant' | 'mini-player' | 'notifications';
export type OverlayFontSize = 'sm' | 'md' | 'lg';

export interface OverlayWindowConfig {
  id: OverlayId;
  label: string;
  visible: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
  opacity: number;
  locked: boolean;
  compact: boolean;
  fontSize: OverlayFontSize;
  clickThrough: boolean;
  alwaysOnTop: boolean;
}

export type QuestSimStatus =
  | 'Available'
  | 'Accepted'
  | 'In Progress'
  | 'Ready to Turn In'
  | 'Turned In'
  | 'Deviation Detected';

export interface QuestSimEvent {
  id: string;
  timestamp: string;
  event: string;
  detail: string;
  autoProgressed?: boolean;
}

export type TrayStatusState =
  | 'Idle'
  | 'Monitoring'
  | 'Gaming'
  | 'AI processing'
  | 'Warning'
  | 'Paused'
  | 'Offline';

export type CaptureMode = 'Off' | 'Live Intelligence' | 'Adaptive' | 'Local Only' | 'AI Assisted';

export type LiveIntelligenceState = 'Active' | 'Paused' | 'Offline';
export type GameDetectionState = 'Connected' | 'Not Detected';
export type GuideEngineState = 'Tracking' | 'Updating' | 'Waiting for Evidence';
export type AIAdvisorState = 'Standby' | 'Analyzing' | 'Advising';
export type ProcessingState = 'Local' | 'AI Assisted';

export type CoachVerdict = 'CORRECT' | 'SUBOPTIMAL' | 'INCORRECT' | 'INSUFFICIENT_EVIDENCE';

export type AssistantMode =
  | 'General Assistant'
  | 'Computer Expert'
  | 'Gaming Coach'
  | 'Entertainment Assistant'
  | 'Coding Assistant'
  | 'Research Assistant';

export type ThemeMode = 'dark' | 'light' | 'system';
export type AccentPreset = 'gold' | 'azure' | 'emerald' | 'amber';
export type PerformanceProfile = 'Super Optimal' | 'Balanced' | 'Gaming' | 'Power Saving';
export type UiDensity = 'compact' | 'comfortable';

export type ResearchMode = 'Web Search' | 'Deep Research' | 'Website Reader' | 'GitHub Explorer';

export type SearchProvider =
  | 'DuckDuckGo'
  | 'Brave Search'
  | 'SearXNG (Self-Hosted)'
  | 'Tavily (Free Tier)'
  | 'GitHub REST/GraphQL';

export type SourceCredibility =
  | 'Official Documentation'
  | 'Verified Maintainer'
  | 'Community / Forum'
  | 'Unverified Web Content';

export type VerificationStatus =
  | 'Verified'
  | 'Partially Verified'
  | 'Unverified'
  | 'Conflict Detected';

export interface ResearchCitation {
  id: string;
  title: string;
  url: string;
  domain: string;
  credibility: SourceCredibility;
  publishedDate: string;
  freshness: string;
  versionVerified?: string;
  verificationStatus: VerificationStatus;
  snippet: string;
}

export interface ResearchReport {
  id: string;
  query: string;
  mode: ResearchMode;
  originModule: NavSectionId;
  timestamp: string;
  status: 'complete' | 'running' | 'cancelled';
  progressPercent: number;
  progressStep: string;
  aiConfidence: number;
  verifiedSummary: string;
  unverifiedNotes: string[];
  localCheckNote: string;
  citations: ResearchCitation[];
}

export interface ReaderDocument {
  url: string;
  domain: string;
  title: string;
  publishedDate: string;
  freshness: string;
  credibility: SourceCredibility;
  verificationStatus: VerificationStatus;
  untrustedBanner: string;
  extractedSections: { heading: string; body: string }[];
  safetyFlags: string[];
}

export interface GitHubRepoSnapshot {
  fullName: string;
  url: string;
  description: string;
  defaultBranch: string;
  license: string;
  stars: number;
  latestTag: string;
  lastCommitDate: string;
  verifiedRelease: string;
  readmeHighlights: string[];
  keyFiles: { path: string; role: string }[];
}

export interface ResearchRequestPayload {
  query: string;
  mode: ResearchMode;
  originModule: NavSectionId;
}

export interface BrowserSitePermissions {
  javascript: boolean;
  cookies: boolean;
  downloads: boolean;
  cameraMic: boolean;
  popups: boolean;
}

export interface BrowserTab {
  id: string;
  title: string;
  url: string;
  domain: string;
  isPrivate: boolean;
  isLoading: boolean;
  security: 'HTTPS Verified' | 'Local / Internal' | 'Untrusted Origin';
  historyStack: string[];
  historyIndex: number;
  pageHeadline: string;
  pageExcerpt: string;
  pageSections: { heading: string; body: string }[];
  summaryText: string;
  verificationStatus: VerificationStatus;
  aiConfidence: number;
  citations: ResearchCitation[];
  permissions: BrowserSitePermissions;
}

export interface BrowserBookmark {
  id: string;
  title: string;
  url: string;
  folder: string;
}

export interface BrowserHistoryEntry {
  id: string;
  title: string;
  url: string;
  timestamp: string;
  isPrivate: boolean;
}

export interface BrowserDownloadItem {
  id: string;
  filename: string;
  url: string;
  sizeMb: number;
  progress: number;
  status: 'Queued' | 'Completed' | 'Blocked (Executable Guard)';
  requiresApproval: boolean;
  timestamp: string;
}

export interface BrowserRequestPayload {
  url?: string;
  query?: string;
  privateMode?: boolean;
}

export interface SystemMetrics {
  cpuName: string;
  gpuName: string;
  ramTotalGb: number;
  ramUsedGb: number;
  cpuPercent: number;
  gpuPercent: number;
  cpuTempC: number;
  gpuTempC: number;
  uptime: string;
  windowsVersion: string;
  networkDownMbps: number;
  networkUpMbps: number;
  diskActivityPercent: number;
  activeApp: string;
  activeGame: string | null;
  fps: number | null;
  history: {
    cpu: number[];
    gpu: number[];
    ram: number[];
    temp: number[];
    net: number[];
  };
}

export interface StorageDrive {
  letter: string;
  label: string;
  type: 'NVMe SSD' | 'SATA SSD' | 'HDD';
  totalGb: number;
  usedGb: number;
  healthPercent: number;
  smartStatus: 'Healthy' | 'Warning' | 'Degraded';
  tempC: number;
  readSpeedMbps: number;
  writeSpeedMbps: number;
  errorCount: number;
}

export interface ProcessItem {
  pid: number;
  name: string;
  category: 'System' | 'Game' | 'Development' | 'Media' | 'Companion';
  cpuPercent: number;
  ramMb: number;
  gpuPercent: number;
}

export interface WindowsDiagnosticEvent {
  id: string;
  timestamp: string;
  source: string;
  category: 'Event Log' | 'Driver' | 'System Error' | 'App Crash' | 'Windows Update' | 'Hardware';
  severity: 'info' | 'warning' | 'error';
  title: string;
  summary: string;
}

export interface TroubleshootingIssue {
  id: string;
  title: string;
  severity: 'low' | 'medium' | 'high';
  possibleCauses: string[];
  evidence: string[];
  recommendedSolution: string;
  confidence: number;
  requiresApproval: boolean;
  status: 'pending' | 'approved' | 'dismissed';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode: AssistantMode;
  model?: string;
  confidence?: number;
  evidence?: string[];
}

export interface ConversationThread {
  id: string;
  title: string;
  mode: AssistantMode;
  updatedAt: string;
  messages: ChatMessage[];
}

export type GamingNavTab =
  | 'Home'
  | 'Guides'
  | 'Free Mode'
  | 'Lookup'
  | 'Dungeons'
  | 'Attunements'
  | 'Talents'
  | 'Collectibles'
  | 'Rares'
  | 'Characters'
  | 'Settings';

export type GuideCategory =
  | 'All'
  | 'Leveling'
  | 'Class'
  | 'Professions'
  | 'Reputation'
  | 'Exploration'
  | 'Legacy'
  | 'Collectibles'
  | 'Miscellaneous'
  | 'Favorites';

export interface GuideObjective {
  id: string;
  text: string;
  kind: 'accept' | 'turnin' | 'kill' | 'loot' | 'talk' | 'travel' | 'train';
  targetNpc?: string;
  location: string;
  coords?: string;
  current: number;
  required: number;
  completed: boolean;
  questId?: number;
}

export interface GuideStep {
  stepNumber: number;
  focusNpc: string;
  focusRole: string;
  zone: string;
  coords: string;
  distanceYards: number;
  authorTip: string;
  objectives: GuideObjective[];
  whileHere: GuideObjective[];
  travelLeg?: string;
}

export interface PolestarGuide {
  id: string;
  title: string;
  category: Exclude<GuideCategory, 'All' | 'Favorites'>;
  levelRange: string;
  faction: 'Alliance' | 'Horde' | 'Neutral';
  zone: string;
  totalSteps: number;
  completedSteps: number;
  xpPerHourEstimate: string;
  efficiencyRating: string;
  favorite: boolean;
  summary: string;
  steps: GuideStep[];
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  format: 'FLAC' | 'MP3' | 'WAV';
  bitrate: string;
  folder: string;
  favorite: boolean;
  playCount: number;
  mood: 'Focus' | 'Gaming' | 'Relaxation' | 'Synth';
  artworkTone: string;
  lyrics?: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  path: string;
  status: 'Active' | 'Paused' | 'Archived';
  progress: number;
  currentTask: string;
  lastUpdated: string;
  tasks: { id: string; title: string; done: boolean; priority: 'high' | 'medium' | 'low' }[];
  notes: string[];
}

export interface MemoryItem {
  id: string;
  category:
    | 'User preferences'
    | 'Computer information'
    | 'Gaming progress'
    | 'Gaming preferences'
    | 'Entertainment preferences'
    | 'Music preferences'
    | 'Project context'
    | 'Important information'
    | 'Learned feedback'
    | 'Troubleshooting history';
  title: string;
  content: string;
  source: string;
  createdAt: string;
  updatedAt: string;
  enabled: boolean;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  dateGroup: 'Today' | 'Yesterday' | 'Earlier';
  category:
    | 'System'
    | 'Gaming'
    | 'AI Recommendation'
    | 'Feedback'
    | 'Entertainment'
    | 'Project'
    | 'Research'
    | 'Notification'
    | 'Troubleshooting';
  severity: 'info' | 'success' | 'warning' | 'error';
  application: string;
  title: string;
  detail: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category:
    | 'System health'
    | 'Hardware warning'
    | 'Gaming correction'
    | 'Quest recommendation'
    | 'Entertainment'
    | 'Project progress'
    | 'Codex availability'
    | 'AI rate limit'
    | 'Reminders';
  priority: 'low' | 'normal' | 'high';
  timestamp: string;
  read: boolean;
  snoozed: boolean;
}

export interface SentinelSettings {
  general: {
    language: string;
    windowsStartup: boolean;
    startMinimized: boolean;
    systemTrayEnabled: boolean;
    closeBehavior: 'Minimize to Tray' | 'Exit SENTINEL';
    defaultPage: NavSectionId;
  };
  aiProviders: {
    activeProvider: 'NVIDIA NIM' | 'OpenRouter' | 'LiteLLM' | 'Custom Compatible';
    fallbackProvider: 'None' | 'OpenRouter' | 'LiteLLM' | 'NVIDIA NIM';
    qwenModel: string;
    timeoutSec: number;
    rateLimitRpm: number;
    apiKeyConfigured: boolean;
  };
  aiUsage: {
    requestsPerMinute: number;
    rateLimitBudgetPerHour: number;
    cooldownSec: number;
    localFirstProcessing: boolean;
    exceptionDrivenAi: boolean;
    zeroIdleRequests: boolean;
    freeProviderOnly: boolean;
  };
  internet: {
    enabled: boolean;
    autoResearchWhenInsufficient: boolean;
    searchProvider: SearchProvider;
    freeProviderOnly: boolean;
    requestTimeoutSec: number;
    networkUsageMbToday: number;
    allowedDomains: string[];
    blockedDomains: string[];
    downloadPermission: 'Always Ask' | 'Block Executables' | 'Disabled';
    keepResearchHistory: boolean;
    cacheEnabled: boolean;
    cacheSizeMb: number;
    externalDataSharingPermitted: boolean;
  };
  liveCapture: {
    captureSource: string;
    captureFps: number;
    adaptiveCapture: boolean;
    visualChangeDetection: boolean;
    ocrEnabled: boolean;
    visionEnabled: boolean;
    privacyExclusions: string[];
  };
  gaming: {
    defaultGuideMode: 'Quest Only' | 'Dungeon' | 'Hybrid';
    showQuestTracker: boolean;
    showNavArrow: boolean;
    overlayPosition: 'Top Right' | 'Top Left' | 'Bottom Right' | 'Custom';
    overlaySize: 'Compact' | 'Standard' | 'Large';
    overlayOpacity: number;
    autoGamingMode: boolean;
    aiCorrectionFrequency: 'Exception Only' | 'Low' | 'Balanced';
  };
  entertainment: {
    musicFolders: string[];
    defaultVolume: number;
    duckingEnabled: boolean;
    duckingPercent: number;
    fadeDurationMs: number;
    restoreDelayMs: number;
  };
  performance: {
    profile: PerformanceProfile;
    maxCpuBudgetPercent: number;
    backgroundThrottling: boolean;
    pauseUiWhenMinimized: boolean;
  };
  privacy: {
    screenMonitoringPermitted: boolean;
    microphonePermitted: boolean;
    externalAiUploadPermitted: boolean;
    memoryPersistencePermitted: boolean;
    retentionDays: number;
  };
  storage: {
    projectDir: string;
    databaseDir: string;
    cacheDir: string;
    logDir: string;
    backupDir: string;
  };
  appearance: {
    theme: ThemeMode;
    accent: AccentPreset;
    fontSize: 'Small' | 'Medium' | 'Large';
    density: UiDensity;
    sidebarWidth: 'Compact' | 'Standard' | 'Wide';
    reducedMotion: boolean;
  };
}
