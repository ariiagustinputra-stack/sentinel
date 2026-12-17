import React, { useState } from 'react';
import {
  ArrowUpRight,
  Cpu,
  Focus,
  FolderKanban,
  Gamepad2,
  Mic,
  Music,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useSentinel } from '../context/SentinelContext';
import { MOCK_STORAGE_DRIVES } from '../data/mockData';
import { UsageBar } from '../components/shared/Charts';
import { MetricCard, StatusLabel } from '../components/shared/UiPrimitives';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export const OverviewModule: React.FC = () => {
  const {
    metrics,
    monitoringPaused,
    toggleMonitoring,
    gamingMode,
    setGamingMode,
    focusMode,
    setFocusMode,
    isPlaying,
    togglePlay,
    tracks,
    currentTrackId,
    projects,
    guides,
    activeGuideId,
    captureMode,
    liveIntelligenceState,
    gameDetectionState,
    guideEngineState,
    aiAdvisorState,
    processingState,
    guideUpdateLatencyMs,
    aiRequestCount,
    setActiveSection,
    setTrayStatus,
    setFloatingVoice,
    setQueuedAssistantPrompt,
    pushToast,
    settings,
  } = useSentinel();

  const [quickPrompt, setQuickPrompt] = useState('');
  const currentTrack = tracks.find((t) => t.id === currentTrackId) ?? tracks[0];
  const activeProjects = projects.filter((p) => p.status === 'Active');
  const activeGuide = guides.find((g) => g.id === activeGuideId) ?? guides[0];
  const guidePct = Math.round((activeGuide.completedSteps / activeGuide.totalSteps) * 100);

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickPrompt.trim();
    if (!trimmed) {
      setActiveSection('assistant');
      return;
    }
    setQueuedAssistantPrompt(trimmed);
    setQuickPrompt('');
    setActiveSection('assistant');
  };

  const traceEntries = [
    {
      time: '13:05',
      title: 'Westfall Step 14 ↔ Deadmines prep ready',
      detail: 'Local Quest DB + RapidOCR monitoring active with zero idle Qwen calls.',
      tone: 'bg-[var(--sentinel-accent)]',
      section: 'gaming' as const,
    },
    {
      time: '13:08',
      title: 'GTX 1650M shader cache advisory pending approval',
      detail: 'Inspect Windows diagnostic evidence in Computer Management.',
      tone: 'bg-[#F59E0B]',
      section: 'computer' as const,
    },
    {
      time: '13:12',
      title: 'Codex Checkpoint #42 verified clean',
      detail: 'All frontend adapters aligned on D:\\proyek\\SENTINEL-SIX-FIX.',
      tone: 'bg-[#22C55E]',
      section: 'productivity' as const,
    },
    {
      time: '13:19',
      title: 'Multi-source web verification ready',
      detail: 'Checks local Smart Memory first; untrusted web text strictly isolated.',
      tone: 'bg-[#38BDF8]',
      section: 'internet-intelligence' as const,
    },
  ];

  return (
    <div className="space-y-4">
      {/* 1. Editorial Greeting & Quick Command Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-1">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="label-micro">
              {gamingMode ? 'Gaming Active · Live Intelligence' : 'Desktop Companion · Live Intelligence'}
            </span>
            <StatusLabel
              tone={monitoringPaused ? 'warning' : 'success'}
              label={monitoringPaused ? 'Paused (Simulated)' : 'Online (Simulated)'}
            />
          </div>
          <h1 className="mt-1 font-display text-[22px] font-semibold tracking-[-0.02em] text-[var(--sentinel-text)]">
            {getGreeting()} — SENTINEL Command Center
          </h1>
          <p className="mt-0.5 text-[12.5px] font-mono-tabular text-[var(--sentinel-text-muted)] truncate">
            Active: {metrics.activeApp} ·{' '}
            {captureMode === 'Off' || liveIntelligenceState === 'Offline'
              ? 'Live Intelligence Offline'
              : liveIntelligenceState === 'Paused'
              ? 'Live Intelligence Paused'
              : `Live Intelligence (${settings.liveCapture.captureFps} FPS)`}{' '}
            · {settings.performance.profile}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = !gamingMode;
              setGamingMode(next);
              setTrayStatus(next ? 'Gaming' : 'Monitoring');
              setActiveSection('gaming');
            }}
            className={`h-8 px-3 rounded-xl border text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors ${
              gamingMode
                ? 'border-[var(--sentinel-accent)]/40 bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                : 'border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>Gaming</span>
          </button>
          <button
            type="button"
            onClick={togglePlay}
            className={`h-8 px-3 rounded-xl border text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors ${
              isPlaying
                ? 'border-[var(--sentinel-accent)]/40 bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                : 'border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Music className="w-3.5 h-3.5" />}
            <span>Audio</span>
          </button>
          <button
            type="button"
            onClick={() => setFocusMode(!focusMode)}
            className={`h-8 px-3 rounded-xl border text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors ${
              focusMode
                ? 'border-[var(--sentinel-accent)]/40 bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                : 'border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
            }`}
          >
            <Focus className="w-3.5 h-3.5" />
            <span>Focus</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('computer')}
            title="System Diagnostics"
            aria-label="Open System Diagnostics"
            className="h-8 w-8 rounded-xl border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] inline-flex items-center justify-center transition-colors"
          >
            <Wrench className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={toggleMonitoring}
            title={monitoringPaused ? 'Resume Monitoring' : 'Pause Monitoring'}
            aria-label={monitoringPaused ? 'Resume Monitoring' : 'Pause Monitoring'}
            className="h-8 w-8 rounded-xl border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] inline-flex items-center justify-center transition-colors"
          >
            {monitoringPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. 4-Column Hardware & Telemetry Strip (Halcyon / meely style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="CPU Utilization"
          value={`${metrics.cpuPercent}%`}
          meta={`${metrics.cpuTempC}°C`}
          sparkline={metrics.history.cpu}
          color="#38BDF8"
          onClick={() => setActiveSection('computer')}
        />
        <MetricCard
          label="GPU Utilization"
          value={`${metrics.gpuPercent}%`}
          meta={`${metrics.gpuTempC}°C · ${metrics.fps ?? '—'} FPS`}
          sparkline={metrics.history.gpu}
          color="var(--sentinel-accent)"
          onClick={() => setActiveSection('computer')}
        />
        <MetricCard
          label="System Memory"
          value={`${metrics.ramUsedGb}`}
          unit={`/ ${metrics.ramTotalGb} GB`}
          meta="RAM Only"
          sparkline={[44, 46, 45, 47, 46, 48, 46, 47, 46, 47]}
          color="#8AB8F0"
          onClick={() => setActiveSection('live-intelligence')}
        />
        <MetricCard
          label="Storage Health"
          value={`${MOCK_STORAGE_DRIVES[0].healthPercent}%`}
          meta={`C: ${MOCK_STORAGE_DRIVES[0].healthPercent}% · D: ${MOCK_STORAGE_DRIVES[1].healthPercent}%`}
          sparkline={[96, 96, 96, 96, 96, 96]}
          color="#22C55E"
          toneClass="text-[#22C55E]"
          onClick={() => setActiveSection('computer')}
        />
      </div>

      {/* 3. Main Split Grid: Hero AI Session Card + Reasoning Trace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Primary Feature Card + Projects & Quick Ask */}
        <div className="lg:col-span-7 space-y-4">
          {/* Hero Feature Card: Active Gaming & Live Intelligence (meely aesthetic) */}
          <section
            className="matte-card overflow-hidden relative"
            style={{
              background:
                'radial-gradient(120% 90% at 15% 0%, rgba(212, 175, 55, 0.11) 0%, rgba(19, 27, 46, 1) 55%)',
            }}
          >
            <div className="px-5 py-3.5 border-b border-[var(--sentinel-border)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="label-micro text-[var(--sentinel-accent)]">
                  Active Session · Live Intelligence
                </span>
                <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
                  {activeGuide.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('gaming')}
                className="text-[11.5px] font-medium text-[var(--sentinel-accent)] hover:underline inline-flex items-center gap-1"
              >
                Open Polestar <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 flex flex-col sm:flex-row items-center gap-6">
              {/* Interactive AI Core Orb */}
              <button
                type="button"
                onClick={() => setActiveSection('live-intelligence')}
                title="Open Live Screen Intelligence"
                aria-label="Open Live Screen Intelligence"
                className="relative w-28 h-28 shrink-0 flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[var(--sentinel-accent)]"
              >
                <span className="sentinel-orb-ring-cw absolute inset-0 rounded-full border border-[var(--sentinel-accent)]/35 border-t-[var(--sentinel-accent)]" />
                <span className="sentinel-orb-ring-ccw absolute inset-2.5 rounded-full border border-[var(--sentinel-accent)]/20 border-b-[var(--sentinel-accent)]/75 border-dashed" />
                <span className="absolute inset-5 rounded-full border border-[var(--sentinel-border-strong)] bg-[#0B1120]" />
                <span
                  className="sentinel-orb-core w-10 h-10 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle at 38% 35%, var(--sentinel-accent-bright), var(--sentinel-accent) 52%, rgba(212, 175, 55, 0.08) 80%, transparent 100%)',
                  }}
                />
              </button>

              {/* Editorial Hero Metrics */}
              <div className="flex-1 min-w-0 w-full space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="label-micro">Guide Sync</p>
                    <p className="mt-1 metric-display text-[30px] font-semibold text-[var(--sentinel-text)] leading-none">
                      {guidePct}%
                    </p>
                    <p className="mt-1.5 text-[11.5px] font-mono-tabular text-[var(--sentinel-accent)]">
                      Step {activeGuide.completedSteps}/{activeGuide.totalSteps} · {activeGuide.zone}
                    </p>
                  </div>
                  <div>
                    <p className="label-micro">Update Latency</p>
                    <p className="mt-1 metric-display text-[30px] font-semibold text-[var(--sentinel-text)] leading-none">
                      {liveIntelligenceState === 'Active' ? `${guideUpdateLatencyMs}ms` : '—'}
                    </p>
                    <p className="mt-1.5 text-[11.5px] font-mono-tabular text-[#22C55E]">
                      {liveIntelligenceState === 'Active'
                        ? `${settings.liveCapture.captureFps} FPS · RAM Only`
                        : `${liveIntelligenceState} (Sim)`}
                    </p>
                  </div>
                </div>

                <p className="text-[12px] text-[var(--sentinel-text-muted)] leading-relaxed">
                  Continuous adaptive screen observation tracking <span className="text-[var(--sentinel-text)] font-medium">{activeGuide.zone}</span> via Visual Change Detection + RapidOCR + Local Quest DB.
                </p>
              </div>
            </div>

            {/* Compact Unboxed 5-Metric Strip */}
            <div className="px-5 py-3 border-t border-[var(--sentinel-border)] bg-[#0B1120]/35 grid grid-cols-2 sm:grid-cols-5 gap-3 text-[11px]">
              <div>
                <p className="label-micro">Live Intel</p>
                <p className="mt-0.5 font-mono-tabular font-semibold text-[#22C55E]">{liveIntelligenceState} (Sim)</p>
              </div>
              <div>
                <p className="label-micro">Game Detect</p>
                <p className="mt-0.5 font-mono-tabular font-medium text-[var(--sentinel-text)]">{gameDetectionState}</p>
              </div>
              <div>
                <p className="label-micro">Guide Engine</p>
                <p className="mt-0.5 font-mono-tabular font-medium text-[var(--sentinel-text)]">{guideEngineState}</p>
              </div>
              <div>
                <p className="label-micro">Qwen Advisor</p>
                <p className="mt-0.5 font-mono-tabular font-medium text-[var(--sentinel-accent)]">{aiAdvisorState}</p>
              </div>
              <div>
                <p className="label-micro">Processing</p>
                <p className="mt-0.5 font-mono-tabular font-medium text-[var(--sentinel-text)]">{processingState}</p>
              </div>
            </div>
          </section>

          {/* Drive D: Projects & Quick Ask Matte Card */}
          <section className="matte-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-[var(--sentinel-accent)]" />
                <h2 className="font-display text-[14px] font-semibold text-[var(--sentinel-text)]">
                  Projects on Drive D:
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('productivity')}
                className="text-[11.5px] font-medium text-[var(--sentinel-accent)] hover:underline"
              >
                Open Workspace
              </button>
            </div>

            <div className="divide-y divide-[var(--sentinel-border)]">
              {activeProjects.map((prj) => (
                <button
                  key={prj.id}
                  type="button"
                  onClick={() => setActiveSection('productivity')}
                  className="w-full py-3 first:pt-0 text-left hover:opacity-90 transition-opacity space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[var(--sentinel-text)] truncate">{prj.name}</p>
                      <p className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)] truncate">
                        {prj.path}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-[12.5px] font-semibold text-[var(--sentinel-accent)] shrink-0">
                      {prj.progress}%
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <UsageBar value={prj.progress} height={4} />
                    </div>
                    <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)] shrink-0">
                      {prj.tasks.length} tasks
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-[var(--sentinel-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <form
                onSubmit={handleQuickAsk}
                className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--sentinel-border-strong)] bg-[#0B1120]/60"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--sentinel-accent)] shrink-0" />
                <input
                  type="text"
                  value={quickPrompt}
                  onChange={(e) => setQuickPrompt(e.target.value)}
                  placeholder="Ask SENTINEL anything or launch AI Assistant…"
                  className="flex-1 min-w-0 bg-transparent text-[12.5px] text-[var(--sentinel-text)] placeholder:text-[var(--sentinel-text-subtle)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setFloatingVoice((v) => ({ ...v, visible: true }))}
                  aria-label="Voice Assistant"
                  className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-accent)]"
                >
                  <Mic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="submit"
                  aria-label="Send prompt to AI Assistant"
                  className="w-7 h-7 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] flex items-center justify-center shrink-0 hover:bg-[var(--sentinel-accent-bright)]"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  setActiveSection('productivity');
                  pushToast({
                    title: 'Codex Workspace',
                    message: 'Open Productivity to inspect checkpoints or add project tasks.',
                    category: 'Codex availability',
                    priority: 'low',
                  });
                }}
                className="h-9 px-3 rounded-xl border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)] inline-flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> New Task
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Telemetry Summary + Chronological Reasoning Trace */}
        <div className="lg:col-span-5 space-y-4">
          {/* AI Advisor & Media Snapshot Card */}
          <section className="matte-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="label-micro">AI Advisor & Pipeline Telemetry</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#22C55E]">
                <ShieldCheck className="w-3.5 h-3.5" /> Local-First
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1">
              <div>
                <p className="label-micro">AI Requests</p>
                <p className="mt-1 metric-display text-[22px] font-semibold text-[var(--sentinel-text)]">
                  {aiRequestCount}
                </p>
                <p className="text-[11px] text-[var(--sentinel-text-muted)]">Zero idle calls</p>
              </div>
              <div>
                <p className="label-micro">Rate Cap</p>
                <p className="mt-1 metric-display text-[22px] font-semibold text-[var(--sentinel-accent)]">
                  {settings.aiUsage.requestsPerMinute}
                </p>
                <p className="text-[11px] text-[var(--sentinel-text-muted)]">req / min</p>
              </div>
              <div>
                <p className="label-micro">Uptime</p>
                <p className="mt-1 metric-display text-[22px] font-semibold text-[var(--sentinel-text)]">
                  {metrics.uptime.split(' ')[0]}
                </p>
                <p className="text-[11px] text-[var(--sentinel-text-muted)]">Session active</p>
              </div>
            </div>

            {/* Now Playing mini summary row (HOMESYNC inspired) */}
            <button
              type="button"
              onClick={() => setActiveSection('entertainment')}
              className="w-full pt-3 border-t border-[var(--sentinel-border)] flex items-center justify-between gap-3 text-left hover:opacity-90"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-lg border border-white/10 shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: currentTrack.artworkTone }}
                >
                  <Music className="w-4 h-4 text-[var(--sentinel-accent)]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium text-[var(--sentinel-text)] truncate">
                    {currentTrack.title}
                  </p>
                  <p className="text-[11px] text-[var(--sentinel-text-muted)] truncate">
                    {currentTrack.artist} · {isPlaying ? 'Playing' : 'Paused'}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono-tabular text-[var(--sentinel-accent)] shrink-0">
                {currentTrack.format}
              </span>
            </button>
          </section>

          {/* Reasoning & Event Trace Chronological Timeline (meely inspired) */}
          <section className="matte-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[var(--sentinel-accent)]" />
                <h2 className="font-display text-[14px] font-semibold text-[var(--sentinel-text)]">
                  Reasoning & Event Trace
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('history')}
                className="text-[11.5px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-accent)]"
              >
                Full Log
              </button>
            </div>

            <div className="space-y-3.5 relative">
              {traceEntries.map((item, idx) => (
                <button
                  key={item.time}
                  type="button"
                  onClick={() => setActiveSection(item.section)}
                  className="w-full flex items-start gap-3 text-left group"
                >
                  <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-subtle)] w-10 pt-0.5 shrink-0">
                    {item.time}
                  </span>
                  <div className="relative flex flex-col items-center pt-1.5 shrink-0">
                    <span className={`w-2 h-2 rounded-full ${item.tone}`} />
                    {idx < traceEntries.length - 1 && (
                      <span className="w-px h-8 bg-[var(--sentinel-border-strong)] mt-1" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 pb-1">
                    <p className="text-[12.5px] font-medium text-[var(--sentinel-text)] group-hover:text-[var(--sentinel-accent)] transition-colors truncate">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[var(--sentinel-text-muted)] leading-snug">
                      {item.detail}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
