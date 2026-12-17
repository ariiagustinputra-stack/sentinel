import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  FileWarning,
  Globe,
  HardDrive,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { mockWindowsDiagnostics } from '../adapters/mockAdapter';
import { useSentinel } from '../context/SentinelContext';
import {
  MOCK_DIAGNOSTIC_EVENTS,
  MOCK_PROCESSES,
  MOCK_STORAGE_DRIVES,
  MOCK_TROUBLESHOOTING_ISSUES,
} from '../data/mockData';
import type { TroubleshootingIssue } from '../types/sentinel';
import { SparklineChart, UsageBar } from '../components/shared/Charts';
import { MetricCard, SectionHeader, StatusLabel } from '../components/shared/UiPrimitives';

type ComputerTab =
  | 'System Overview'
  | 'Performance Monitor'
  | 'Storage Health'
  | 'Windows Diagnostics'
  | 'AI Troubleshooting';

const TABS: { id: ComputerTab; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'System Overview', icon: Cpu },
  { id: 'Performance Monitor', icon: Activity },
  { id: 'Storage Health', icon: HardDrive },
  { id: 'Windows Diagnostics', icon: FileWarning },
  { id: 'AI Troubleshooting', icon: Wrench },
];

const ThermalArcGauge: React.FC<{ tempC: number; label?: string }> = ({ tempC, label = 'Celsius' }) => {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.75;
  const arcLength = circumference * arcFraction;
  const pct = Math.max(0, Math.min(1, (tempC - 20) / 80));
  const fillLength = arcLength * pct;
  const color = tempC > 80 ? '#EF4444' : tempC > 72 ? '#F59E0B' : '#38BDF8';

  return (
    <div className="relative w-20 h-20 shrink-0 overflow-hidden flex items-center justify-center">
      <svg viewBox="0 0 88 88" className="w-full h-full -rotate-[225deg]" aria-hidden="true">
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="5"
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeDasharray={`${fillLength} ${circumference}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="metric-display text-[17px] font-semibold text-[var(--sentinel-text)] leading-none">
          {tempC}°
        </span>
        <span className="mt-0.5 text-[9.5px] text-[var(--sentinel-text-muted)]">{label}</span>
      </div>
    </div>
  );
};

const LiveViewChart: React.FC<{ values: number[]; secondaryValues: number[] }> = ({
  values,
  secondaryValues,
}) => {
  const w = 560;
  const h = 260;
  const padL = 36;
  const padR = 14;
  const padT = 14;
  const padB = 22;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const pts = values.map((v, i) => {
    const x = padL + (i / Math.max(1, values.length - 1)) * innerW;
    const y = padT + innerH - (Math.max(0, Math.min(100, v)) / 100) * innerH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linePath = `M ${pts.join(' L ')}`;
  const areaPath = `${linePath} L ${(padL + innerW).toFixed(1)},${(padT + innerH).toFixed(1)} L ${padL},${(padT + innerH).toFixed(1)} Z`;
  const barIndices = [1, 4, 7, 10];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-64" role="img" aria-label="Live CPU and GPU Utilization Chart">
      <defs>
        <linearGradient id="liveAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="liveBarGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      {[100, 80, 60, 40, 20, 0].map((tick) => {
        const y = padT + innerH - (tick / 100) * innerH;
        return (
          <g key={tick}>
            <text
              x={padL - 8}
              y={y + 4}
              textAnchor="end"
              className="fill-[var(--sentinel-text-subtle)] text-[10px] font-mono-tabular"
            >
              {tick === 0 ? '0' : `${tick}%`}
            </text>
            <line
              x1={padL}
              y1={y}
              x2={w - padR}
              y2={y}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="3 4"
            />
          </g>
        );
      })}

      <path d={areaPath} fill="url(#liveAreaGrad)" />
      <path d={linePath} fill="none" stroke="#60A5FA" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />

      {barIndices.map((idx) => {
        const val = secondaryValues[idx] ?? values[idx] ?? 30;
        const barH = (Math.max(4, Math.min(100, val)) / 100) * innerH;
        const cx = padL + (idx / Math.max(1, values.length - 1)) * innerW;
        const bw = 20;
        return (
          <rect
            key={idx}
            x={cx - bw / 2}
            y={padT + innerH - barH}
            width={bw}
            height={barH}
            rx={4}
            fill="url(#liveBarGrad)"
          />
        );
      })}
    </svg>
  );
};

export const ComputerModule: React.FC = () => {
  const { metrics, pushToast, requestInternetResearch } = useSentinel();
  const [activeTab, setActiveTab] = useState<ComputerTab>('System Overview');
  const [diagFilter, setDiagFilter] = useState<string>('All');
  const [issues, setIssues] = useState<TroubleshootingIssue[]>(MOCK_TROUBLESHOOTING_ISSUES);

  const handleIssueDecision = async (id: string, decision: 'approved' | 'dismissed') => {
    if (decision === 'approved') {
      const res = await mockWindowsDiagnostics.approveRemediation(id);
      pushToast({
        title: 'Remediation Queued',
        message: res.data?.message ?? 'Queued for desktop host confirmation.',
        category: 'System health',
        priority: 'normal',
      });
    }
    setIssues((prev) => prev.map((iss) => (iss.id === id ? { ...iss, status: decision } : iss)));
  };

  const tabMeta = (tab: ComputerTab) => {
    switch (tab) {
      case 'System Overview':
        return `${metrics.cpuPercent}% CPU · ${metrics.gpuPercent}% GPU`;
      case 'Performance Monitor':
        return `${MOCK_PROCESSES.length} processes`;
      case 'Storage Health':
        return `C: ${MOCK_STORAGE_DRIVES[0].healthPercent}% · D: ${MOCK_STORAGE_DRIVES[1].healthPercent}%`;
      case 'Windows Diagnostics':
        return `${MOCK_DIAGNOSTIC_EVENTS.length} events`;
      case 'AI Troubleshooting':
        return `${issues.filter((i) => i.status === 'pending').length} pending`;
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Computer Management"
        subtitle="Hardware telemetry, SMART storage diagnostics, Windows Event Log, and approval-gated troubleshooting."
        simulated
        actions={<StatusLabel tone="success" label={metrics.windowsVersion} />}
      />

      {/* 4-Column Hardware Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="CPU Utilization"
          value={`${metrics.cpuPercent}%`}
          meta={`${metrics.cpuTempC}°C`}
          sparkline={metrics.history.cpu}
          color="#38BDF8"
          onClick={() => setActiveTab('Performance Monitor')}
        />
        <MetricCard
          label="GPU Utilization"
          value={`${metrics.gpuPercent}%`}
          meta={`${metrics.gpuTempC}°C · ${metrics.fps ?? '—'} FPS`}
          sparkline={metrics.history.gpu}
          color="var(--sentinel-accent)"
          onClick={() => setActiveTab('System Overview')}
        />
        <MetricCard
          label="Memory Usage"
          value={`${metrics.ramUsedGb}`}
          unit={`/ ${metrics.ramTotalGb} GB`}
          meta={`${Math.round((metrics.ramUsedGb / metrics.ramTotalGb) * 100)}% used`}
          sparkline={[44, 46, 45, 47, 46, 48, 46, 47, 46, 47]}
          color="#8AB8F0"
          onClick={() => setActiveTab('Performance Monitor')}
        />
        <MetricCard
          label="Storage Health"
          value={`${MOCK_STORAGE_DRIVES[0].healthPercent}%`}
          meta={`C: ${MOCK_STORAGE_DRIVES[0].tempC}°C · D: ${MOCK_STORAGE_DRIVES[1].tempC}°C`}
          sparkline={metrics.history.temp}
          color="#22C55E"
          toneClass="text-[#22C55E]"
          onClick={() => setActiveTab('Storage Health')}
        />
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Navigation Rail */}
        <aside className="lg:col-span-3 matte-card p-2 flex lg:flex-col gap-1 overflow-x-auto">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-left transition-colors whitespace-nowrap lg:whitespace-normal ${
                  active
                    ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-text)] border border-[var(--sentinel-accent)]/30'
                    : 'text-[var(--sentinel-text-muted)] border border-transparent hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]/60'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[var(--sentinel-accent)]' : ''}`} />
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium truncate">{item.id}</p>
                  <p className="text-[10.5px] font-mono-tabular text-[var(--sentinel-text-subtle)] truncate">
                    {tabMeta(item.id)}
                  </p>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right Detail Viewport */}
        <div className="lg:col-span-9 min-w-0 space-y-4">
          {/* 1. System Overview */}
          {activeTab === 'System Overview' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <section className="xl:col-span-5 matte-card divide-y divide-[var(--sentinel-border)]">
                <div className="p-5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="label-micro">Processor & Rig</p>
                    <h2 className="mt-1 font-display text-[17px] font-semibold text-[var(--sentinel-text)]">
                      {metrics.cpuName}
                    </h2>
                    <p className="mt-0.5 text-[12px] text-[var(--sentinel-text-muted)]">{metrics.gpuName}</p>
                  </div>
                  <ThermalArcGauge tempC={metrics.cpuTempC} />
                </div>

                <div className="grid grid-cols-2 divide-x divide-[var(--sentinel-border)] bg-[#0B1120]/30">
                  <div className="px-5 py-3">
                    <p className="label-micro">Overall Status</p>
                    <p className="mt-1 text-[13px] font-semibold text-[#22C55E]">Optimal</p>
                  </div>
                  <div className="px-5 py-3">
                    <p className="label-micro">GPU Thermal</p>
                    <p className="mt-1 text-[13px] font-semibold font-mono-tabular text-[var(--sentinel-text)]">
                      {metrics.gpuTempC}°C Nominal
                    </p>
                  </div>
                </div>

                <div className="p-5 space-y-3.5 text-[12px]">
                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-[var(--sentinel-text-muted)]">CPU Utilization</span>
                      <span className="font-mono-tabular font-semibold text-[var(--sentinel-text)]">{metrics.cpuPercent}%</span>
                    </div>
                    <UsageBar value={metrics.cpuPercent} color="#38BDF8" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-[var(--sentinel-text-muted)]">GPU Utilization</span>
                      <span className="font-mono-tabular font-semibold text-[var(--sentinel-text)]">{metrics.gpuPercent}%</span>
                    </div>
                    <UsageBar value={metrics.gpuPercent} color="var(--sentinel-accent)" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-[var(--sentinel-text-muted)]">Memory Footprint</span>
                      <span className="font-mono-tabular font-semibold text-[var(--sentinel-text)]">
                        {metrics.ramUsedGb} / {metrics.ramTotalGb} GB
                      </span>
                    </div>
                    <UsageBar value={metrics.ramUsedGb} max={metrics.ramTotalGb} color="#8AB8F0" />
                  </div>
                </div>

                <div className="divide-y divide-[var(--sentinel-border)] text-[12px]">
                  {[
                    ['Graphics Adapter', metrics.gpuName],
                    ['Disk Activity', `${metrics.diskActivityPercent}% active`],
                    ['Network Throughput', `${metrics.networkDownMbps} Mbps ↓ · ${metrics.networkUpMbps} Mbps ↑`],
                    ['System Uptime', metrics.uptime],
                  ].map(([label, val]) => (
                    <div key={label} className="px-5 py-2.5 flex items-center justify-between gap-4">
                      <span className="text-[var(--sentinel-text-muted)]">{label}</span>
                      <span className="font-mono-tabular font-medium text-[var(--sentinel-text)] text-right">{val}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="xl:col-span-7 matte-card flex flex-col justify-between">
                <div className="px-5 py-4 border-b border-[var(--sentinel-border)] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-[15px] font-semibold text-[var(--sentinel-text)]">Live View</h2>
                    <p className="text-[11.5px] text-[var(--sentinel-text-muted)]">
                      Combined CPU curve & GPU load sample bars (3s interval)
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-[11.5px] text-[var(--sentinel-text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#60A5FA]" /> CPU %
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[var(--sentinel-accent)]" /> GPU Samples
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex items-center">
                  <LiveViewChart values={metrics.history.cpu} secondaryValues={metrics.history.gpu} />
                </div>

                <div className="px-5 py-3 border-t border-[var(--sentinel-border)] bg-[#0B1120]/30 rounded-b-xl flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[var(--sentinel-text-muted)]">
                  <span>Active Window: {metrics.activeApp}</span>
                  <span className="font-mono-tabular">
                    {metrics.fps ? `${metrics.fps} FPS (Simulated)` : 'Desktop Idle'}
                  </span>
                </div>
              </section>
            </div>
          )}

          {/* 2. Performance Monitor */}
          {activeTab === 'Performance Monitor' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="matte-card p-5 space-y-2.5">
                  <div className="flex justify-between items-baseline">
                    <span className="label-micro">CPU Utilization</span>
                    <span className="metric-display text-[18px] font-semibold text-[var(--sentinel-text)]">{metrics.cpuPercent}%</span>
                  </div>
                  <SparklineChart values={metrics.history.cpu} color="var(--sentinel-accent)" height={64} />
                </div>
                <div className="matte-card p-5 space-y-2.5">
                  <div className="flex justify-between items-baseline">
                    <span className="label-micro">GPU Utilization</span>
                    <span className="metric-display text-[18px] font-semibold text-[var(--sentinel-text)]">{metrics.gpuPercent}%</span>
                  </div>
                  <SparklineChart values={metrics.history.gpu} color="#38BDF8" height={64} />
                </div>
                <div className="matte-card p-5 space-y-2.5">
                  <div className="flex justify-between items-baseline">
                    <span className="label-micro">Temperature History</span>
                    <span className="metric-display text-[18px] font-semibold text-[var(--sentinel-text)]">{metrics.cpuTempC}°C</span>
                  </div>
                  <SparklineChart values={metrics.history.temp} color="#F59E0B" height={64} />
                </div>
              </div>

              <section className="matte-card overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[var(--sentinel-border)] flex items-center justify-between">
                  <h2 className="label-micro">Process Overview</h2>
                  <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)]">
                    {MOCK_PROCESSES.length} active workstation processes
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[12px]">
                    <thead>
                      <tr className="border-b border-[var(--sentinel-border)] bg-[#0B1120]/40 text-[10.5px] uppercase tracking-wider text-[var(--sentinel-text-subtle)]">
                        <th className="py-2.5 px-5 font-medium">Process</th>
                        <th className="py-2.5 px-4 font-medium">Category</th>
                        <th className="py-2.5 px-4 font-medium text-right">PID</th>
                        <th className="py-2.5 px-4 font-medium text-right">CPU</th>
                        <th className="py-2.5 px-4 font-medium text-right">RAM</th>
                        <th className="py-2.5 px-5 font-medium text-right">GPU</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--sentinel-border)]">
                      {MOCK_PROCESSES.map((p) => (
                        <tr key={p.pid} className="hover:bg-[var(--sentinel-elevated)]/45 transition-colors">
                          <td className="py-2.5 px-5 font-medium text-[var(--sentinel-text)]">{p.name}</td>
                          <td className="py-2.5 px-4 text-[var(--sentinel-text-muted)]">{p.category}</td>
                          <td className="py-2.5 px-4 text-right font-mono-tabular text-[var(--sentinel-text-muted)]">{p.pid}</td>
                          <td className="py-2.5 px-4 text-right font-mono-tabular text-[var(--sentinel-text)]">{p.cpuPercent.toFixed(1)}%</td>
                          <td className="py-2.5 px-4 text-right font-mono-tabular text-[var(--sentinel-text)]">{p.ramMb} MB</td>
                          <td className="py-2.5 px-5 text-right font-mono-tabular text-[var(--sentinel-text)]">{p.gpuPercent.toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* 3. Storage Health */}
          {activeTab === 'Storage Health' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MOCK_STORAGE_DRIVES.map((drive) => {
                const freeGb = drive.totalGb - drive.usedGb;
                return (
                  <section key={drive.letter} className="matte-card p-5 space-y-5">
                    <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--sentinel-border)]">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[var(--sentinel-accent-soft)] border border-[var(--sentinel-accent)]/25 flex items-center justify-center shrink-0">
                          <HardDrive className="w-4 h-4 text-[var(--sentinel-accent)]" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-[14px] font-semibold text-[var(--sentinel-text)] truncate">
                            Drive {drive.letter} — {drive.label}
                          </h3>
                          <p className="text-[12px] text-[var(--sentinel-text-muted)]">
                            {drive.type} · SMART {drive.smartStatus}
                          </p>
                        </div>
                      </div>
                      <StatusLabel tone="success" label={`${drive.healthPercent}% Health`} />
                    </div>

                    <div>
                      <div className="flex justify-between text-[12px] mb-2">
                        <span className="text-[var(--sentinel-text-muted)]">Capacity Used</span>
                        <span className="font-mono-tabular text-[var(--sentinel-text)]">
                          {drive.usedGb} GB / {drive.totalGb} GB ({freeGb} GB free)
                        </span>
                      </div>
                      <UsageBar value={drive.usedGb} max={drive.totalGb} />
                    </div>

                    <div className="divide-y divide-[var(--sentinel-border)] border-t border-[var(--sentinel-border)] text-[12px]">
                      <div className="py-2.5 flex justify-between">
                        <span className="text-[var(--sentinel-text-muted)]">Temperature</span>
                        <span className="font-mono-tabular font-medium text-[var(--sentinel-text)]">{drive.tempC}°C</span>
                      </div>
                      <div className="py-2.5 flex justify-between">
                        <span className="text-[var(--sentinel-text-muted)]">Sequential Read / Write</span>
                        <span className="font-mono-tabular font-medium text-[var(--sentinel-text)]">
                          {drive.readSpeedMbps} / {drive.writeSpeedMbps} MB/s
                        </span>
                      </div>
                      <div className="py-2.5 flex justify-between">
                        <span className="text-[var(--sentinel-text-muted)]">Disk Errors</span>
                        <span className="font-mono-tabular font-medium text-[#22C55E]">{drive.errorCount} errors</span>
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* 4. Windows Diagnostics */}
          {activeTab === 'Windows Diagnostics' && (
            <section className="matte-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[var(--sentinel-border)] flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-1 overflow-x-auto">
                  {['All', 'Driver', 'App Crash', 'Windows Update', 'Hardware'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setDiagFilter(cat)}
                      className={`px-3 py-1 rounded-lg text-[12px] whitespace-nowrap transition-colors ${
                        diagFilter === cat
                          ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)] font-medium'
                          : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)]">
                    Windows Event Log
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      requestInternetResearch({
                        query: `${metrics.gpuName} driver stability Windows 11 ${diagFilter === 'All' ? 'diagnostics' : diagFilter}`,
                        mode: 'Web Search',
                        originModule: 'computer',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[11.5px] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
                  >
                    <Globe className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Verify Drivers Online
                  </button>
                </div>
              </div>
              <div className="divide-y divide-[var(--sentinel-border)]">
                {MOCK_DIAGNOSTIC_EVENTS.filter((e) => diagFilter === 'All' || e.category === diagFilter).map((evt) => (
                  <div key={evt.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--sentinel-elevated)]/30 transition-colors">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)]">
                        <span>{evt.timestamp}</span>
                        <span>·</span>
                        <span>{evt.source}</span>
                        <span>·</span>
                        <span>{evt.category}</span>
                      </div>
                      <p className="text-[13px] font-semibold text-[var(--sentinel-text)]">{evt.title}</p>
                      <p className="text-[12px] text-[var(--sentinel-text-muted)]">{evt.summary}</p>
                    </div>
                    <StatusLabel
                      tone={evt.severity === 'error' ? 'error' : evt.severity === 'warning' ? 'warning' : 'info'}
                      label={evt.severity.toUpperCase()}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 5. AI Troubleshooting */}
          {activeTab === 'AI Troubleshooting' && (
            <div className="space-y-4">
              <div className="matte-card px-5 py-3.5 flex items-center gap-2.5 text-[12px] text-[var(--sentinel-text-muted)]">
                <ShieldAlert className="w-4 h-4 text-[var(--sentinel-accent)] shrink-0" />
                <span>
                  SENTINEL never executes destructive or privileged Windows actions automatically. Every remediation requires explicit approval.
                </span>
              </div>

              {issues.map((issue) => (
                <section key={issue.id} className="matte-card p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
                        <span className={issue.severity === 'high' ? 'text-[#EF4444]' : issue.severity === 'medium' ? 'text-[#F59E0B]' : 'text-[#38BDF8]'}>
                          SEVERITY: {issue.severity.toUpperCase()}
                        </span>
                        <span>·</span>
                        <span>CONFIDENCE: {Math.round(issue.confidence * 100)}%</span>
                      </div>
                      <h3 className="mt-0.5 text-[14.5px] font-semibold text-[var(--sentinel-text)]">{issue.title}</h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          requestInternetResearch({
                            query: `${issue.title} Windows 11 official KB`,
                            mode: 'Web Search',
                            originModule: 'computer',
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[12px] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
                      >
                        <Globe className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Research Online
                      </button>
                      {issue.status === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleIssueDecision(issue.id, 'dismissed')}
                            className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] text-[12px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                          >
                            Dismiss
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleIssueDecision(issue.id, 'approved')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[12px] font-semibold hover:bg-[var(--sentinel-accent-bright)]"
                          >
                            <Wrench className="w-3.5 h-3.5" /> Approve Fix
                          </button>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#22C55E]">
                          <CheckCircle2 className="w-4 h-4" />
                          {issue.status === 'approved' ? 'Approved (Queued for Core)' : 'Dismissed'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 border-y border-[var(--sentinel-border)] divide-y md:divide-y-0 md:divide-x divide-[var(--sentinel-border)] text-[12px]">
                    <div className="py-3 md:pr-4">
                      <p className="label-micro mb-1.5">Possible Causes</p>
                      <ul className="list-disc pl-4 space-y-1 text-[var(--sentinel-text-muted)]">
                        {issue.possibleCauses.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="py-3 md:pl-4">
                      <p className="label-micro mb-1.5">Supporting Evidence</p>
                      <ul className="list-disc pl-4 space-y-1 text-[var(--sentinel-text-muted)]">
                        {issue.evidence.map((ev, idx) => (
                          <li key={idx}>{ev}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <p className="text-[12.5px]">
                    <span className="font-semibold text-[var(--sentinel-text)]">Recommended Solution: </span>
                    <span className="text-[var(--sentinel-text-muted)]">{issue.recommendedSolution}</span>
                  </p>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
