import React from 'react';
import {
  BellOff,
  Bot,
  Gamepad2,
  Gauge,
  Music,
  Pause,
  Play,
  Power,
  Settings,
  Shield,
  X,
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import type { TrayStatusState } from '../../types/sentinel';

const TRAY_STATES: TrayStatusState[] = [
  'Idle',
  'Monitoring',
  'Gaming',
  'AI processing',
  'Warning',
  'Paused',
  'Offline',
];

export const SystemTrayPreview: React.FC = () => {
  const {
    trayPreviewOpen,
    setTrayPreviewOpen,
    trayStatus,
    setTrayStatus,
    setActiveSection,
    gamingMode,
    setGamingMode,
    isPlaying,
    togglePlay,
    monitoringPaused,
    toggleMonitoring,
    dndEnabled,
    setDndEnabled,
    setCloseModalOpen,
    setWindowMinimized,
  } = useSentinel();

  if (!trayPreviewOpen) return null;

  const actions = [
    {
      label: 'Open SENTINEL',
      icon: Shield,
      onClick: () => {
        setWindowMinimized(false);
        setActiveSection('overview');
        setTrayPreviewOpen(false);
      },
    },
    {
      label: 'Ask Sentinel',
      icon: Bot,
      onClick: () => {
        setActiveSection('assistant');
        setTrayPreviewOpen(false);
      },
    },
    {
      label: `Gaming Mode (${gamingMode ? 'On' : 'Off'})`,
      icon: Gamepad2,
      onClick: () => {
        setGamingMode(!gamingMode);
        setTrayStatus(!gamingMode ? 'Gaming' : 'Monitoring');
      },
    },
    {
      label: 'Entertainment Mode',
      icon: Music,
      onClick: () => {
        setActiveSection('entertainment');
        setTrayPreviewOpen(false);
      },
    },
    {
      label: 'Performance Mode',
      icon: Gauge,
      onClick: () => {
        setActiveSection('computer');
        setTrayPreviewOpen(false);
      },
    },
    {
      label: isPlaying ? 'Pause Music' : 'Play Music',
      icon: isPlaying ? Pause : Play,
      onClick: () => togglePlay(),
    },
    {
      label: monitoringPaused ? 'Resume Monitoring' : 'Pause Monitoring',
      icon: monitoringPaused ? Play : Pause,
      onClick: () => toggleMonitoring(),
    },
    {
      label: `Do Not Disturb (${dndEnabled ? 'On' : 'Off'})`,
      icon: BellOff,
      onClick: () => setDndEnabled(!dndEnabled),
    },
    {
      label: 'Settings',
      icon: Settings,
      onClick: () => {
        setActiveSection('settings');
        setTrayPreviewOpen(false);
      },
    },
    {
      label: 'Exit SENTINEL',
      icon: Power,
      onClick: () => {
        setTrayPreviewOpen(false);
        setCloseModalOpen(true);
      },
    },
  ];

  return (
    <div className="fixed top-12 right-14 z-40 w-72 rounded-xl border border-white/[0.08] bg-[#131B2E]/95 backdrop-blur-md shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#0B1120]/85 border-b border-[var(--sentinel-border)]">
        <div>
          <p className="text-[12.5px] font-semibold text-[var(--sentinel-text)]">Windows System Tray</p>
          <p className="text-[10px] font-mono-tabular text-[var(--sentinel-text-subtle)]">Native shell menu · Codex bound</p>
        </div>
        <button
          type="button"
          onClick={() => setTrayPreviewOpen(false)}
          aria-label="Close tray preview"
          className="p-1 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Status State Preview Selector */}
      <div className="px-3.5 py-3 border-b border-[var(--sentinel-border)] bg-[#0F172A]/60">
        <p className="label-micro mb-2">
          Tray Status Indicator
        </p>
        <div className="flex flex-wrap gap-1">
          {TRAY_STATES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setTrayStatus(st)}
              className={`px-2 py-0.5 rounded-md text-[11px] transition-colors ${
                trayStatus === st
                  ? 'bg-[var(--sentinel-accent)] text-[#0B1120] font-semibold'
                  : 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="py-1.5">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.label}
              type="button"
              onClick={act.onClick}
              className="w-full flex items-center gap-2.5 px-3.5 py-1.5 text-[12px] text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)] transition-colors text-left"
            >
              <Icon className="w-3.5 h-3.5 text-[var(--sentinel-accent)] shrink-0" />
              <span>{act.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
