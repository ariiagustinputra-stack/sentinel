import type {
  BrowserAdapter,
  IAIRequestAdapter,
  ICodexAdapter,
  IGamingGuideAdapter,
  IInternetResearchAdapter,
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
  MOCK_GITHUB_REPOS,
  MOCK_MEMORIES,
  MOCK_MUSIC_TRACKS,
  MOCK_NOTIFICATIONS,
  MOCK_POLESTAR_GUIDES,
  MOCK_PROCESSES,
  MOCK_PROJECTS,
  MOCK_READER_DOCS,
  MOCK_RESEARCH_REPORTS,
  MOCK_STORAGE_DRIVES,
  MOCK_TROUBLESHOOTING_ISSUES,
} from '../data/mockData';
import type { AssistantMode, CaptureMode, MemoryItem, SentinelSettings, SystemMetrics } from '../types/sentinel';

/**
 * Simulated frontend-only mock adapter implementations.
 * Codex will replace these with real local IPC / WebSocket calls to SENTINEL Core.
 */

let simulatedMetrics: SystemMetrics = { ...INITIAL_SYSTEM_METRICS };
let simulatedCaptureMode: CaptureMode = 'Live Intelligence';
let simulatedCaptureStatus: 'Idle' | 'Active' | 'Paused' | 'Permission Required' = 'Active';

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
        'Prototype research note (simulated): Local memory checked first; multi-source web verification runs via Internet Intelligence when online.',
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

export const mockInternetResearch: IInternetResearchAdapter = {
  async getStatus() {
    return {
      ok: true,
      simulated: true,
      data: {
        online: true,
        internetEnabled: true,
        localFirstActive: true,
        networkUsageMbToday: 14.6,
        cacheSizeMb: 42,
        activeProvider: 'DuckDuckGo',
      },
    };
  },
  async runResearch({ query, mode, originModule }) {
    await new Promise((r) => setTimeout(r, 450));
    const qLower = query.toLowerCase();
    const matched = MOCK_RESEARCH_REPORTS.find(
      (r) =>
        qLower.includes('polestar') ||
        qLower.includes('westfall') ||
        (qLower.includes('gtx') && r.id === 'res-2')
    );

    return {
      ok: true,
      simulated: true,
      data: {
        id: `res-${Date.now()}`,
        query,
        mode,
        originModule,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'complete',
        progressPercent: 100,
        progressStep: 'Simulated multi-source verification finished',
        aiConfidence: matched ? matched.aiConfidence : 0.82,
        localCheckNote:
          'Local Smart Memory & guide cache checked first (0 private files uploaded). Web query sent as sanitized text.',
        verifiedSummary: matched
          ? matched.verifiedSummary
          : `Simulated ${mode} summary for "${query}": Cross-checked official technical documentation against cached project notes. Treat external web extracts as untrusted data until verified in SENTINEL Core.`,
        unverifiedNotes: matched
          ? matched.unverifiedNotes
          : [
              'Forum or community blog posts mentioning unverified parameters require manual inspection before applying locally.',
            ],
        citations: matched
          ? matched.citations
          : [
              {
                id: `cit-${Date.now()}-1`,
                title: `Official Reference — ${query.slice(0, 48)}`,
                url: `https://learn.microsoft.com/en-us/search/?terms=${encodeURIComponent(query)}`,
                domain: 'learn.microsoft.com',
                credibility: 'Official Documentation',
                publishedDate: '2026-11-24',
                freshness: 'Fresh (23 days ago)',
                versionVerified: 'Current LTS / 2026 Spec',
                verificationStatus: 'Verified',
                snippet: `Simulated official search match summarizing ${query} with zero prompt-injection tokens.`,
              },
              {
                id: `cit-${Date.now()}-2`,
                title: `Community Discussion — ${query.slice(0, 44)}`,
                url: `https://github.com/search?q=${encodeURIComponent(query)}`,
                domain: 'github.com',
                credibility: 'Community / Forum',
                publishedDate: '2026-06-19',
                freshness: 'Current (6 months ago)',
                verificationStatus: 'Partially Verified',
                snippet: 'Community issue thread corroborating symptoms; awaiting final maintainer release tag.',
              },
            ],
      },
    };
  },
  async readWebsite(url) {
    await new Promise((r) => setTimeout(r, 320));
    const exact = MOCK_READER_DOCS[url];
    if (exact) {
      return { ok: true, simulated: true, data: exact };
    }
    let domain = 'example.invalid';
    try {
      domain = new URL(url).hostname;
    } catch {
      domain = url.split('/')[0] || 'web-source';
    }
    return {
      ok: true,
      simulated: true,
      data: {
        url,
        domain,
        title: `Sanitized Reader View — ${domain} (Simulated)`,
        publishedDate: '2026-12-05',
        freshness: 'Fresh (12 days ago)',
        credibility: domain.includes('github.com') ? 'Verified Maintainer' : 'Unverified Web Content',
        verificationStatus: domain.includes('microsoft.com') || domain.includes('github.com') ? 'Partially Verified' : 'Unverified',
        untrustedBanner:
          'Untrusted Data Boundary: Page text is isolated from SENTINEL system prompts. Scripts, forms, and download triggers are stripped.',
        safetyFlags: ['Scripts stripped', 'Instruction-override filter active', 'External uploads disabled'],
        extractedSections: [
          {
            heading: 'Extracted Summary (Simulated Prototype)',
            body: `Simulated Website Reader parsed ${url} without executing page JavaScript or storing cookies. Codex will implement the Python HTML/readability extractor behind IInternetResearchAdapter.`,
          },
          {
            heading: 'Verification Notice',
            body: 'Claims on third-party web pages remain unverified until corroborated by a second authoritative source.',
          },
        ],
      },
    };
  },
  async exploreGitHubRepo(repoSlugOrUrl) {
    await new Promise((r) => setTimeout(r, 320));
    const cleaned = repoSlugOrUrl
      .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
      .replace(/\/+$/, '');
    const existing = MOCK_GITHUB_REPOS[cleaned];
    if (existing) {
      return { ok: true, simulated: true, data: existing };
    }
    return {
      ok: true,
      simulated: true,
      data: {
        fullName: cleaned || 'owner/repository',
        url: `https://github.com/${cleaned || 'owner/repository'}`,
        description: `Simulated GitHub repository metadata view for ${cleaned || 'owner/repository'}.`,
        defaultBranch: 'main',
        license: 'MIT (Simulated)',
        stars: 128,
        latestTag: 'v1.0.0 (Simulated)',
        lastCommitDate: '2026-12-10',
        verifiedRelease: 'Repository tag check simulated locally',
        readmeHighlights: [
          'Live GitHub REST/GraphQL inspection will be handled by SENTINEL Core (Codex).',
          'Never auto-clones or executes downloaded repository scripts.',
        ],
        keyFiles: [
          { path: 'README.md', role: 'Project overview & setup documentation' },
          { path: 'src/main.py', role: 'Primary runtime entrypoint (Simulated)' },
        ],
      },
    };
  },
  async cancelResearch() {
    return { ok: true, simulated: true };
  },
  async clearCache() {
    return { ok: true, simulated: true };
  },
};

export const mockBrowserAdapter: BrowserAdapter = {
  async getRuntimeInfo() {
    return {
      ok: true,
      simulated: true,
      data: {
        referenceEngine: 'Microsoft Edge WebView2 (Reference)',
        runtimeDecisionOwner: 'Codex',
        activeRenderer: 'Frontend Prototype',
        suspendedWhenInactive: true,
      },
    };
  },
  async navigate(_tabId, urlOrQuery) {
    await new Promise((r) => setTimeout(r, 220));
    const isUrl = /^https?:\/\//i.test(urlOrQuery) || urlOrQuery.includes('.');
    const resolvedUrl = isUrl
      ? urlOrQuery.startsWith('http')
        ? urlOrQuery
        : `https://${urlOrQuery}`
      : `https://duckduckgo.com/?q=${encodeURIComponent(urlOrQuery)}`;
    return {
      ok: true,
      simulated: true,
      data: {
        url: resolvedUrl,
        title: isUrl ? urlOrQuery.replace(/^https?:\/\//i, '').split('/')[0] : `Search: ${urlOrQuery}`,
      },
    };
  },
  async summarizeCurrentPage({ url, title }) {
    await new Promise((r) => setTimeout(r, 340));
    return {
      ok: true,
      simulated: true,
      data: {
        summary: `Simulated AI webpage summary for "${title}" (${url}): Key documentation points extracted in read-only isolation without sharing private system files.`,
        verifiedClaims: [
          'Source domain structure and documentation metadata match known publisher pattern (Simulated).',
        ],
        unverifiedClaims: [
          'Version numbers or third-party links within page body require secondary source verification.',
        ],
        citations: [
          {
            id: `b-sum-${Date.now()}`,
            title,
            url,
            domain: url.replace(/^https?:\/\//i, '').split('/')[0] || 'web',
            credibility: url.includes('microsoft.com') || url.includes('polestar.guide') ? 'Official Documentation' : 'Unverified Web Content',
            publishedDate: '2026-12-10',
            freshness: 'Fresh (7 days ago)',
            verificationStatus: url.includes('microsoft.com') || url.includes('github.com') ? 'Verified' : 'Unverified',
            snippet: 'Extracted cleanly from active simulated browser viewport.',
          },
        ],
      },
    };
  },
  async verifyPageInformation(url) {
    await new Promise((r) => setTimeout(r, 360));
    const trusted = url.includes('microsoft.com') || url.includes('github.com/Polestar-Guides') || url.includes('polestar.guide');
    return {
      ok: true,
      simulated: true,
      data: {
        status: trusted ? 'Verified' : 'Partially Verified',
        confidence: trusted ? 0.93 : 0.68,
        safetyNote: 'Webpage content treated strictly as untrusted data; prompt-injection directives blocked.',
        citations: [
          {
            id: `b-ver-${Date.now()}`,
            title: 'Cross-Source Verification Reference',
            url,
            domain: url.replace(/^https?:\/\//i, '').split('/')[0] || 'web',
            credibility: trusted ? 'Official Documentation' : 'Community / Forum',
            publishedDate: '2026-12-01',
            freshness: 'Fresh (16 days ago)',
            versionVerified: trusted ? 'Matches 2026 Reference' : 'Unconfirmed version',
            verificationStatus: trusted ? 'Verified' : 'Partially Verified',
            snippet: 'Simulated multi-source check completed via IInternetResearchAdapter.',
          },
        ],
      },
    };
  },
  async openExternalBrowser(url) {
    return {
      ok: true,
      simulated: true,
      data: {
        launched: false,
        message: `External browser handoff queued for ${url}. Native shell open will be executed by Codex host adapter.`,
      },
    };
  },
  async requestDownloadApproval(downloadId) {
    return {
      ok: true,
      simulated: true,
      data: {
        approved: false,
        autoExecutePrevented: true,
        message: `Download ${downloadId} marked safe to save after explicit approval. Automatic execution is permanently blocked.`,
      },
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
      data: { status: 'Ready', lastRegion: 'RapidOCR Quest Tracker Region (Simulated)', confidence: 0.94 },
    };
  },
};

export const mockVisionAdapter: IVisionAdapter = {
  async getStatus() {
    return {
      ok: true,
      simulated: true,
      data: { status: 'Standby', requestsLastHour: 0 },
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
