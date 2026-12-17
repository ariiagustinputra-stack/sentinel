import React, { useState } from 'react';
import {
  Eye,
  Globe,
  Lock,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { useSentinel } from '../context/SentinelContext';
import type { CaptureMode } from '../types/sentinel';
import { SectionHeader, StatusLabel, ToggleSwitch } from '../components/shared/UiPrimitives';

const CAPTURE_MODES: CaptureMode[] = ['Live Intelligence', 'Adaptive', 'Local Only', 'AI Assisted', 'Off'];

export const LiveIntelligenceModule: React.FC = () => {
  const {
    captureMode,
    setCaptureMode,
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
    metrics,
    settings,
    updateSettings,
    pushToast,
    requestInternetResearch,
    setActiveSection,
  } = useSentinel();

  const [selectedMonitor, setSelectedMonitor] = useState(settings.liveCapture.captureSource);
  const [selectedApp, setSelectedApp] = useState('World of Warcraft: Forever');
  const [newExclusion, setNewExclusion] = useState('');
  const [activeNode, setActiveNode] = useState<string>('quest');

  const addExclusion = () => {
    const val = newExclusion.trim();
    if (!val) return;
    updateSettings({
      ...settings,
      liveCapture: {
        ...settings.liveCapture,
        privacyExclusions: [...settings.liveCapture.privacyExclusions, val],
      },
    });
    setNewExclusion('');
  };

  const removeExclusion = (idx: number) => {
    updateSettings({
      ...settings,
      liveCapture: {
        ...settings.liveCapture,
        privacyExclusions: settings.liveCapture.privacyExclusions.filter((_, i) => i !== idx),
      },
    });
  };

  const handleStartMonitoring = () => {
    if (!settings.privacy.screenMonitoringPermitted) {
      pushToast({
        title: 'Permission Required',
        message: 'Enable Screen Monitoring Permission before activating simulated Live Intelligence.',
        category: 'System health',
        priority: 'normal',
      });
      return;
    }
    if (captureMode === 'Off') setCaptureMode('Live Intelligence');
    setCaptureStatus('Active');
  };

  const constellationNodes = [
    {
      id: 'quest',
      label: 'WoW Forever · Westfall',
      sub: 'Step 14/29 Auto-Tracking',
      pos: 'top-4 left-4',
      section: 'gaming' as const,
    },
    {
      id: 'hardware',
      label: `CPU ${metrics.cpuPercent}% · GPU ${metrics.gpuPercent}%`,
      sub: `${metrics.cpuTempC}°C / ${metrics.gpuTempC}°C`,
      pos: 'top-4 right-4',
      section: 'computer' as const,
    },
    {
      id: 'ocr',
      label: 'Visual Diff + RapidOCR',
      sub: settings.liveCapture.ocrEnabled ? 'Internal Extractor Active' : 'Paused',
      pos: 'bottom-4 left-4',
      section: 'live-intelligence' as const,
    },
    {
      id: 'qwen',
      label: `Qwen Advisor: ${aiAdvisorState}`,
      sub: `${aiRequestCount} exception requests`,
      pos: 'bottom-4 right-4',
      section: 'assistant' as const,
    },
  ];

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Live Screen Intelligence"
        subtitle="Continuous adaptive observation: Live Screen Capture, Visual Change Detection, RapidOCR (internal), Local Quest DB, and Qwen Vision & Reasoning."
        simulated
        actions={
          <StatusLabel
            tone={liveIntelligenceState === 'Active' ? 'success' : liveIntelligenceState === 'Paused' ? 'warning' : 'error'}
            label={`Live Intelligence: ${liveIntelligenceState} (Simulated)`}
          />
        }
      />

      {/* 4-Column Synchronized Pipeline Summary Strip */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="matte-card p-4">
          <p className="label-micro">Live Intelligence</p>
          <p className={`mt-1.5 metric-display text-[22px] font-semibold ${liveIntelligenceState === 'Active' ? 'text-[#22C55E]' : liveIntelligenceState === 'Paused' ? 'text-[#F59E0B]' : 'text-[#EF4444]'}`}>
            {liveIntelligenceState}
          </p>
          <p className="mt-1 text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
            {liveIntelligenceState === 'Active' ? `${settings.liveCapture.captureFps} FPS Adaptive (Sim)` : 'Idle (Sim)'}
          </p>
        </div>
        <div className="matte-card p-4">
          <p className="label-micro">Game Detection</p>
          <p className="mt-1.5 metric-display text-[22px] font-semibold text-[var(--sentinel-text)]">
            {gameDetectionState}
          </p>
          <p className="mt-1 text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)] truncate">
            {selectedApp}
          </p>
        </div>
        <div className="matte-card p-4">
          <p className="label-micro">Guide Engine</p>
          <p className="mt-1.5 metric-display text-[22px] font-semibold text-[var(--sentinel-accent)]">
            {guideEngineState}
          </p>
          <p className="mt-1 text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
            Latency {liveIntelligenceState === 'Active' ? `${guideUpdateLatencyMs} ms` : '—'} (Sim)
          </p>
        </div>
        <div className="matte-card p-4">
          <p className="label-micro">AI Advisor (Qwen)</p>
          <p className="mt-1.5 metric-display text-[22px] font-semibold text-[var(--sentinel-text)]">
            {aiAdvisorState}
          </p>
          <p className="mt-1 text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
            {processingState} · {aiRequestCount} req · RAM Only
          </p>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Interactive Live Context Constellation & Controls */}
        <div className="lg:col-span-7 space-y-4">
          {/* Interactive Live Context Constellation Centerpiece */}
          <section
            className="matte-card overflow-hidden"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(212, 175, 55, 0.08) 0%, rgba(19, 27, 46, 1) 68%)',
            }}
          >
            <div className="px-5 py-3.5 border-b border-[var(--sentinel-border)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--sentinel-accent)]" />
                <span className="font-display text-[14px] font-semibold text-[var(--sentinel-text)]">
                  Live Context Constellation (RAM-Only Buffer)
                </span>
              </div>
              <span className="text-[11px] font-mono-tabular text-[#22C55E] inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Privacy: RAM Only
              </span>
            </div>

            <div className="relative h-64 sm:h-72 flex items-center justify-center overflow-hidden">
              <svg viewBox="0 0 640 280" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
                <defs>
                  <radialGradient id="constGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="320" cy="140" r="110" fill="url(#constGlow)" />
                <g stroke="var(--sentinel-accent)" strokeOpacity="0.24" strokeWidth="1.2" strokeDasharray="3 4">
                  <line x1="320" y1="140" x2="115" y2="52" />
                  <line x1="320" y1="140" x2="525" y2="52" />
                  <line x1="320" y1="140" x2="115" y2="228" />
                  <line x1="320" y1="140" x2="525" y2="228" />
                </g>
                <g fill="var(--sentinel-accent)" fillOpacity="0.75">
                  <circle cx="115" cy="52" r="3" />
                  <circle cx="525" cy="52" r="3" />
                  <circle cx="115" cy="228" r="3" />
                  <circle cx="525" cy="228" r="3" />
                </g>
              </svg>

              {constellationNodes.map((node) => {
                const selected = activeNode === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => {
                      setActiveNode(node.id);
                      if (node.section !== 'live-intelligence') setActiveSection(node.section);
                    }}
                    className={`absolute ${node.pos} max-w-[190px] sm:max-w-[220px] px-3 py-2 rounded-xl border text-left transition-all backdrop-blur-sm ${
                      selected
                        ? 'border-[var(--sentinel-accent)]/55 bg-[#182236]/95 shadow-lg'
                        : 'border-[var(--sentinel-border)] bg-[#0B1120]/85 hover:border-[var(--sentinel-border-strong)]'
                    }`}
                  >
                    <p className="text-[11.5px] font-semibold text-[var(--sentinel-text)] truncate">{node.label}</p>
                    <p className="text-[10px] font-mono-tabular text-[var(--sentinel-accent)] truncate">{node.sub}</p>
                  </button>
                );
              })}

              {/* Central Observation Core */}
              <div className="relative w-28 h-28 flex items-center justify-center">
                <span className="sentinel-orb-ring-cw absolute inset-0 rounded-full border border-[var(--sentinel-accent)]/35 border-t-[var(--sentinel-accent)]" />
                <span className="sentinel-orb-ring-ccw absolute inset-2.5 rounded-full border border-[var(--sentinel-accent)]/20 border-b-[var(--sentinel-accent)]/80 border-dashed" />
                <div className="w-16 h-16 rounded-full border border-white/10 bg-[#0B1120] flex flex-col items-center justify-center text-center shadow-inner">
                  <span className="text-[10px] font-mono-tabular font-semibold text-[var(--sentinel-accent)]">
                    {liveIntelligenceState === 'Active' ? `${settings.liveCapture.captureFps} FPS` : liveIntelligenceState}
                  </span>
                  <span className="text-[9px] text-[var(--sentinel-text-muted)]">RAM Buffer</span>
                </div>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-[var(--sentinel-border)] bg-[#0B1120]/40 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
              <span>1. Live Screen Capture</span>
              <span>2. Visual Change Diff</span>
              <span>3. RapidOCR (Internal)</span>
              <span>4. Local Quest DB + Qwen</span>
            </div>
          </section>

          {/* Observation Mode & Capture Controls */}
          <section className="matte-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[14px] font-semibold text-[var(--sentinel-text)]">
                  Observation Mode & Capture Scope
                </h2>
                <p className="text-[12px] text-[var(--sentinel-text-muted)]">
                  Continuous adaptive observation — no manual screenshots required.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0B1120]/60 border border-[var(--sentinel-border)]">
                {CAPTURE_MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCaptureMode(m)}
                    className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium transition-colors ${
                      captureMode === m
                        ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)]'
                        : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
              <label className="block space-y-1.5">
                <span className="label-micro">Selected Monitor</span>
                <select
                  value={selectedMonitor}
                  onChange={(e) => setSelectedMonitor(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/60 text-[var(--sentinel-text)]"
                >
                  <option value="Display 1 (1920×1080 Primary)">Display 1 (1920×1080 Primary)</option>
                  <option value="Display 2 (1366×768 Secondary)">Display 2 (1366×768 Secondary)</option>
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="label-micro">Application Scope</span>
                <select
                  value={selectedApp}
                  onChange={(e) => setSelectedApp(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/60 text-[var(--sentinel-text)]"
                >
                  <option value="World of Warcraft: Forever">World of Warcraft: Forever (WowForever.exe)</option>
                  <option value="Visual Studio Code">Visual Studio Code (SENTINEL-SIX-FIX)</option>
                  <option value="Active Window Only">Active Foreground Window Only</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleStartMonitoring}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[12px] font-semibold hover:bg-[var(--sentinel-accent-bright)]"
              >
                <Play className="w-3.5 h-3.5" /> Start Monitoring
              </button>
              <button
                type="button"
                onClick={() => setCaptureStatus('Paused')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[12px] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
              >
                <Pause className="w-3.5 h-3.5" /> Pause
              </button>
              <button
                type="button"
                onClick={() => setCaptureStatus('Idle')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[12px] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
              >
                <Square className="w-3.5 h-3.5" /> Stop
              </button>
              <button
                type="button"
                onClick={() =>
                  requestInternetResearch({
                    query: `${selectedApp} troubleshooting and guide reference`,
                    mode: 'Web Search',
                    originModule: 'live-intelligence',
                  })
                }
                title="Sends anonymized text query only — screenshots and OCR frames are never uploaded"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[12px] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
              >
                <Globe className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Research Topic (Text Only)
              </button>
            </div>
          </section>
        </div>

        {/* Right: Synchronized 9-Indicator Telemetry + Permissions & Exclusions */}
        <div className="lg:col-span-5 space-y-4">
          <section className="matte-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="label-micro">Live Observation Telemetry (Simulated)</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAiAdvisorState('Analyzing');
                    incrementAiRequestCount();
                    window.setTimeout(() => setAiAdvisorState('Advising'), 400);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[11px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-accent)]"
                >
                  Simulate Qwen Exception
                </button>
                {aiAdvisorState !== 'Standby' && (
                  <button
                    type="button"
                    onClick={() => setAiAdvisorState('Standby')}
                    className="px-2.5 py-1 rounded-lg border border-[var(--sentinel-accent)]/40 bg-[var(--sentinel-accent-soft)] text-[11px] text-[var(--sentinel-accent)]"
                  >
                    Return Standby
                  </button>
                )}
              </div>
            </div>

            <div className="divide-y divide-[var(--sentinel-border)] text-[12px]">
              {[
                ['Live Intelligence', `${liveIntelligenceState} (Simulated)`],
                ['Game Detection', `${gameDetectionState} (${selectedApp} · Sim)`],
                ['Guide Engine', `${guideEngineState} (Automatic · Sim)`],
                ['AI Advisor (Qwen)', `${aiAdvisorState} (${aiAdvisorState === 'Standby' ? 'Standby' : 'Exception'} · Sim)`],
                ['Processing', `${processingState} (Sim)`],
                ['Privacy', 'RAM Only (No screenshots saved)'],
                ['Capture FPS', `${liveIntelligenceState === 'Active' ? settings.liveCapture.captureFps : 0} FPS (Sim)`],
                ['Guide Update Latency', liveIntelligenceState === 'Active' ? `${guideUpdateLatencyMs} ms (Sim)` : '—'],
                ['AI Request Counter', `${aiRequestCount} requests (Zero idle calls)`],
                ['Internal RapidOCR', settings.liveCapture.ocrEnabled ? 'Active (Internal Component)' : 'Disabled'],
              ].map(([k, v]) => (
                <div key={k} className="py-2 flex justify-between gap-4">
                  <span className="text-[var(--sentinel-text-muted)]">{k}</span>
                  <span className="font-mono-tabular text-[var(--sentinel-text)] text-right">{v}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="matte-card p-5 space-y-4 text-[12px]">
            <h3 className="label-micro">Permissions & Privacy Exclusions</h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-[var(--sentinel-text)] font-medium">
                  <Eye className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Screen Monitoring Permission
                </span>
                <ToggleSwitch
                  checked={settings.privacy.screenMonitoringPermitted}
                  onChange={(v) => {
                    updateSettings({ ...settings, privacy: { ...settings.privacy, screenMonitoringPermitted: v } });
                    if (!v) setCaptureStatus('Permission Required');
                  }}
                  label="Screen monitoring permission"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--sentinel-border)]">
                <span className="inline-flex items-center gap-2 text-[var(--sentinel-text)] font-medium">
                  <Lock className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> External AI Upload Permission
                </span>
                <ToggleSwitch
                  checked={settings.privacy.externalAiUploadPermitted}
                  onChange={(v) =>
                    updateSettings({ ...settings, privacy: { ...settings.privacy, externalAiUploadPermitted: v } })
                  }
                  label="External AI upload permission"
                />
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--sentinel-border)]">
              <p className="label-micro">Privacy Exclusion List (Never Captured)</p>
              <div className="divide-y divide-[var(--sentinel-border)] rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/50">
                {settings.liveCapture.privacyExclusions.map((ex, i) => (
                  <div
                    key={`${ex}-${i}`}
                    className="flex items-center justify-between px-3 py-2"
                  >
                    <span className="text-[var(--sentinel-text)]">{ex}</span>
                    <button
                      type="button"
                      onClick={() => removeExclusion(i)}
                      aria-label={`Remove ${ex}`}
                      className="p-1 text-[var(--sentinel-text-muted)] hover:text-[#EF4444] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newExclusion}
                  onChange={(e) => setNewExclusion(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addExclusion()}
                  placeholder="Exclude app or window title…"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/60 text-[12px] text-[var(--sentinel-text)] focus:outline-none focus:border-[var(--sentinel-accent)]"
                />
                <button
                  type="button"
                  onClick={addExclusion}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[12px] font-medium hover:border-[var(--sentinel-accent)]"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
