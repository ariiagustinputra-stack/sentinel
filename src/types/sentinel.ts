export type NavSectionId =
  | 'overview'
  | 'assistant'
  | 'computer'
  | 'gaming'
  | 'entertainment'
  | 'productivity'
  | 'live-intelligence'
  | 'memory'
  | 'history'
  | 'settings';

export type WindowViewportMode = 'responsive' | '1920x1080' | '1366x768' | 'compact';

export type TrayStatusState =
  | 'Idle'
  | 'Monitoring'
  | 'Gaming'
  | 'AI processing'
  | 'Warning'
  | 'Paused'
  | 'Offline';

export type CaptureMode = 'OFF' | 'OCR ONLY' | 'VISION ONLY' | 'HYBRID' | 'AUTO';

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
