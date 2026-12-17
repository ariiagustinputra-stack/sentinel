import type {
  IAIRequestAdapter,
  ICodexAdapter,
  IGamingGuideAdapter,
  ILiveCaptureAdapter,
  IMemoryAdapter,
  IMusicPlaybackAdapter,
  INativeWindowAdapter,
  INavigationAdapter,
  INotificationAdapter,
  IOCRAdapter,
  ISettingsAdapter,
  ISystemMonitorAdapter,
  ISystemTrayAdapter,
  IVisionAdapter,
  IVoiceAdapter,
  IWindowsDiagnosticsAdapter,
} from './contracts';
import {
  DEFAULT_SETTINGS,
  INITIAL_SYSTEM_METRICS,
  MOCK_ACTIVITY_HISTORY,
  MOCK_CONVERSATION_THREADS,
  MOCK_DIAGNOSTIC_EVENTS,
  MOCK_MEMORIES,
  MOCK_MUSIC_TRACKS,
  MOCK_NOTIFICATIONS,
  MOCK_POLESTAR_GUIDES,
  MOCK_PROCESSES,
  MOCK_PROJECTS,
  MOCK_STORAGE_DRIVES,
  MOCK_TROUBLESHOOTING_ISSUES,
} from '../data/mockData';
import type { AssistantMode, CaptureMode, MemoryItem, SentinelSettings, SystemMetrics } from '../types/sentinel';

/**
 * Simulated frontend-only mock adapter implementations.
 * Codex will replace these with real local IPC / WebSocket calls to SENTINEL Core.
 */

let simulatedMetrics: SystemMetrics = { ...INITIAL_SYSTEM_METRICS };
let simulatedCaptureMode: CaptureMode = 'OCR ONLY';
let simulatedCaptureStatus: 'Idle' | 'Active' | 'Paused' | 'Permission Required' = 'Permission Required';

export const mockSystemMonitor: ISystemMonitorAdapter = {
  async getMetrics() {
    return { ok: true, simulated: true, data: simulatedMetrics };
  },
  async getStorageDrives() {
    return { ok: true, simulated: true, data: MOCK_STORAGE_DRIVES };
  },
  async getTopProcesses() {
    return { ok: true, simulated: true, data: MOCK_PROCESSES };
  },
  subscribe(onUpdate) {
    // Low-frequency 3s tick to preserve Super Optimal frontend efficiency
    const id = window.setInterval(() => {
      const jitter = (base: number, span: number, min: number, max: number) =>
        Math.min(max, Math.max(min, Math.round(base + (Math.random() - 0.5) * span)));
      const nextCpu = jitter(simulatedMetrics.cpuPercent, 6, 12, 68);
      const nextGpu = jitter(simulatedMetrics.gpuPercent, 6, 18, 76);
      const nextTemp = jitter(simulatedMetrics.cpuTempC, 2, 50, 74);
      const nextNet = Number((Math.max(2, simulatedMetrics.networkDownMbps + (Math.random() - 0.5) * 4)).toFixed(1));
      simulatedMetrics = {
        ...simulatedMetrics,
        cpuPercent: nextCpu,
        gpuPercent: nextGpu,
        cpuTempC: nextTemp,
        gpuTempC: jitter(simulatedMetrics.gpuTempC, 2, 54, 76),
        networkDownMbps: nextNet,
        fps: simulatedMetrics.activeGame ? jitter(74, 6, 58, 92) : null,
        history: {
          cpu: [...simulatedMetrics.history.cpu.slice(1), nextCpu],
          gpu: [...simulatedMetrics.history.gpu.slice(1), nextGpu],
          ram: simulatedMetrics.history.ram,
          temp: [...simulatedMetrics.history.temp.slice(1), nextTemp],
          net: [...simulatedMetrics.history.net.slice(1), Math.round(nextNet)],
        },
      };
      onUpdate(simulatedMetrics);
    }, 3000);
    return () => window.clearInterval(id);
  },
};

export const mockWindowsDiagnostics: IWindowsDiagnosticsAdapter = {
  async getEvents() {
    return { ok: true, simulated: true, data: MOCK_DIAGNOSTIC_EVENTS };
  },
  async getTroubleshootingIssues() {
    return { ok: true, simulated: true, data: MOCK_TROUBLESHOOTING_ISSUES };
  },
  async approveRemediation(issueId) {
    return {
      ok: true,
      simulated: true,
      data: {
        executed: false,
        message: `Approval queued for ${issueId}. Awaiting SENTINEL Core elevation handler.`,
      },
    };
  },
};

export const mockAIAdapter: IAIRequestAdapter = {
  async getStatus() {
    return {
      ok: true,
      simulated: true,
      data: {
        available: true,
        provider: 'NVIDIA NIM (Simulated)',
        model: 'qwen/qwen2.5-32b-instruct',
        rpm: 1,
        quotaUsedPercent: 14,
      },
    };
  },
  async getThreads() {
    return { ok: true, simulated: true, data: MOCK_CONVERSATION_THREADS };
  },
  async sendMessage({ prompt, mode, sharedContextKeys }) {
    await new Promise((r) => setTimeout(r, 350));
    const modeResponses: Record<AssistantMode, string> = {
      'General Assistant':
        'Prototype response (simulated): SENTINEL Core is not connected in this web preview. Your request has been formatted with selected local context.',
      'Computer Expert':
        'Prototype analysis (simulated): Hardware profile shows Ryzen 5 5600GT and GTX 1650M operating within nominal thermal bounds. No automatic system edits are executed without approval.',
      'Gaming Coach':
        'Prototype coach note (simulated): Local Polestar Guide Engine remains primary for Westfall Step 14. Qwen assistance only triggers on detected route deviation or explicit request.',
      'Entertainment Assistant':
        'Prototype media note (simulated): Local FLAC playback queue is active on Drive D:. Audio ducking reduces volume during voice cues.',
      'Coding Assistant':
        'Prototype dev note (simulated): Backend adapter contracts are isolated in src/adapters/contracts.ts for clean Codex integration.',
      'Research Assistant':
        'Prototype research note (simulated): Summarization ready once external provider keys are configured in SENTINEL Core.',
    };
    return {
      ok: true,
      simulated: true,
      data: {
        reply: `${modeResponses[mode]} Prompt received: "${prompt.slice(0, 120)}${prompt.length > 120 ? '…' : ''}"`,
        confidence: 0.88,
        evidence: sharedContextKeys.length > 0 ? sharedContextKeys : ['No external context shared'],
      },
    };
  },
  async stopGeneration() {
    return;
  },
  async testProviderConnection(provider) {
    await new Promise((r) => setTimeout(r, 300));
    return {
      ok: false,
      simulated: true,
      error: `${provider} live probe unavailable in frontend-only prototype. Configure API key in SENTINEL Core environment.`,
    };
  },
};

export const mockLiveCapture: ILiveCaptureAdapter = {
  async getState() {
    return {
      ok: true,
      simulated: true,
      data: {
        status: simulatedCaptureStatus,
        mode: simulatedCaptureMode,
        selectedMonitor: 'Display 1 (1920×1080 Primary)',
        selectedApp: 'World of Warcraft: Forever',
        fps: 2,
        lastVisualChange: '08:15:02 · Quest objective counter delta',
        latencyMs: 18,
      },
    };
  },
  async setMode(mode) {
    simulatedCaptureMode = mode;
    return { ok: true, simulated: true };
  },
  async start() {
    simulatedCaptureStatus = 'Active';
    return { ok: true, simulated: true };
  },
  async pause() {
    simulatedCaptureStatus = 'Paused';
    return { ok: true, simulated: true };
  },
  async stop() {
    simulatedCaptureStatus = 'Idle';
    return { ok: true, simulated: true };
  },
};

export const mockOCRAdapter: IOCRAdapter = {
  async getStatus() {
    return {
      ok: true,
      simulated: true,
      data: { status: 'Standby', lastRegion: 'Quest Tracker Region (Simulated)', confidence: 0.94 },
    };
  },
};

export const mockVisionAdapter: IVisionAdapter = {
  async getStatus() {
    return {
      ok: true,
      simulated: true,
      data: { status: 'Exception-Triggered', requestsLastHour: 1 },
    };
  },
};

export const mockGamingGuide: IGamingGuideAdapter = {
  async getGuides() {
    return { ok: true, simulated: true, data: MOCK_POLESTAR_GUIDES };
  },
  async setActiveStep() {
    return { ok: true, simulated: true };
  },
  async toggleObjective() {
    return { ok: true, simulated: true };
  },
  async getCoachEvaluation() {
    return {
      ok: true,
      simulated: true,
      data: {
        verdict: 'CORRECT',
        currentActivity: 'Questing in Westfall · Sentinel Hill / Moonbrook',
        recommendedActivity: 'Accept The People’s Militia (Part 2) & clear Moonbrook Pillagers',
        deviation: 'None detected on local route',
        evidence: 'Simulated step state: 13/29 complete · Lv 17 Paladin in Westfall',
        explanation:
          'Local Guide Engine is evaluating step progress with zero AI calls. Qwen coaching activates only if a route deviation persists or you request guidance.',
        correction: 'Continue south from Sentinel Hill toward Moonbrook (44.6, 68.2).',
        confidence: 0.96,
        engineMode: 'Local Guide Engine',
      },
    };
  },
  async requestAiCorrection(reason) {
    await new Promise((r) => setTimeout(r, 300));
    return {
      ok: true,
      simulated: true,
      data: {
        message: `Simulated exception review (${reason}): Recommend completing Red Silk Bandanas (11/15) before entering The Deadmines.`,
      },
    };
  },
};

export const mockNavigation: INavigationAdapter = {
  async getWaypointState() {
    return {
      ok: false,
      simulated: true,
      error: 'Live player position telemetry requires SENTINEL Core / Game bridge.',
      data: {
        connected: false,
        targetName: 'Gryan Stoutmantle',
        zone: 'Westfall · Sentinel Hill',
        coords: '56.3, 47.5',
        distanceYards: null,
        bearingDeg: null,
        statusText: 'Awaiting live coordinate feed (Simulated target preview)',
      },
    };
  },
};

export const mockMusicPlayback: IMusicPlaybackAdapter = {
  async getLibrary() {
    return { ok: true, simulated: true, data: MOCK_MUSIC_TRACKS };
  },
  async play() {
    return { ok: true, simulated: true };
  },
  async pause() {
    return { ok: true, simulated: true };
  },
  async seek() {
    return { ok: true, simulated: true };
  },
  async setVolume() {
    return { ok: true, simulated: true };
  },
  async previewAudioDucking() {
    return { ok: true, simulated: true };
  },
};

export const mockCodex: ICodexAdapter = {
  async getStatus() {
    return {
      ok: true,
      simulated: true,
      data: {
        connected: false,
        activeProject: 'D:\\proyek\\SENTINEL-SIX-FIX',
        currentTask: 'IPC Bridge & Exception-Driven AI Loop',
        model: 'Codex Desktop Bridge (Optional · Not Connected in Web Preview)',
        quotaRemaining: 'Provided when Codex CLI is active',
        rateLimitStatus: 'Nominal',
        lastCheckpoint: 'Checkpoint #42 · Today 07:30',
        qualityScore: '18/18 unit checks (Last local snapshot)',
        auditSummary: 'No critical security findings in last local audit snapshot.',
        testSummary: '18 passed, 0 failed (simulated snapshot)',
      },
    };
  },
  async openCodex() {
    return {
      ok: false,
      simulated: true,
      error: 'Native Codex launcher is bound by the desktop host shell.',
    };
  },
  async requestCodeAudit(projectPath) {
    return {
      ok: true,
      simulated: true,
      data: {
        reportId: `audit-${Date.now()}`,
        status: `Simulated audit request queued for ${projectPath}`,
      },
    };
  },
};

export const mockMemory: IMemoryAdapter = {
  async list() {
    return { ok: true, simulated: true, data: MOCK_MEMORIES };
  },
  async update(item: MemoryItem) {
    return { ok: true, simulated: true, data: item };
  },
  async remove() {
    return { ok: true, simulated: true };
  },
  async exportAll() {
    return { ok: true, simulated: true, data: JSON.stringify(MOCK_MEMORIES, null, 2) };
  },
};

export const mockNotifications: INotificationAdapter = {
  async list() {
    return { ok: true, simulated: true, data: MOCK_NOTIFICATIONS };
  },
  async markRead() {
    return;
  },
  async dismiss() {
    return;
  },
  async snooze() {
    return;
  },
};

export const mockNativeWindow: INativeWindowAdapter = {
  minimize() {
    // Handled in React shell preview state
  },
  maximizeOrRestore() {
    // Handled in React shell preview state
  },
  close() {
    // Handled in React shell preview state
  },
  setAlwaysOnTop() {
    // Desktop host hook
  },
};

export const mockSystemTray: ISystemTrayAdapter = {
  getState() {
    return 'Monitoring';
  },
  triggerAction() {
    return;
  },
};

export const mockVoice: IVoiceAdapter = {
  getState() {
    return {
      micPermission: 'Not Requested (Prototype)',
      state: 'Idle',
      selectedVoice: 'Sentinel Neutral (Windows SAPI / Neural)',
      speed: 1.0,
      volume: 80,
    };
  },
  simulatePushToTalk() {
    return;
  },
  stopSpeaking() {
    return;
  },
};

export const mockSettings: ISettingsAdapter = {
  async load() {
    return { ok: true, simulated: true, data: DEFAULT_SETTINGS };
  },
  async save(_settings: SentinelSettings) {
    return { ok: true, simulated: true };
  },
  async getActivityHistory() {
    return { ok: true, simulated: true, data: MOCK_ACTIVITY_HISTORY };
  },
  async getProjects() {
    return { ok: true, simulated: true, data: MOCK_PROJECTS };
  },
};
