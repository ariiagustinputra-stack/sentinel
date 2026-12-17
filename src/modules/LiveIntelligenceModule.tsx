import React, { useState } from 'react';
import { Eye, Lock, Monitor, Pause, Play, Plus, ShieldCheck, Square, Trash2 } from 'lucide-react';
import { useSentinel } from '../context/SentinelContext';
import type { CaptureMode } from '../types/sentinel';
import { Panel, SectionHeader, StatusLabel, ToggleSwitch } from '../components/shared/UiPrimitives';

const CAPTURE_MODES: CaptureMode[] = ['OFF', 'OCR ONLY', 'VISION ONLY', 'HYBRID', 'AUTO'];

export const LiveIntelligenceModule: React.FC = () => {
  const {
    captureMode,
    setCaptureMode,
    captureStatus,
    setCaptureStatus,
    settings,
    updateSettings,
    pushToast,
  } = useSentinel();

  const [selectedMonitor, setSelectedMonitor] = useState(settings.liveCapture.captureSource);
  const [selectedApp, setSelectedApp] = useState('World of Warcraft: Forever');
  const [newExclusion, setNewExclusion] = useState('');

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
        message: 'Enable Screen Monitoring Permission below before simulating Live Capture.',
        category: 'System health',
        priority: 'normal',
      });
      return;
    }
    setCaptureStatus('Active');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Live Screen Intelligence"
        subtitle="Adaptive visual change detection, OCR, and exception-driven Vision controls. Screen capture is never activated automatically."
        simulated
        actions={
          <StatusLabel
            tone={captureStatus === 'Active' ? 'success' : captureStatus === 'Paused' ? 'warning' : 'muted'}
            label={`Capture: ${captureStatus}`}
          />
        }
      />

      {/* Explicit Privacy Guarantees */}
      <Panel className="p-4 border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)]/40">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#22C55E] shrink-0 mt-0.5" />
          <div className="space-y-2 flex-1">
            <h2 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
              RAM-Only Privacy Architecture
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs text-[var(--sentinel-text-muted)]">
              <span>· RAM-only frame processing</span>
              <span>· No video recording</span>
              <span>· No screenshot storage to disk</span>
              <span>· No raw OCR history storage</span>
              <span>· Explicit external AI upload permission</span>
              <span>· Active scope: {selectedApp}</span>
            </div>
          </div>
        </div>
      </Panel>

      {/* Mode Selection & Capture Controls */}
      <Panel className="p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--sentinel-border)]">
          <div>
            <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">Capture Mode</h3>
            <p className="text-[11px] text-[var(--sentinel-text-muted)]">
              Prototype never invokes browser screen-capture APIs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-[var(--sentinel-bg)] border border-[var(--sentinel-border)]">
            {CAPTURE_MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setCaptureMode(m)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-[var(--sentinel-text-muted)]">Selected Monitor</span>
              <select
                value={selectedMonitor}
                onChange={(e) => setSelectedMonitor(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-[var(--sentinel-text)]"
              >
                <option value="Display 1 (1920×1080 Primary)">Display 1 (1920×1080 Primary)</option>
                <option value="Display 2 (1366×768 Secondary)">Display 2 (1366×768 Secondary)</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[var(--sentinel-text-muted)]">Selected Application Scope</span>
              <select
                value={selectedApp}
                onChange={(e) => setSelectedApp(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-[var(--sentinel-text)]"
              >
                <option value="World of Warcraft: Forever">World of Warcraft: Forever (WowForever.exe)</option>
                <option value="Visual Studio Code">Visual Studio Code (SENTINEL-SIX-FIX)</option>
                <option value="Active Window Only">Active Foreground Window Only</option>
              </select>
            </label>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleStartMonitoring}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--sentinel-accent)] text-[#0B1120] font-semibold"
              >
                <Play className="w-3.5 h-3.5" /> Start Monitoring
              </button>
              <button
                type="button"
                onClick={() => setCaptureStatus('Paused')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--sentinel-border-strong)] text-[var(--sentinel-text)]"
              >
                <Pause className="w-3.5 h-3.5" /> Pause
              </button>
              <button
                type="button"
                onClick={() => setCaptureStatus('Idle')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--sentinel-border-strong)] text-[var(--sentinel-text)]"
              >
                <Square className="w-3.5 h-3.5" /> Stop
              </button>
            </div>
          </div>

          {/* Capture Preview Placeholder (No live frames) */}
          <div className="rounded-lg border border-dashed border-[var(--sentinel-border-strong)] bg-[var(--sentinel-bg)]/50 p-4 flex flex-col items-center justify-center text-center min-h-[170px]">
            <Monitor className="w-7 h-7 text-[var(--sentinel-text-muted)] mb-2" />
            <p className="text-xs font-medium text-[var(--sentinel-text)]">
              Capture Preview Placeholder
            </p>
            <p className="mt-1 text-[11px] text-[var(--sentinel-text-muted)] max-w-xs">
              Live desktop capture frames stay exclusively in SENTINEL Core RAM when permitted by the user.
            </p>
          </div>
        </div>
      </Panel>

      {/* Pipeline Readout & Permissions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel className="p-4 space-y-2.5 text-xs">
          <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)] pb-2 border-b border-[var(--sentinel-border)]">
            Pipeline Telemetry (Simulated)
          </h3>
          {[
            ['Capture FPS', `${settings.liveCapture.captureFps} FPS (Adaptive)`],
            ['Visual Change Detection', settings.liveCapture.visualChangeDetection ? 'Active · Threshold 4.2%' : 'Disabled'],
            ['OCR Status', settings.liveCapture.ocrEnabled ? 'Standby · Local Tesseract/WinOCR' : 'Off'],
            ['Vision Status', settings.liveCapture.visionEnabled ? 'Exception-Triggered' : 'Off'],
            ['Activity Recognition', 'Local Heuristic · Gaming (Westfall)'],
            ['Local Processing Status', 'Nominal · 0 disk writes'],
            ['Qwen Request Status', 'Idle · Zero idle requests'],
            ['Last Visual Change', '08:15:02 · Quest counter delta'],
            ['Processing Latency', '18 ms (RAM diff)'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between py-1 border-b border-[var(--sentinel-border)] last:border-b-0">
              <span className="text-[var(--sentinel-text-muted)]">{k}</span>
              <span className="font-mono-tabular text-[var(--sentinel-text)]">{v}</span>
            </div>
          ))}
        </Panel>

        <Panel className="p-4 space-y-4 text-xs">
          <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)] pb-2 border-b border-[var(--sentinel-border)]">
            Permissions & Privacy Exclusions
          </h3>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[var(--sentinel-text)]">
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

            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[var(--sentinel-text)]">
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

          <div className="pt-2 border-t border-[var(--sentinel-border)] space-y-2">
            <p className="font-medium text-[var(--sentinel-text)]">Privacy Exclusion List (Never Captured)</p>
            <div className="space-y-1">
              {settings.liveCapture.privacyExclusions.map((ex, i) => (
                <div
                  key={`${ex}-${i}`}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40"
                >
                  <span>{ex}</span>
                  <button
                    type="button"
                    onClick={() => removeExclusion(i)}
                    aria-label={`Remove ${ex}`}
                    className="text-[var(--sentinel-text-muted)] hover:text-[#EF4444]"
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
                className="flex-1 px-2.5 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-xs"
              />
              <button
                type="button"
                onClick={addExclusion}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[var(--sentinel-border-strong)] text-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
};
