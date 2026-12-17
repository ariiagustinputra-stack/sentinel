import React from 'react';
import {
  Activity,
  Bot,
  Cpu,
  ExternalLink,
  Eye,
  Focus,
  Gamepad2,
  HardDrive,
  Music,
  Pause,
  Play,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useSentinel } from '../context/SentinelContext';
import { MOCK_STORAGE_DRIVES } from '../data/mockData';
import { SparklineChart, UsageBar } from '../components/shared/Charts';
import { Panel, SectionHeader, StatusLabel } from '../components/shared/UiPrimitives';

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
    notifications,
    captureMode,
    captureStatus,
    setActiveSection,
    setTrayStatus,
    pushToast,
    settings,
  } = useSentinel();

  const currentTrack = tracks.find((t) => t.id === currentTrackId) ?? tracks[0];
  const activeProjects = projects.filter((p) => p.status === 'Active');
  const recentNotifications = notifications.slice(0, 3);

  const quickActions = [
    {
      label: 'Ask Sentinel',
      icon: Bot,
      onClick: () => setActiveSection('assistant'),
    },
    {
      label: gamingMode ? 'Gaming Mode: On' : 'Start Gaming Mode',
      icon: Gamepad2,
      active: gamingMode,
      onClick: () => {
        const next = !gamingMode;
        setGamingMode(next);
        setTrayStatus(next ? 'Gaming' : 'Monitoring');
        setActiveSection('gaming');
      },
    },
    {
      label: 'Entertainment Mode',
      icon: Music,
      onClick: () => setActiveSection('entertainment'),
    },
    {
      label: 'System Diagnostics',
      icon: Wrench,
      onClick: () => setActiveSection('computer'),
    },
    {
      label: monitoringPaused ? 'Resume Monitoring' : 'Pause Monitoring',
      icon: monitoringPaused ? Play : Pause,
      active: monitoringPaused,
      onClick: toggleMonitoring,
    },
    {
      label: 'Open Codex',
      icon: ExternalLink,
      onClick: () => {
        setActiveSection('productivity');
        pushToast({
          title: 'Codex Workspace',
          message: 'Opened Productivity workspace. Native Codex launcher requires desktop host.',
          category: 'Codex availability',
          priority: 'low',
        });
      },
    },
    {
      label: isPlaying ? 'Pause Music' : 'Play Music',
      icon: isPlaying ? Pause : Play,
      active: isPlaying,
      onClick: togglePlay,
    },
    {
      label: focusMode ? 'Focus Mode: On' : 'Enable Focus Mode',
      icon: Focus,
      active: focusMode,
      onClick: () => setFocusMode(!focusMode),
    },
  ];

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Overview Command Center"
        subtitle="Your Computer. Your Games. Your Entertainment. One Intelligence."
        simulated
        actions={
          <StatusLabel
            tone={monitoringPaused ? 'warning' : 'success'}
            label={monitoringPaused ? 'Monitoring Paused' : 'SENTINEL Online (Prototype)'}
          />
        }
      />

      {/* Quick Actions Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {quickActions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.label}
              type="button"
              onClick={act.onClick}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
                act.active
                  ? 'border-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                  : 'border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[var(--sentinel-text)] hover:border-[var(--sentinel-border-strong)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{act.label}</span>
            </button>
          );
        })}
      </div>

      {/* Primary Session & Hardware Telemetry Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <Panel className="p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[var(--sentinel-text-muted)]">
            <span>CPU Utilization</span>
            <span className="font-mono-tabular text-[var(--sentinel-text)]">{metrics.cpuTempC}°C</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-display text-2xl font-semibold font-mono-tabular text-[var(--sentinel-text)]">
              {metrics.cpuPercent}%
            </span>
            <span className="text-[11px] text-[var(--sentinel-text-muted)] truncate max-w-[140px]">
              Ryzen 5 5600GT
            </span>
          </div>
          <SparklineChart values={metrics.history.cpu} color="var(--sentinel-accent)" height={40} label="CPU history" />
        </Panel>

        <Panel className="p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[var(--sentinel-text-muted)]">
            <span>GPU Utilization</span>
            <span className="font-mono-tabular text-[var(--sentinel-text)]">{metrics.gpuTempC}°C</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-display text-2xl font-semibold font-mono-tabular text-[var(--sentinel-text)]">
              {metrics.gpuPercent}%
            </span>
            <span className="text-[11px] text-[var(--sentinel-text-muted)] truncate max-w-[140px]">
              GTX 1650M · {metrics.fps ? `${metrics.fps} FPS` : 'Idle'}
            </span>
          </div>
          <SparklineChart values={metrics.history.gpu} color="#38BDF8" height={40} label="GPU history" />
        </Panel>

        <Panel className="p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[var(--sentinel-text-muted)]">
            <span>Memory & Storage</span>
            <span className="font-mono-tabular text-[#22C55E]">Healthy</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-display text-2xl font-semibold font-mono-tabular text-[var(--sentinel-text)]">
              {metrics.ramUsedGb} / {metrics.ramTotalGb} GB
            </span>
            <span className="text-[11px] text-[var(--sentinel-text-muted)]">
              {Math.round((metrics.ramUsedGb / metrics.ramTotalGb) * 100)}%
            </span>
          </div>
          <UsageBar value={metrics.ramUsedGb} max={metrics.ramTotalGb} color="var(--sentinel-accent)" />
          <div className="pt-1 flex items-center justify-between text-[11px] text-[var(--sentinel-text-muted)] font-mono-tabular">
            <span>C: {MOCK_STORAGE_DRIVES[0].healthPercent}%</span>
            <span>D: {MOCK_STORAGE_DRIVES[1].healthPercent}%</span>
            <span>Net {metrics.networkDownMbps} Mbps</span>
          </div>
        </Panel>

        <Panel className="p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[var(--sentinel-text-muted)]">
            <span>Qwen & AI Budget</span>
            <span className="font-mono-tabular text-[var(--sentinel-accent)]">{settings.aiUsage.requestsPerMinute} req/min</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-display text-2xl font-semibold text-[var(--sentinel-text)]">
              Local-First
            </span>
            <span className="text-[11px] text-[var(--sentinel-text-muted)]">14% quota</span>
          </div>
          <UsageBar value={14} max={100} color="#22C55E" />
          <p className="pt-1 text-[11px] text-[var(--sentinel-text-muted)] truncate">
            {settings.aiProviders.activeProvider} · Exception-driven active
          </p>
        </Panel>
      </div>

      {/* Middle 2-Column Operational Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Columns: Activity, Intelligence Status & Proactive Recommendations */}
        <div className="lg:col-span-2 space-y-4">
          <Panel className="p-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--sentinel-border)]">
              <h2 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
                Current Session & Intelligence Pipeline
              </h2>
              <span className="text-xs font-mono-tabular text-[var(--sentinel-text-muted)]">
                Uptime {metrics.uptime}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-[var(--sentinel-border)]">
                <span className="text-[var(--sentinel-text-muted)]">Current Activity</span>
                <span className="font-medium text-[var(--sentinel-text)]">
                  {gamingMode ? 'Leveling in Westfall' : 'Desktop Workstation'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[var(--sentinel-border)]">
                <span className="text-[var(--sentinel-text-muted)]">Active Application</span>
                <span className="font-medium text-[var(--sentinel-text)] truncate max-w-[200px]">
                  {metrics.activeApp}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[var(--sentinel-border)]">
                <span className="text-[var(--sentinel-text-muted)]">Current Game</span>
                <span className="font-medium text-[var(--sentinel-accent)]">
                  {metrics.activeGame ?? 'None'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[var(--sentinel-border)]">
                <span className="text-[var(--sentinel-text-muted)]">Monitoring Mode</span>
                <span className="font-medium text-[var(--sentinel-text)]">
                  {monitoringPaused ? 'Paused' : `${settings.performance.profile} · ${captureMode}`}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[var(--sentinel-border)]">
                <span className="text-[var(--sentinel-text-muted)]">Live Capture</span>
                <span className="font-medium text-[var(--sentinel-text)]">{captureStatus}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[var(--sentinel-border)]">
                <span className="text-[var(--sentinel-text-muted)]">OCR / Vision Status</span>
                <span className="font-medium text-[var(--sentinel-text)]">
                  OCR Standby · Vision Exception-Only
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[var(--sentinel-text-muted)]">System Health Summary</span>
                <StatusLabel tone="success" label="Nominal · 0 disk errors" />
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[var(--sentinel-text-muted)]">Privacy Guard</span>
                <span className="inline-flex items-center gap-1 text-[var(--sentinel-text)]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" /> RAM-only · No capture active
                </span>
              </div>
            </div>
          </Panel>

          <Panel className="p-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--sentinel-border)]">
              <h2 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
                Proactive Recommendations
              </h2>
              <span className="text-[11px] text-[var(--sentinel-text-muted)]">Local heuristic queue</span>
            </div>
            <div className="divide-y divide-[var(--sentinel-border)]">
              <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-[var(--sentinel-text)]">
                    Complete "The People’s Militia (Part 2)" before queuing Deadmines
                  </p>
                  <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                    Polestar Local Engine · Saves 14 min travel detour in Westfall
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection('gaming')}
                  className="px-2.5 py-1 rounded border border-[var(--sentinel-border-strong)] text-xs text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)] shrink-0 self-start sm:self-center"
                >
                  Open Guide
                </button>
              </div>
              <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-[var(--sentinel-text)]">
                    Review GTX 1650M shader cache advisory on Drive C:
                  </p>
                  <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                    Windows Diagnostics · Requires explicit user approval
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection('computer')}
                  className="px-2.5 py-1 rounded border border-[var(--sentinel-border-strong)] text-xs text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)] shrink-0 self-start sm:self-center"
                >
                  Review
                </button>
              </div>
            </div>
          </Panel>
        </div>

        {/* Right Column: Music, Active Projects & Recent Notifications */}
        <div className="space-y-4">
          <Panel className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">Current Music</h2>
              <button
                type="button"
                onClick={() => setActiveSection('entertainment')}
                className="text-xs text-[var(--sentinel-accent)] hover:underline"
              >
                Open Player
              </button>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--sentinel-text)] truncate">{currentTrack.title}</p>
                <p className="text-[11px] text-[var(--sentinel-text-muted)] truncate">
                  {currentTrack.artist} · {currentTrack.format}
                </p>
              </div>
              <button
                type="button"
                onClick={togglePlay}
                className="px-3 py-1.5 rounded-md bg-[var(--sentinel-accent)] text-[#0B1120] text-xs font-semibold shrink-0"
              >
                {isPlaying ? 'Pause' : 'Play'}
              </button>
            </div>
          </Panel>

          <Panel className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">Active Projects</h2>
              <button
                type="button"
                onClick={() => setActiveSection('productivity')}
                className="text-xs text-[var(--sentinel-accent)] hover:underline"
              >
                Workspace
              </button>
            </div>
            <div className="space-y-3">
              {activeProjects.map((prj) => (
                <div key={prj.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--sentinel-text)] truncate">{prj.name}</span>
                    <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-muted)]">
                      {prj.progress}%
                    </span>
                  </div>
                  <UsageBar value={prj.progress} max={100} />
                  <p className="text-[11px] text-[var(--sentinel-text-muted)] truncate">{prj.path}</p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">Recent Notifications</h2>
              <span className="text-[11px] text-[var(--sentinel-text-muted)]">{recentNotifications.length} items</span>
            </div>
            <div className="divide-y divide-[var(--sentinel-border)]">
              {recentNotifications.map((n) => (
                <div key={n.id} className="py-2">
                  <p className="text-xs font-medium text-[var(--sentinel-text)]">{n.title}</p>
                  <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                    {n.category} · {n.timestamp}
                  </p>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {/* Hardware Target Footer Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[var(--sentinel-text-subtle)]">
        <span className="inline-flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5" /> {metrics.cpuName} · {metrics.gpuName} · {metrics.ramTotalGb} GB RAM
        </span>
        <span className="inline-flex items-center gap-3">
          <span className="inline-flex items-center gap-1"><HardDrive className="w-3.5 h-3.5" /> C: OS · D: Projects</span>
          <span className="inline-flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> Capture {captureStatus}</span>
          <span className="inline-flex items-center gap-1"><Activity className="w-3.5 h-3.5" /> Super Optimal Mode</span>
        </span>
      </div>
    </div>
  );
};
