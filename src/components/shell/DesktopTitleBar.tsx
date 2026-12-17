import React from 'react';
import {
  Bell,
  Mic,
  Minimize2,
  Minus,
  Monitor,
  PanelLeft,
  Search,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { mockNativeWindow } from '../../adapters/mockAdapter';
import { SentinelLogo } from '../shared/SentinelLogo';
import type { WindowViewportMode } from '../../types/sentinel';

export const DesktopTitleBar: React.FC = () => {
  const {
    sidebarCollapsed,
    setSidebarCollapsed,
    viewportMode,
    setViewportMode,
    windowMaximized,
    setWindowMaximized,
    setWindowMinimized,
    setCloseModalOpen,
    setSearchOpen,
    notificationsOpen,
    setNotificationsOpen,
    notifications,
    trayPreviewOpen,
    setTrayPreviewOpen,
    trayStatus,
    floatingVoice,
    setFloatingVoice,
    liveIntelligenceState,
    aiAdvisorState,
    gamingMode,
    setActiveSection,
  } = useSentinel();

  const unreadCount = notifications.filter((n) => !n.read && !n.snoozed).length;

  return (
    <header className="h-11 shrink-0 flex items-center justify-between gap-3 pl-3 pr-0 border-b border-[var(--sentinel-border)] bg-[var(--sentinel-navy)] select-none">
      {/* Left Zone: Sidebar toggle + SENTINEL brand */}
      <div className="flex items-center gap-2.5 min-w-0 shrink-0">
        <button
          type="button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}
          aria-label={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}
          className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)] transition-colors"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('overview')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group pr-2"
        >
          <SentinelLogo size={20} />
          <span className="font-display text-[13px] font-semibold tracking-[0.16em] text-[var(--sentinel-text)] group-hover:text-[var(--sentinel-accent)] transition-colors">
            SENTINEL
          </span>
        </button>

        <span className="hidden xl:inline-flex items-center gap-2 pl-3 border-l border-[var(--sentinel-border)] text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              liveIntelligenceState === 'Active'
                ? 'bg-[#22C55E]'
                : liveIntelligenceState === 'Paused'
                ? 'bg-[#F59E0B]'
                : 'bg-[#EF4444]'
            }`}
          />
          {gamingMode ? 'Gaming Active · Live Intelligence' : `Live Intel · ${liveIntelligenceState}`}
        </span>
      </div>

      {/* Center Zone: Raycast-style Compact Command Trigger */}
      <div className="flex-1 max-w-md min-w-0 hidden sm:flex items-center">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="w-full h-8 flex items-center justify-between gap-2 px-3 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[12px] text-[var(--sentinel-text-muted)] hover:border-[var(--sentinel-border-strong)] hover:text-[var(--sentinel-text)] transition-colors"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 text-[var(--sentinel-accent)] shrink-0" />
            <span className="truncate">Command palette — jump to module, guide, track, or memory…</span>
          </span>
          <kbd className="font-mono-tabular text-[10px] px-1.5 py-0.5 rounded bg-[var(--sentinel-bg)] border border-[var(--sentinel-border)] text-[var(--sentinel-text-subtle)] shrink-0">
            Ctrl+K
          </kbd>
        </button>
      </div>

      {/* Right Zone: AI status, viewport preset, utilities & flush Windows caption buttons */}
      <div className="flex items-center h-full shrink-0">
        <div className="flex items-center gap-1.5 pr-2.5">
          <button
            type="button"
            onClick={() => setActiveSection('live-intelligence')}
            className="hidden lg:inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:border-[var(--sentinel-border-strong)] transition-colors whitespace-nowrap"
            title="Simulated Live Intelligence & Qwen Advisor status (Backend not connected)"
          >
            <Sparkles className="w-3 h-3 text-[var(--sentinel-accent)]" />
            <span>
              {liveIntelligenceState === 'Paused'
                ? 'Paused (Sim)'
                : liveIntelligenceState === 'Offline'
                ? 'Offline (Sim)'
                : aiAdvisorState === 'Standby'
                ? 'Qwen Standby (Sim)'
                : `Qwen ${aiAdvisorState} (Sim)`}
            </span>
          </button>

          <label className="hidden md:flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[11px] text-[var(--sentinel-text-muted)]">
            <Monitor className="w-3 h-3 shrink-0" />
            <select
              aria-label="Desktop resolution preview"
              value={viewportMode}
              onChange={(e) => setViewportMode(e.target.value as WindowViewportMode)}
              className="bg-transparent text-[11px] font-mono-tabular text-[var(--sentinel-text)] focus:outline-none cursor-pointer"
            >
              <option value="responsive" className="bg-[#131B2E]">Fit Window</option>
              <option value="1280x720" className="bg-[#131B2E]">1280×720</option>
              <option value="1366x768" className="bg-[#131B2E]">1366×768</option>
              <option value="1920x1080" className="bg-[#131B2E]">1920×1080</option>
              <option value="2560x1440" className="bg-[#131B2E]">2560×1440</option>
              <option value="compact" className="bg-[#131B2E]">Compact</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="sm:hidden p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
            aria-label="Global Search"
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setFloatingVoice((v) => ({ ...v, visible: !v.visible }))}
            title="Voice Assistant Preview"
            aria-label="Toggle Voice Assistant Preview"
            className={`p-1.5 rounded-lg transition-colors ${
              floatingVoice.visible
                ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            title="Notification Center"
            aria-label="Toggle Notification Center"
            className={`relative p-1.5 rounded-lg transition-colors ${
              notificationsOpen
                ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] px-0.5 flex items-center justify-center rounded-full bg-[var(--sentinel-accent)] text-[#0B1120] text-[9px] font-bold font-mono-tabular">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTrayPreviewOpen(!trayPreviewOpen)}
            title="Windows System Tray Preview"
            className={`hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-[11px] font-mono-tabular border transition-colors whitespace-nowrap ${
              trayPreviewOpen
                ? 'border-[var(--sentinel-accent)]/40 text-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)]'
                : 'border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
            }`}
          >
            <span>Tray · {trayStatus}</span>
          </button>
        </div>

        {/* Flush Native Windows Caption Controls */}
        <div className="flex items-center h-full border-l border-[var(--sentinel-border)]">
          <button
            type="button"
            onClick={() => {
              mockNativeWindow.minimize();
              setWindowMinimized(true);
            }}
            title="Minimize window"
            aria-label="Minimize window"
            className="w-11 h-full flex items-center justify-center text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-white/10 transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              mockNativeWindow.maximizeOrRestore();
              setWindowMaximized(!windowMaximized);
            }}
            title={windowMaximized ? 'Restore window' : 'Maximize window'}
            aria-label={windowMaximized ? 'Restore window' : 'Maximize window'}
            className="w-11 h-full flex items-center justify-center text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-white/10 transition-colors"
          >
            {windowMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Square className="w-3 h-3" />}
          </button>
          <button
            type="button"
            onClick={() => {
              mockNativeWindow.close();
              setCloseModalOpen(true);
            }}
            title="Close window"
            aria-label="Close window"
            className="w-11 h-full flex items-center justify-center text-[var(--sentinel-text-muted)] hover:text-white hover:bg-[#EF4444] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
