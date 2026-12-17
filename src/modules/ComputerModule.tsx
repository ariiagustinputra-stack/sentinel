import React, { useState } from 'react';
import { CheckCircle2, HardDrive, ShieldAlert, Wrench } from 'lucide-react';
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
import { Panel, SectionHeader, StatusLabel } from '../components/shared/UiPrimitives';

type ComputerTab = 'System Overview' | 'Performance Monitor' | 'Storage Health' | 'Windows Diagnostics' | 'AI Troubleshooting';

const TABS: ComputerTab[] = [
  'System Overview',
  'Performance Monitor',
  'Storage Health',
  'Windows Diagnostics',
  'AI Troubleshooting',
];

export const ComputerModule: React.FC = () => {
  const { metrics, pushToast } = useSentinel();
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

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Computer Management"
        subtitle="Hardware telemetry, SMART storage diagnostics, Windows event monitoring, and approval-gated troubleshooting."
        simulated
        actions={<StatusLabel tone="success" label={metrics.windowsVersion} />}
      />

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--sentinel-secondary)] border border-[var(--sentinel-border)] overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              activeTab === tab
                ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)]'
                : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* 1. System Overview */}
      {activeTab === 'System Overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Panel className="p-4 space-y-3">
            <h2 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">Hardware Specifications</h2>
            <div className="divide-y divide-[var(--sentinel-border)] text-xs">
              <div className="py-2 flex justify-between gap-4">
                <span className="text-[var(--sentinel-text-muted)]">Processor</span>
                <span className="font-medium text-[var(--sentinel-text)] text-right">{metrics.cpuName}</span>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <span className="text-[var(--sentinel-text-muted)]">Graphics</span>
                <span className="font-medium text-[var(--sentinel-text)] text-right">{metrics.gpuName}</span>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <span className="text-[var(--sentinel-text-muted)]">Memory</span>
                <span className="font-mono-tabular text-[var(--sentinel-text)]">
                  {metrics.ramUsedGb} / {metrics.ramTotalGb} GB DDR4
                </span>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <span className="text-[var(--sentinel-text-muted)]">Operating System</span>
                <span className="font-medium text-[var(--sentinel-text)] text-right">{metrics.windowsVersion}</span>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <span className="text-[var(--sentinel-text-muted)]">System Uptime</span>
                <span className="font-mono-tabular text-[var(--sentinel-text)]">{metrics.uptime}</span>
              </div>
            </div>
          </Panel>

          <Panel className="p-4 space-y-3">
            <h2 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">Live Sensors & Network</h2>
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[var(--sentinel-text-muted)]">CPU Load & Thermal</span>
                  <span className="font-mono-tabular text-[var(--sentinel-text)]">
                    {metrics.cpuPercent}% · {metrics.cpuTempC}°C
                  </span>
                </div>
                <UsageBar value={metrics.cpuPercent} />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[var(--sentinel-text-muted)]">GPU Load & Thermal</span>
                  <span className="font-mono-tabular text-[var(--sentinel-text)]">
                    {metrics.gpuPercent}% · {metrics.gpuTempC}°C
                  </span>
                </div>
                <UsageBar value={metrics.gpuPercent} color="#38BDF8" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[var(--sentinel-text-muted)]">Disk I/O Activity</span>
                  <span className="font-mono-tabular text-[var(--sentinel-text)]">{metrics.diskActivityPercent}%</span>
                </div>
                <UsageBar value={metrics.diskActivityPercent} color="#22C55E" />
              </div>
              <div className="pt-2 border-t border-[var(--sentinel-border)] flex items-center justify-between">
                <span className="text-[var(--sentinel-text-muted)]">Network Throughput</span>
                <span className="font-mono-tabular text-[var(--sentinel-text)]">
                  Down {metrics.networkDownMbps} Mbps · Up {metrics.networkUpMbps} Mbps
                </span>
              </div>
            </div>
          </Panel>
        </div>
      )}

      {/* 2. Performance Monitor */}
      {activeTab === 'Performance Monitor' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <Panel className="p-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--sentinel-text-muted)]">CPU Utilization History</span>
                <span className="font-mono-tabular font-semibold text-[var(--sentinel-text)]">{metrics.cpuPercent}%</span>
              </div>
              <SparklineChart values={metrics.history.cpu} color="var(--sentinel-accent)" height={72} />
            </Panel>
            <Panel className="p-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--sentinel-text-muted)]">GPU Utilization History</span>
                <span className="font-mono-tabular font-semibold text-[var(--sentinel-text)]">{metrics.gpuPercent}%</span>
              </div>
              <SparklineChart values={metrics.history.gpu} color="#38BDF8" height={72} />
            </Panel>
            <Panel className="p-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--sentinel-text-muted)]">Temperature History (°C)</span>
                <span className="font-mono-tabular font-semibold text-[var(--sentinel-text)]">{metrics.cpuTempC}°C</span>
              </div>
              <SparklineChart values={metrics.history.temp} color="#F59E0B" height={72} />
            </Panel>
          </div>

          <Panel className="overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--sentinel-border)] flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">Process Overview</h2>
              <span className="text-[11px] text-[var(--sentinel-text-muted)]">Sorted by active resource footprint</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--sentinel-border)] text-[11px] text-[var(--sentinel-text-muted)]">
                    <th className="py-2.5 px-4 font-medium">Process</th>
                    <th className="py-2.5 px-4 font-medium">Category</th>
                    <th className="py-2.5 px-4 font-medium text-right">PID</th>
                    <th className="py-2.5 px-4 font-medium text-right">CPU</th>
                    <th className="py-2.5 px-4 font-medium text-right">RAM</th>
                    <th className="py-2.5 px-4 font-medium text-right">GPU</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--sentinel-border)]">
                  {MOCK_PROCESSES.map((p) => (
                    <tr key={p.pid} className="hover:bg-[var(--sentinel-elevated)]/40">
                      <td className="py-2.5 px-4 font-medium text-[var(--sentinel-text)]">{p.name}</td>
                      <td className="py-2.5 px-4 text-[var(--sentinel-text-muted)]">{p.category}</td>
                      <td className="py-2.5 px-4 text-right font-mono-tabular text-[var(--sentinel-text-muted)]">{p.pid}</td>
                      <td className="py-2.5 px-4 text-right font-mono-tabular text-[var(--sentinel-text)]">{p.cpuPercent.toFixed(1)}%</td>
                      <td className="py-2.5 px-4 text-right font-mono-tabular text-[var(--sentinel-text)]">{p.ramMb} MB</td>
                      <td className="py-2.5 px-4 text-right font-mono-tabular text-[var(--sentinel-text)]">{p.gpuPercent.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}

      {/* 3. Storage Health */}
      {activeTab === 'Storage Health' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MOCK_STORAGE_DRIVES.map((drive) => {
            const freeGb = drive.totalGb - drive.usedGb;
            return (
              <Panel key={drive.letter} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <HardDrive className="w-5 h-5 text-[var(--sentinel-accent)]" />
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--sentinel-text)]">
                        Drive {drive.letter} — {drive.label}
                      </h3>
                      <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                        {drive.type} · SMART {drive.smartStatus}
                      </p>
                    </div>
                  </div>
                  <StatusLabel tone="success" label={`${drive.healthPercent}% Health`} />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[var(--sentinel-text-muted)]">Capacity Used</span>
                    <span className="font-mono-tabular text-[var(--sentinel-text)]">
                      {drive.usedGb} GB / {drive.totalGb} GB ({freeGb} GB free)
                    </span>
                  </div>
                  <UsageBar value={drive.usedGb} max={drive.totalGb} />
                </div>

                <div className="pt-2 border-t border-[var(--sentinel-border)] grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">Temperature</p>
                    <p className="font-mono-tabular font-medium text-[var(--sentinel-text)]">{drive.tempC}°C</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">Seq Read/Write</p>
                    <p className="font-mono-tabular font-medium text-[var(--sentinel-text)]">
                      {drive.readSpeedMbps}/{drive.writeSpeedMbps} MB/s
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">Disk Errors</p>
                    <p className="font-mono-tabular font-medium text-[#22C55E]">{drive.errorCount} errors</p>
                  </div>
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      {/* 4. Windows Diagnostics */}
      {activeTab === 'Windows Diagnostics' && (
        <Panel className="overflow-hidden">
          <div className="p-3 border-b border-[var(--sentinel-border)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {['All', 'Driver', 'App Crash', 'Windows Update', 'Hardware'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDiagFilter(cat)}
                  className={`px-2.5 py-1 rounded text-xs whitespace-nowrap ${
                    diagFilter === cat
                      ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)] font-medium'
                      : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-[var(--sentinel-text-muted)]">Windows Event Log overview</span>
          </div>
          <div className="divide-y divide-[var(--sentinel-border)]">
            {MOCK_DIAGNOSTIC_EVENTS.filter((e) => diagFilter === 'All' || e.category === diagFilter).map((evt) => (
              <div key={evt.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px] text-[var(--sentinel-text-muted)]">
                    <span className="font-mono-tabular">{evt.timestamp}</span>
                    <span>·</span>
                    <span>{evt.source}</span>
                    <span>·</span>
                    <span>{evt.category}</span>
                  </div>
                  <p className="text-xs font-semibold text-[var(--sentinel-text)]">{evt.title}</p>
                  <p className="text-xs text-[var(--sentinel-text-muted)]">{evt.summary}</p>
                </div>
                <StatusLabel
                  tone={evt.severity === 'error' ? 'error' : evt.severity === 'warning' ? 'warning' : 'info'}
                  label={evt.severity.toUpperCase()}
                />
              </div>
            ))}
          </div>
        </Panel>
      )}

      {/* 5. AI Troubleshooting (Explicit user approval required) */}
      {activeTab === 'AI Troubleshooting' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-[var(--sentinel-text-muted)] px-1">
            <ShieldAlert className="w-4 h-4 text-[var(--sentinel-accent)] shrink-0" />
            <span>
              SENTINEL never executes destructive or privileged Windows system actions automatically. Every remediation requires explicit approval.
            </span>
          </div>

          {issues.map((issue) => (
            <Panel key={issue.id} className="p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-[var(--sentinel-text-muted)]">
                    <span className={issue.severity === 'high' ? 'text-[#EF4444]' : issue.severity === 'medium' ? 'text-[#F59E0B]' : 'text-[#38BDF8]'}>
                      Severity: {issue.severity.toUpperCase()}
                    </span>
                    <span>·</span>
                    <span className="font-mono-tabular">Confidence: {Math.round(issue.confidence * 100)}%</span>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-[var(--sentinel-text)]">{issue.title}</h3>
                </div>

                {issue.status === 'pending' ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleIssueDecision(issue.id, 'dismissed')}
                      className="px-3 py-1.5 rounded-md border border-[var(--sentinel-border-strong)] text-xs text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                    >
                      Dismiss
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleIssueDecision(issue.id, 'approved')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--sentinel-accent)] text-[#0B1120] text-xs font-semibold hover:opacity-90"
                    >
                      <Wrench className="w-3.5 h-3.5" /> Approve Fix
                    </button>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#22C55E]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {issue.status === 'approved' ? 'Approved (Queued for Core)' : 'Dismissed'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2 border-t border-[var(--sentinel-border)]">
                <div>
                  <p className="font-medium text-[var(--sentinel-text)] mb-1">Possible Causes</p>
                  <ul className="list-disc pl-4 space-y-1 text-[var(--sentinel-text-muted)]">
                    {issue.possibleCauses.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-[var(--sentinel-text)] mb-1">Supporting Evidence</p>
                  <ul className="list-disc pl-4 space-y-1 text-[var(--sentinel-text-muted)]">
                    {issue.evidence.map((ev, idx) => (
                      <li key={idx}>{ev}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--sentinel-border)] text-xs">
                <span className="font-medium text-[var(--sentinel-text)]">Recommended Solution: </span>
                <span className="text-[var(--sentinel-text-muted)]">{issue.recommendedSolution}</span>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
};
