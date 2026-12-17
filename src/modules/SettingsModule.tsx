import React, { useState } from 'react';
import {
  Activity,
  Bot,
  Cpu,
  Eye,
  Gamepad2,
  HardDrive,
  Music,
  Palette,
  Settings as SettingsIcon,
  Shield,
} from 'lucide-react';
import { mockAIAdapter } from '../adapters/mockAdapter';
import { useSentinel } from '../context/SentinelContext';
import type { AccentPreset, NavSectionId, PerformanceProfile, ThemeMode } from '../types/sentinel';
import { Panel, SectionHeader, ToggleSwitch } from '../components/shared/UiPrimitives';

type SettingsTab =
  | 'General'
  | 'AI Providers'
  | 'AI Usage'
  | 'Live Capture'
  | 'Gaming'
  | 'Entertainment'
  | 'Performance'
  | 'Privacy'
  | 'Storage'
  | 'Appearance';

const SETTINGS_TABS: { id: SettingsTab; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'General', icon: SettingsIcon },
  { id: 'AI Providers', icon: Bot },
  { id: 'AI Usage', icon: Activity },
  { id: 'Live Capture', icon: Eye },
  { id: 'Gaming', icon: Gamepad2 },
  { id: 'Entertainment', icon: Music },
  { id: 'Performance', icon: Cpu },
  { id: 'Privacy', icon: Shield },
  { id: 'Storage', icon: HardDrive },
  { id: 'Appearance', icon: Palette },
];

export const SettingsModule: React.FC = () => {
  const { settings, updateSettings, pushToast } = useSentinel();
  const [tab, setTab] = useState<SettingsTab>('General');
  const [testResult, setTestResult] = useState<string | null>(null);

  const handleTestProvider = async () => {
    setTestResult('Testing provider connection…');
    const res = await mockAIAdapter.testProviderConnection(settings.aiProviders.activeProvider);
    setTestResult(res.error ?? 'Connection check completed.');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Settings"
        subtitle="Configure SENTINEL shell behavior, AI budgets, Drive D: storage paths, privacy boundaries, and theme tokens."
        simulated
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Settings Left Rail */}
        <Panel className="lg:col-span-3 p-2 flex lg:flex-col gap-1 overflow-x-auto">
          {SETTINGS_TABS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  tab === item.id
                    ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)]'
                    : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.id}</span>
              </button>
            );
          })}
        </Panel>

        {/* Settings Detail Pane */}
        <Panel className="lg:col-span-9 p-5 space-y-4 text-xs">
          <h2 className="font-display text-base font-semibold text-[var(--sentinel-text)] pb-2 border-b border-[var(--sentinel-border)]">
            {tab}
          </h2>

          {tab === 'General' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>Language</span>
                <select
                  value={settings.general.language}
                  onChange={(e) =>
                    updateSettings({ ...settings, general: { ...settings.general, language: e.target.value } })
                  }
                  className="px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]"
                >
                  <option value="English (US)">English (US)</option>
                  <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span>Launch on Windows Startup</span>
                <ToggleSwitch
                  checked={settings.general.windowsStartup}
                  onChange={(v) => updateSettings({ ...settings, general: { ...settings.general, windowsStartup: v } })}
                  label="Windows startup"
                />
              </div>
              <div className="flex items-center justify-between">
                <span>Start Minimized to System Tray</span>
                <ToggleSwitch
                  checked={settings.general.startMinimized}
                  onChange={(v) => updateSettings({ ...settings, general: { ...settings.general, startMinimized: v } })}
                  label="Start minimized"
                />
              </div>
              <div className="flex items-center justify-between">
                <span>Close Button Behavior</span>
                <select
                  value={settings.general.closeBehavior}
                  onChange={(e) =>
                    updateSettings({
                      ...settings,
                      general: {
                        ...settings.general,
                        closeBehavior: e.target.value as 'Minimize to Tray' | 'Exit SENTINEL',
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]"
                >
                  <option value="Minimize to Tray">Minimize to Tray</option>
                  <option value="Exit SENTINEL">Exit SENTINEL</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span>Default Landing Page</span>
                <select
                  value={settings.general.defaultPage}
                  onChange={(e) =>
                    updateSettings({
                      ...settings,
                      general: { ...settings.general, defaultPage: e.target.value as NavSectionId },
                    })
                  }
                  className="px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]"
                >
                  <option value="overview">Overview</option>
                  <option value="gaming">Gaming</option>
                  <option value="assistant">AI Assistant</option>
                  <option value="computer">Computer</option>
                </select>
              </div>
            </div>
          )}

          {tab === 'AI Providers' && (
            <div className="space-y-3">
              <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                API keys are managed exclusively by SENTINEL Core environment/secrets and are never stored in frontend code or browser localStorage.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-[var(--sentinel-text-muted)]">Primary Provider</span>
                  <select
                    value={settings.aiProviders.activeProvider}
                    onChange={(e) =>
                      updateSettings({
                        ...settings,
                        aiProviders: {
                          ...settings.aiProviders,
                          activeProvider: e.target.value as typeof settings.aiProviders.activeProvider,
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]"
                  >
                    <option value="NVIDIA NIM">NVIDIA NIM</option>
                    <option value="OpenRouter">OpenRouter</option>
                    <option value="LiteLLM">LiteLLM</option>
                    <option value="Custom Compatible">Custom Compatible</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[var(--sentinel-text-muted)]">Fallback Provider</span>
                  <select
                    value={settings.aiProviders.fallbackProvider}
                    onChange={(e) =>
                      updateSettings({
                        ...settings,
                        aiProviders: {
                          ...settings.aiProviders,
                          fallbackProvider: e.target.value as typeof settings.aiProviders.fallbackProvider,
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]"
                  >
                    <option value="OpenRouter">OpenRouter</option>
                    <option value="LiteLLM">LiteLLM</option>
                    <option value="NVIDIA NIM">NVIDIA NIM</option>
                    <option value="None">None</option>
                  </select>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-[var(--sentinel-text-muted)]">Qwen Model Identifier</span>
                <input
                  type="text"
                  value={settings.aiProviders.qwenModel}
                  onChange={(e) =>
                    updateSettings({
                      ...settings,
                      aiProviders: { ...settings.aiProviders, qwenModel: e.target.value },
                    })
                  }
                  className="w-full px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] font-mono-tabular"
                />
              </label>
              <div className="flex items-center justify-between pt-2">
                <span className="text-[var(--sentinel-text-muted)]">
                  Core Key Status: Managed by SENTINEL Core (.env / keyring)
                </span>
                <button
                  type="button"
                  onClick={() => void handleTestProvider()}
                  className="px-3 py-1.5 rounded bg-[var(--sentinel-accent)] text-[#0B1120] font-semibold"
                >
                  Test Connection
                </button>
              </div>
              {testResult && <p className="text-[11px] text-[#F59E0B]">{testResult}</p>}
            </div>
          )}

          {tab === 'AI Usage' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>Local-First Processing (Prefer Polestar / Heuristic Engine)</span>
                <ToggleSwitch
                  checked={settings.aiUsage.localFirstProcessing}
                  onChange={(v) =>
                    updateSettings({ ...settings, aiUsage: { ...settings.aiUsage, localFirstProcessing: v } })
                  }
                  label="Local first"
                />
              </div>
              <div className="flex items-center justify-between">
                <span>Exception-Driven AI Only</span>
                <ToggleSwitch
                  checked={settings.aiUsage.exceptionDrivenAi}
                  onChange={(v) =>
                    updateSettings({ ...settings, aiUsage: { ...settings.aiUsage, exceptionDrivenAi: v } })
                  }
                  label="Exception driven AI"
                />
              </div>
              <div className="flex items-center justify-between">
                <span>Zero Idle AI Requests</span>
                <ToggleSwitch
                  checked={settings.aiUsage.zeroIdleRequests}
                  onChange={(v) =>
                    updateSettings({ ...settings, aiUsage: { ...settings.aiUsage, zeroIdleRequests: v } })
                  }
                  label="Zero idle requests"
                />
              </div>
              <div className="flex items-center justify-between">
                <span>Free-Provider-Only Mode</span>
                <ToggleSwitch
                  checked={settings.aiUsage.freeProviderOnly}
                  onChange={(v) =>
                    updateSettings({ ...settings, aiUsage: { ...settings.aiUsage, freeProviderOnly: v } })
                  }
                  label="Free provider only"
                />
              </div>
              <div className="flex items-center justify-between">
                <span>Cooldown ({settings.aiUsage.cooldownSec}s)</span>
                <input
                  type="range"
                  min={5}
                  max={60}
                  value={settings.aiUsage.cooldownSec}
                  onChange={(e) =>
                    updateSettings({
                      ...settings,
                      aiUsage: { ...settings.aiUsage, cooldownSec: Number(e.target.value) },
                    })
                  }
                  className="w-36 accent-[var(--sentinel-accent)]"
                />
              </div>
            </div>
          )}

          {tab === 'Live Capture' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>Adaptive Capture FPS ({settings.liveCapture.captureFps} FPS)</span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={settings.liveCapture.captureFps}
                  onChange={(e) =>
                    updateSettings({
                      ...settings,
                      liveCapture: { ...settings.liveCapture, captureFps: Number(e.target.value) },
                    })
                  }
                  className="w-36 accent-[var(--sentinel-accent)]"
                />
              </div>
              <div className="flex items-center justify-between">
                <span>Visual Change Detection</span>
                <ToggleSwitch
                  checked={settings.liveCapture.visualChangeDetection}
                  onChange={(v) =>
                    updateSettings({ ...settings, liveCapture: { ...settings.liveCapture, visualChangeDetection: v } })
                  }
                  label="Visual change detection"
                />
              </div>
              <div className="flex items-center justify-between">
                <span>Local OCR Engine</span>
                <ToggleSwitch
                  checked={settings.liveCapture.ocrEnabled}
                  onChange={(v) =>
                    updateSettings({ ...settings, liveCapture: { ...settings.liveCapture, ocrEnabled: v } })
                  }
                  label="OCR enabled"
                />
              </div>
            </div>
          )}

          {tab === 'Gaming' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>Default Guide Mode</span>
                <select
                  value={settings.gaming.defaultGuideMode}
                  onChange={(e) =>
                    updateSettings({
                      ...settings,
                      gaming: {
                        ...settings.gaming,
                        defaultGuideMode: e.target.value as typeof settings.gaming.defaultGuideMode,
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]"
                >
                  <option value="Quest Only">Quest Only</option>
                  <option value="Dungeon">Dungeon</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span>AI Correction Frequency</span>
                <select
                  value={settings.gaming.aiCorrectionFrequency}
                  onChange={(e) =>
                    updateSettings({
                      ...settings,
                      gaming: {
                        ...settings.gaming,
                        aiCorrectionFrequency: e.target.value as typeof settings.gaming.aiCorrectionFrequency,
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]"
                >
                  <option value="Exception Only">Exception Only</option>
                  <option value="Low">Low</option>
                  <option value="Balanced">Balanced</option>
                </select>
              </div>
            </div>
          )}

          {tab === 'Entertainment' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>Enable Audio Ducking during Voice</span>
                <ToggleSwitch
                  checked={settings.entertainment.duckingEnabled}
                  onChange={(v) =>
                    updateSettings({ ...settings, entertainment: { ...settings.entertainment, duckingEnabled: v } })
                  }
                  label="Audio ducking"
                />
              </div>
              <div>
                <p className="text-[var(--sentinel-text-muted)] mb-1">Configured Music Folders</p>
                {settings.entertainment.musicFolders.map((f) => (
                  <p key={f} className="font-mono-tabular py-1 text-[var(--sentinel-text)]">
                    {f}
                  </p>
                ))}
              </div>
            </div>
          )}

          {tab === 'Performance' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>Performance Profile</span>
                <select
                  value={settings.performance.profile}
                  onChange={(e) =>
                    updateSettings({
                      ...settings,
                      performance: { ...settings.performance, profile: e.target.value as PerformanceProfile },
                    })
                  }
                  className="px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]"
                >
                  <option value="Super Optimal">Super Optimal</option>
                  <option value="Balanced">Balanced</option>
                  <option value="Gaming">Gaming</option>
                  <option value="Power Saving">Power Saving</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span>Pause Telemetry Polling When Minimized</span>
                <ToggleSwitch
                  checked={settings.performance.pauseUiWhenMinimized}
                  onChange={(v) =>
                    updateSettings({
                      ...settings,
                      performance: { ...settings.performance, pauseUiWhenMinimized: v },
                    })
                  }
                  label="Pause UI when minimized"
                />
              </div>
            </div>
          )}

          {tab === 'Privacy' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>Screen Monitoring Permission</span>
                <ToggleSwitch
                  checked={settings.privacy.screenMonitoringPermitted}
                  onChange={(v) =>
                    updateSettings({ ...settings, privacy: { ...settings.privacy, screenMonitoringPermitted: v } })
                  }
                  label="Screen monitoring"
                />
              </div>
              <div className="flex items-center justify-between">
                <span>Microphone Permission (Desktop Host)</span>
                <ToggleSwitch
                  checked={settings.privacy.microphonePermitted}
                  onChange={(v) =>
                    updateSettings({ ...settings, privacy: { ...settings.privacy, microphonePermitted: v } })
                  }
                  label="Microphone permission"
                />
              </div>
              <div className="flex items-center justify-between">
                <span>External AI Context Upload Permission</span>
                <ToggleSwitch
                  checked={settings.privacy.externalAiUploadPermitted}
                  onChange={(v) =>
                    updateSettings({ ...settings, privacy: { ...settings.privacy, externalAiUploadPermitted: v } })
                  }
                  label="External AI upload"
                />
              </div>
            </div>
          )}

          {tab === 'Storage' && (
            <div className="space-y-3">
              <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                Preferred default storage paths on Drive D: to keep Drive C: System SSD uncluttered.
              </p>
              {(
                [
                  ['projectDir', 'Project Directory'],
                  ['databaseDir', 'Database Directory'],
                  ['cacheDir', 'Cache Directory'],
                  ['logDir', 'Log Directory'],
                  ['backupDir', 'Backup Directory'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="block space-y-1">
                  <span className="text-[var(--sentinel-text-muted)]">{label}</span>
                  <input
                    type="text"
                    value={settings.storage[key]}
                    onChange={(e) =>
                      updateSettings({
                        ...settings,
                        storage: { ...settings.storage, [key]: e.target.value },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] font-mono-tabular"
                  />
                </label>
              ))}
            </div>
          )}

          {tab === 'Appearance' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>Theme</span>
                <select
                  value={settings.appearance.theme}
                  onChange={(e) =>
                    updateSettings({
                      ...settings,
                      appearance: { ...settings.appearance, theme: e.target.value as ThemeMode },
                    })
                  }
                  className="px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]"
                >
                  <option value="dark">Dark (Deep Navy)</option>
                  <option value="light">Light</option>
                  <option value="system">System</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span>Accent Color</span>
                <select
                  value={settings.appearance.accent}
                  onChange={(e) =>
                    updateSettings({
                      ...settings,
                      appearance: { ...settings.appearance, accent: e.target.value as AccentPreset },
                    })
                  }
                  className="px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]"
                >
                  <option value="gold">SENTINEL Gold (#D4AF37)</option>
                  <option value="azure">Information Azure (#38BDF8)</option>
                  <option value="emerald">Emerald (#22C55E)</option>
                  <option value="amber">Amber (#F59E0B)</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span>Font Size</span>
                <select
                  value={settings.appearance.fontSize}
                  onChange={(e) =>
                    updateSettings({
                      ...settings,
                      appearance: {
                        ...settings.appearance,
                        fontSize: e.target.value as typeof settings.appearance.fontSize,
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]"
                >
                  <option value="Small">Small (13px)</option>
                  <option value="Medium">Medium (14px)</option>
                  <option value="Large">Large (15px)</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span>Reduced Motion</span>
                <ToggleSwitch
                  checked={settings.appearance.reducedMotion}
                  onChange={(v) =>
                    updateSettings({ ...settings, appearance: { ...settings.appearance, reducedMotion: v } })
                  }
                  label="Reduced motion"
                />
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-[var(--sentinel-border)] flex justify-end">
            <button
              type="button"
              onClick={() =>
                pushToast({
                  title: 'Settings Saved (Prototype)',
                  message: `${tab} preferences updated in frontend state.`,
                  category: 'Reminders',
                  priority: 'low',
                })
              }
              className="px-4 py-1.5 rounded bg-[var(--sentinel-accent)] text-[#0B1120] font-semibold"
            >
              Save Changes
            </button>
          </div>
        </Panel>
      </div>
    </div>
  );
};
