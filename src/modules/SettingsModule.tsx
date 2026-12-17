import React, { useState } from 'react';
import {
  Activity,
  Bot,
  Cpu,
  Eye,
  Gamepad2,
  Globe,
  HardDrive,
  Music,
  Palette,
  Settings as SettingsIcon,
  Shield,
} from 'lucide-react';
import { mockAIAdapter, mockInternetResearch } from '../adapters/mockAdapter';
import { useSentinel } from '../context/SentinelContext';
import type { AccentPreset, NavSectionId, PerformanceProfile, SearchProvider, ThemeMode } from '../types/sentinel';
import { SectionHeader, ToggleSwitch } from '../components/shared/UiPrimitives';

type SettingsTab =
  | 'General'
  | 'AI Providers'
  | 'AI Usage'
  | 'Internet'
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
  { id: 'Internet', icon: Globe },
  { id: 'Live Capture', icon: Eye },
  { id: 'Gaming', icon: Gamepad2 },
  { id: 'Entertainment', icon: Music },
  { id: 'Performance', icon: Cpu },
  { id: 'Privacy', icon: Shield },
  { id: 'Storage', icon: HardDrive },
  { id: 'Appearance', icon: Palette },
];

export const SettingsModule: React.FC = () => {
  const { settings, updateSettings, pushToast, internetOnline, setInternetOnline, setResearchHistory } = useSentinel();
  const [tab, setTab] = useState<SettingsTab>('General');
  const [testResult, setTestResult] = useState<string | null>(null);
  const [allowedDomainInput, setAllowedDomainInput] = useState('');
  const [blockedDomainInput, setBlockedDomainInput] = useState('');

  const handleTestProvider = async () => {
    setTestResult('Testing provider connection…');
    const res = await mockAIAdapter.testProviderConnection(settings.aiProviders.activeProvider);
    setTestResult(res.error ?? 'Connection check completed.');
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Settings"
        subtitle="Configure SENTINEL shell behavior, AI budgets, Drive D: storage paths, privacy boundaries, and theme tokens."
        simulated
        actions={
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
            className="px-4 py-1.5 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[12px] font-semibold hover:bg-[var(--sentinel-accent-bright)] transition-colors"
          >
            Save Changes
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Settings Category Rail */}
        <aside className="lg:col-span-3 matte-card p-2 flex lg:flex-col gap-1 overflow-x-auto">
          {SETTINGS_TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-[10px] text-[12.5px] font-medium whitespace-nowrap text-left transition-colors ${
                  active
                    ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)] border border-[var(--sentinel-accent)]/25'
                    : 'text-[var(--sentinel-text-muted)] border border-transparent hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.id}</span>
              </button>
            );
          })}
        </aside>

        {/* Right Detail Configuration Pane */}
        <section className="lg:col-span-9 matte-card overflow-hidden text-[12.5px]">
          <div className="px-6 py-4 border-b border-[var(--sentinel-border)] flex items-center justify-between">
            <h2 className="font-display text-[15px] font-semibold text-[var(--sentinel-text)]">{tab}</h2>
            <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)]">
              Host Preference Profile
            </span>
          </div>

          <div className="p-6 max-w-4xl space-y-5">
            {tab === 'General' && (
              <div className="divide-y divide-[var(--sentinel-border)]">
                <div className="flex items-center justify-between py-3.5 first:pt-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Language</span>
                  <select
                    value={settings.general.language}
                    onChange={(e) =>
                      updateSettings({ ...settings, general: { ...settings.general, language: e.target.value } })
                    }
                    className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                  >
                    <option value="English (US)">English (US)</option>
                    <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                  </select>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Launch on Windows Startup</span>
                  <ToggleSwitch
                    checked={settings.general.windowsStartup}
                    onChange={(v) => updateSettings({ ...settings, general: { ...settings.general, windowsStartup: v } })}
                    label="Windows startup"
                  />
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Start Minimized to System Tray</span>
                  <ToggleSwitch
                    checked={settings.general.startMinimized}
                    onChange={(v) => updateSettings({ ...settings, general: { ...settings.general, startMinimized: v } })}
                    label="Start minimized"
                  />
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Close Button Behavior</span>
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
                    className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                  >
                    <option value="Minimize to Tray">Minimize to Tray</option>
                    <option value="Exit SENTINEL">Exit SENTINEL</option>
                  </select>
                </div>
                <div className="flex items-center justify-between py-3.5 last:pb-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Default Landing Page</span>
                  <select
                    value={settings.general.defaultPage}
                    onChange={(e) =>
                      updateSettings({
                        ...settings,
                        general: { ...settings.general, defaultPage: e.target.value as NavSectionId },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                  >
                    <option value="overview">Overview</option>
                    <option value="gaming">Gaming</option>
                    <option value="assistant">AI Assistant</option>
                    <option value="computer">Computer</option>
                    <option value="internet-intelligence">Internet Research</option>
                    <option value="browser">Web Browser</option>
                  </select>
                </div>
              </div>
            )}

            {tab === 'AI Providers' && (
              <div className="space-y-4">
                <p className="text-[12px] text-[var(--sentinel-text-muted)] px-4 py-3 rounded-xl border border-[var(--sentinel-border)] bg-[#0B1120]/45">
                  API keys are managed exclusively by SENTINEL Core environment/secrets and are never stored in frontend code or browser localStorage.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1.5">
                    <span className="text-[var(--sentinel-text-muted)] font-medium">Primary Provider</span>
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
                      className="w-full px-3 py-2 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)]"
                    >
                      <option value="NVIDIA NIM">NVIDIA NIM</option>
                      <option value="OpenRouter">OpenRouter</option>
                      <option value="LiteLLM">LiteLLM</option>
                      <option value="Custom Compatible">Custom Compatible</option>
                    </select>
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-[var(--sentinel-text-muted)] font-medium">Fallback Provider</span>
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
                      className="w-full px-3 py-2 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)]"
                    >
                      <option value="OpenRouter">OpenRouter</option>
                      <option value="LiteLLM">LiteLLM</option>
                      <option value="NVIDIA NIM">NVIDIA NIM</option>
                      <option value="None">None</option>
                    </select>
                  </label>
                </div>
                <label className="block space-y-1.5">
                  <span className="text-[var(--sentinel-text-muted)] font-medium">Qwen Model Identifier</span>
                  <input
                    type="text"
                    value={settings.aiProviders.qwenModel}
                    onChange={(e) =>
                      updateSettings({
                        ...settings,
                        aiProviders: { ...settings.aiProviders, qwenModel: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] font-mono-tabular"
                  />
                </label>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--sentinel-border)]">
                  <span className="text-[var(--sentinel-text-muted)]">
                    Core Key Status: Managed by SENTINEL Core (.env / keyring)
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleTestProvider()}
                    className="px-4 py-1.5 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] font-semibold hover:bg-[var(--sentinel-accent-bright)] transition-colors"
                  >
                    Test Connection
                  </button>
                </div>
                {testResult && <p className="text-[12px] text-[#F59E0B]">{testResult}</p>}
              </div>
            )}

            {tab === 'AI Usage' && (
              <div className="divide-y divide-[var(--sentinel-border)]">
                <div className="flex items-center justify-between py-3.5 first:pt-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">
                    Local-First Processing (Prefer Polestar / Heuristic Engine)
                  </span>
                  <ToggleSwitch
                    checked={settings.aiUsage.localFirstProcessing}
                    onChange={(v) =>
                      updateSettings({ ...settings, aiUsage: { ...settings.aiUsage, localFirstProcessing: v } })
                    }
                    label="Local first"
                  />
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Exception-Driven AI Only</span>
                  <ToggleSwitch
                    checked={settings.aiUsage.exceptionDrivenAi}
                    onChange={(v) =>
                      updateSettings({ ...settings, aiUsage: { ...settings.aiUsage, exceptionDrivenAi: v } })
                    }
                    label="Exception driven AI"
                  />
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Zero Idle AI Requests</span>
                  <ToggleSwitch
                    checked={settings.aiUsage.zeroIdleRequests}
                    onChange={(v) =>
                      updateSettings({ ...settings, aiUsage: { ...settings.aiUsage, zeroIdleRequests: v } })
                    }
                    label="Zero idle requests"
                  />
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Free-Provider-Only Mode</span>
                  <ToggleSwitch
                    checked={settings.aiUsage.freeProviderOnly}
                    onChange={(v) =>
                      updateSettings({ ...settings, aiUsage: { ...settings.aiUsage, freeProviderOnly: v } })
                    }
                    label="Free provider only"
                  />
                </div>
                <div className="flex items-center justify-between py-3.5 last:pb-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">
                    Cooldown (<span className="font-mono-tabular">{settings.aiUsage.cooldownSec}s</span>)
                  </span>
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
                    className="w-40 accent-[var(--sentinel-accent)]"
                  />
                </div>
              </div>
            )}

            {tab === 'Internet' && (
              <div className="space-y-5">
                <div className="px-4 py-3 rounded-xl border border-[var(--sentinel-border)] bg-[#0B1120]/45 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-[12px] font-medium text-[var(--sentinel-text)]">
                      Internet Access & Local-First Policy
                    </p>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                      SENTINEL prioritizes local memory & documentation first. Screenshots and private files are never uploaded without explicit permission.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInternetOnline(!internetOnline)}
                    className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[11.5px] font-medium text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]/60"
                  >
                    Link Simulation: {internetOnline ? 'Online' : 'Offline'}
                  </button>
                </div>

                <div className="divide-y divide-[var(--sentinel-border)]">
                  <div className="flex items-center justify-between py-3.5">
                    <div>
                      <span className="text-[13px] text-[var(--sentinel-text)]">Enable Internet Access</span>
                      <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                        Master switch for Web Search, Website Reader, GitHub Explorer, and Browser.
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={settings.internet.enabled}
                      onChange={(v) => updateSettings({ ...settings, internet: { ...settings.internet, enabled: v } })}
                      label="Enable internet access"
                    />
                  </div>

                  <div className="flex items-center justify-between py-3.5">
                    <div>
                      <span className="text-[13px] text-[var(--sentinel-text)]">
                        Automatic Research When Local Info Insufficient
                      </span>
                      <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                        Only triggers after local knowledge and Smart Memory fail to resolve a query.
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={settings.internet.autoResearchWhenInsufficient}
                      onChange={(v) =>
                        updateSettings({
                          ...settings,
                          internet: { ...settings.internet, autoResearchWhenInsufficient: v },
                        })
                      }
                      label="Automatic research when local insufficient"
                    />
                  </div>

                  <div className="flex items-center justify-between py-3.5">
                    <span className="text-[13px] text-[var(--sentinel-text)]">Search Provider</span>
                    <select
                      value={settings.internet.searchProvider}
                      onChange={(e) =>
                        updateSettings({
                          ...settings,
                          internet: { ...settings.internet, searchProvider: e.target.value as SearchProvider },
                        })
                      }
                      className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                    >
                      <option value="DuckDuckGo">DuckDuckGo</option>
                      <option value="Brave Search">Brave Search</option>
                      <option value="SearXNG (Self-Hosted)">SearXNG (Self-Hosted)</option>
                      <option value="Tavily (Free Tier)">Tavily (Free Tier)</option>
                      <option value="GitHub REST/GraphQL">GitHub REST/GraphQL</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between py-3.5">
                    <span className="text-[13px] text-[var(--sentinel-text)]">Free-Provider-Only Mode</span>
                    <ToggleSwitch
                      checked={settings.internet.freeProviderOnly}
                      onChange={(v) =>
                        updateSettings({ ...settings, internet: { ...settings.internet, freeProviderOnly: v } })
                      }
                      label="Free provider only internet"
                    />
                  </div>

                  <div className="flex items-center justify-between py-3.5">
                    <span className="text-[13px] text-[var(--sentinel-text)]">
                      Request Timeout (<span className="font-mono-tabular">{settings.internet.requestTimeoutSec}s</span>)
                    </span>
                    <input
                      type="range"
                      min={5}
                      max={45}
                      value={settings.internet.requestTimeoutSec}
                      onChange={(e) =>
                        updateSettings({
                          ...settings,
                          internet: { ...settings.internet, requestTimeoutSec: Number(e.target.value) },
                        })
                      }
                      className="w-40 accent-[var(--sentinel-accent)]"
                    />
                  </div>

                  <div className="flex items-center justify-between py-3.5">
                    <div>
                      <span className="text-[13px] text-[var(--sentinel-text)]">Network Usage Today</span>
                      <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                        Zero unnecessary background polling enabled
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tabular text-[13px] text-[var(--sentinel-accent)]">
                        {settings.internet.networkUsageMbToday.toFixed(1)} MB
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSettings({ ...settings, internet: { ...settings.internet, networkUsageMbToday: 0 } })
                        }
                        className="px-2.5 py-1 rounded-lg border border-[var(--sentinel-border)] text-[11px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-3.5">
                    <span className="text-[13px] text-[var(--sentinel-text)]">Download Permissions</span>
                    <select
                      value={settings.internet.downloadPermission}
                      onChange={(e) =>
                        updateSettings({
                          ...settings,
                          internet: {
                            ...settings.internet,
                            downloadPermission: e.target.value as typeof settings.internet.downloadPermission,
                          },
                        })
                      }
                      className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                    >
                      <option value="Block Executables">Block Executables (Recommended)</option>
                      <option value="Always Ask">Always Ask Before Download</option>
                      <option value="Disabled">Disabled</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between py-3.5">
                    <div>
                      <span className="text-[13px] text-[var(--sentinel-text)]">Save Research History</span>
                      <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                        Retain verified research reports locally on Drive D:
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setResearchHistory([]);
                          pushToast({
                            title: 'Research History Cleared',
                            message: 'Local web research history entries removed.',
                            category: 'Reminders',
                            priority: 'low',
                          });
                        }}
                        className="px-2.5 py-1 rounded-lg border border-[var(--sentinel-border)] text-[11px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                      >
                        Clear History
                      </button>
                      <ToggleSwitch
                        checked={settings.internet.keepResearchHistory}
                        onChange={(v) =>
                          updateSettings({ ...settings, internet: { ...settings.internet, keepResearchHistory: v } })
                        }
                        label="Keep research history"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-3.5">
                    <div>
                      <span className="text-[13px] text-[var(--sentinel-text)]">
                        Web Cache Management (
                        <span className="font-mono-tabular">{settings.internet.cacheSizeMb.toFixed(1)} MB</span>)
                      </span>
                      <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                        Reduces repeated network requests for docs and GitHub metadata
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          void mockInternetResearch.clearCache();
                          updateSettings({ ...settings, internet: { ...settings.internet, cacheSizeMb: 0 } });
                          pushToast({
                            title: 'Web Cache Purged',
                            message: 'Simulated reader & research cache cleared.',
                            category: 'Reminders',
                            priority: 'low',
                          });
                        }}
                        className="px-2.5 py-1 rounded-lg border border-[var(--sentinel-border)] text-[11px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                      >
                        Clear Cache
                      </button>
                      <ToggleSwitch
                        checked={settings.internet.cacheEnabled}
                        onChange={(v) =>
                          updateSettings({ ...settings, internet: { ...settings.internet, cacheEnabled: v } })
                        }
                        label="Enable web cache"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-3.5">
                    <div>
                      <span className="text-[13px] text-[var(--sentinel-text)]">
                        External Data-Sharing Permission (Strict Opt-In)
                      </span>
                      <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                        Default off: never transmit screenshots, local memory, or private files externally
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={settings.internet.externalDataSharingPermitted}
                      onChange={(v) =>
                        updateSettings({
                          ...settings,
                          internet: { ...settings.internet, externalDataSharingPermitted: v },
                        })
                      }
                      label="External data sharing"
                    />
                  </div>
                </div>

                {/* Domain Permissions Split */}
                <div className="grid grid-cols-1 md:grid-cols-2 border border-[var(--sentinel-border)] rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[var(--sentinel-border)]">
                  <div className="p-4 bg-[#0B1120]/30 space-y-2.5">
                    <p className="font-medium text-[var(--sentinel-text)]">Allowed Domains</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={allowedDomainInput}
                        onChange={(e) => setAllowedDomainInput(e.target.value)}
                        placeholder="e.g. docs.python.org"
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const d = allowedDomainInput.trim().toLowerCase();
                          if (!d || settings.internet.allowedDomains.includes(d)) return;
                          updateSettings({
                            ...settings,
                            internet: {
                              ...settings.internet,
                              allowedDomains: [...settings.internet.allowedDomains, d],
                            },
                          });
                          setAllowedDomainInput('');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[var(--sentinel-elevated)] border border-[var(--sentinel-border)] text-[12px] text-[var(--sentinel-text)]"
                      >
                        Add
                      </button>
                    </div>
                    <div className="space-y-1 max-h-28 overflow-y-auto">
                      {settings.internet.allowedDomains.map((dom) => (
                        <div key={dom} className="flex items-center justify-between text-[12px] font-mono-tabular py-0.5">
                          <span className="text-[var(--sentinel-text-muted)]">{dom}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateSettings({
                                ...settings,
                                internet: {
                                  ...settings.internet,
                                  allowedDomains: settings.internet.allowedDomains.filter((x) => x !== dom),
                                },
                              })
                            }
                            className="text-[11px] text-[#F87171] hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 bg-[#0B1120]/30 space-y-2.5">
                    <p className="font-medium text-[var(--sentinel-text)]">Blocked Domains</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={blockedDomainInput}
                        onChange={(e) => setBlockedDomainInput(e.target.value)}
                        placeholder="e.g. untrusted-mirror.example"
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const d = blockedDomainInput.trim().toLowerCase();
                          if (!d || settings.internet.blockedDomains.includes(d)) return;
                          updateSettings({
                            ...settings,
                            internet: {
                              ...settings.internet,
                              blockedDomains: [...settings.internet.blockedDomains, d],
                            },
                          });
                          setBlockedDomainInput('');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[var(--sentinel-elevated)] border border-[var(--sentinel-border)] text-[12px] text-[var(--sentinel-text)]"
                      >
                        Block
                      </button>
                    </div>
                    <div className="space-y-1 max-h-28 overflow-y-auto">
                      {settings.internet.blockedDomains.map((dom) => (
                        <div key={dom} className="flex items-center justify-between text-[12px] font-mono-tabular py-0.5">
                          <span className="text-[#F87171]">{dom}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateSettings({
                                ...settings,
                                internet: {
                                  ...settings.internet,
                                  blockedDomains: settings.internet.blockedDomains.filter((x) => x !== dom),
                                },
                              })
                            }
                            className="text-[11px] text-[var(--sentinel-text-muted)] hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'Live Capture' && (
              <div className="divide-y divide-[var(--sentinel-border)]">
                <div className="flex items-center justify-between py-3.5 first:pt-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">
                    Adaptive Capture FPS (<span className="font-mono-tabular">{settings.liveCapture.captureFps} FPS</span>)
                  </span>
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
                    className="w-40 accent-[var(--sentinel-accent)]"
                  />
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Visual Change Detection</span>
                  <ToggleSwitch
                    checked={settings.liveCapture.visualChangeDetection}
                    onChange={(v) =>
                      updateSettings({ ...settings, liveCapture: { ...settings.liveCapture, visualChangeDetection: v } })
                    }
                    label="Visual change detection"
                  />
                </div>
                <div className="flex items-center justify-between py-3.5 last:pb-0">
                  <div>
                    <span className="text-[13px] text-[var(--sentinel-text)]">
                      RapidOCR (Internal Extraction Component)
                    </span>
                    <p className="text-[11.5px] text-[var(--sentinel-text-muted)]">
                      Sub-component inside Live Intelligence; runs in RAM only alongside visual change detection.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={settings.liveCapture.ocrEnabled}
                    onChange={(v) =>
                      updateSettings({ ...settings, liveCapture: { ...settings.liveCapture, ocrEnabled: v } })
                    }
                    label="RapidOCR enabled"
                  />
                </div>
              </div>
            )}

            {tab === 'Gaming' && (
              <div className="divide-y divide-[var(--sentinel-border)]">
                <div className="flex items-center justify-between py-3.5 first:pt-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Default Guide Mode</span>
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
                    className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                  >
                    <option value="Quest Only">Quest Only</option>
                    <option value="Dungeon">Dungeon</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div className="flex items-center justify-between py-3.5 last:pb-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">AI Correction Frequency</span>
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
                    className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                  >
                    <option value="Exception Only">Exception Only</option>
                    <option value="Low">Low</option>
                    <option value="Balanced">Balanced</option>
                  </select>
                </div>
              </div>
            )}

            {tab === 'Entertainment' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-[var(--sentinel-border)]">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Enable Audio Ducking during Voice</span>
                  <ToggleSwitch
                    checked={settings.entertainment.duckingEnabled}
                    onChange={(v) =>
                      updateSettings({ ...settings, entertainment: { ...settings.entertainment, duckingEnabled: v } })
                    }
                    label="Audio ducking"
                  />
                </div>
                <div className="p-4 rounded-xl border border-[var(--sentinel-border)] bg-[#0B1120]/40">
                  <p className="text-[var(--sentinel-text-muted)] mb-2 font-medium">Configured Music Folders</p>
                  {settings.entertainment.musicFolders.map((f) => (
                    <p key={f} className="font-mono-tabular py-1 text-[var(--sentinel-text)]">
                      {f}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {tab === 'Performance' && (
              <div className="divide-y divide-[var(--sentinel-border)]">
                <div className="flex items-center justify-between py-3.5 first:pt-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Performance Profile</span>
                  <select
                    value={settings.performance.profile}
                    onChange={(e) =>
                      updateSettings({
                        ...settings,
                        performance: { ...settings.performance, profile: e.target.value as PerformanceProfile },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                  >
                    <option value="Super Optimal">Super Optimal</option>
                    <option value="Balanced">Balanced</option>
                    <option value="Gaming">Gaming</option>
                    <option value="Power Saving">Power Saving</option>
                  </select>
                </div>
                <div className="flex items-center justify-between py-3.5 last:pb-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">
                    Pause Telemetry Polling When Minimized
                  </span>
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
              <div className="divide-y divide-[var(--sentinel-border)]">
                <div className="flex items-center justify-between py-3.5 first:pt-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Screen Monitoring Permission</span>
                  <ToggleSwitch
                    checked={settings.privacy.screenMonitoringPermitted}
                    onChange={(v) =>
                      updateSettings({ ...settings, privacy: { ...settings.privacy, screenMonitoringPermitted: v } })
                    }
                    label="Screen monitoring"
                  />
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Microphone Permission (Desktop Host)</span>
                  <ToggleSwitch
                    checked={settings.privacy.microphonePermitted}
                    onChange={(v) =>
                      updateSettings({ ...settings, privacy: { ...settings.privacy, microphonePermitted: v } })
                    }
                    label="Microphone permission"
                  />
                </div>
                <div className="flex items-center justify-between py-3.5 last:pb-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">
                    External AI Context Upload Permission
                  </span>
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
              <div className="space-y-4">
                <p className="text-[12px] text-[var(--sentinel-text-muted)]">
                  Preferred default storage paths on Drive D: to keep Drive C: System SSD uncluttered.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(
                    [
                      ['projectDir', 'Project Directory'],
                      ['databaseDir', 'Database Directory'],
                      ['cacheDir', 'Cache Directory'],
                      ['logDir', 'Log Directory'],
                      ['backupDir', 'Backup Directory'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="block space-y-1.5">
                      <span className="text-[var(--sentinel-text-muted)] font-medium">{label}</span>
                      <input
                        type="text"
                        value={settings.storage[key]}
                        onChange={(e) =>
                          updateSettings({
                            ...settings,
                            storage: { ...settings.storage, [key]: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] font-mono-tabular"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {tab === 'Appearance' && (
              <div className="divide-y divide-[var(--sentinel-border)]">
                <div className="flex items-center justify-between py-3.5 first:pt-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Theme</span>
                  <select
                    value={settings.appearance.theme}
                    onChange={(e) =>
                      updateSettings({
                        ...settings,
                        appearance: { ...settings.appearance, theme: e.target.value as ThemeMode },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                  >
                    <option value="dark">Dark (Charcoal Obsidian)</option>
                    <option value="light">Light</option>
                    <option value="system">System</option>
                  </select>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Accent Color</span>
                  <select
                    value={settings.appearance.accent}
                    onChange={(e) =>
                      updateSettings({
                        ...settings,
                        appearance: { ...settings.appearance, accent: e.target.value as AccentPreset },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                  >
                    <option value="gold">SENTINEL Champagne Gold (#DFC484)</option>
                    <option value="azure">Information Azure (#60A5FA)</option>
                    <option value="emerald">Emerald (#34D399)</option>
                    <option value="amber">Amber (#FBBF24)</option>
                  </select>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Font Size</span>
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
                    className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[12px]"
                  >
                    <option value="Small">Small (13px)</option>
                    <option value="Medium">Medium (14px)</option>
                    <option value="Large">Large (15px)</option>
                  </select>
                </div>
                <div className="flex items-center justify-between py-3.5 last:pb-0">
                  <span className="text-[13px] text-[var(--sentinel-text)]">Reduced Motion</span>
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
          </div>
        </section>
      </div>
    </div>
  );
};
