import React from 'react';
import {
  Bell,
  Maximize2,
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
    monitoringPaused,
    setActiveSection,
  } = useSentinel();

  const unreadCount = notifications.filter((n) => !n.read && !n.snoozed).length;

  return (
    <header className="h-11 shrink-0 flex items-center justify-between gap-4 px-3 border-b border-[var(--sentinel-border)] bg-[var(--sentinel-navy)] select-none">
      {/* Left Zone: Sidebar toggle + SENTINEL brand */}
      <div className="flex items-center gap-2.5 min-w-0 shrink-0">
        <button
          type="button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="p-1.5 rounded-md text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)] transition-colors"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('overview')}
          className="flex items-center gap-2 text-left whitespace-nowrap shrink-0"
        >
          <SentinelLogo size={18} />
          <span className="font-display text-sm font-semibold tracking-wider text-[var(--sentinel-text)]">
            SENTINEL
          </span>
        </button>
      </div>

      {/* Center Zone: Global Search */}
      <div className="flex-1 max-w-md min-w-0 hidden sm:flex items-center">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="w-full flex items-center justify-between gap-3 px-3 py-1.5 rounded-md border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-xs text-[var(--sentinel-text-muted)] hover:border-[var(--sentinel-border-strong)] hover:text-[var(--sentinel-text)] transition-colors"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Search modules, Polestar guides, memories, commands…</span>
          </span>
          <kbd className="font-mono-tabular text-[11px] text-[var(--sentinel-text-subtle)] shrink-0">Ctrl+K</kbd>
        </button>
      </div>

      {/* Right Zone: AI status, viewport preview preset, utilities & native window controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setActiveSection('assistant')}
          className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)] transition-colors whitespace-nowrap"
          title="AI Assistant status (Simulated)"
        >
          <Sparkles className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" />
          <span>{monitoringPaused ? 'Paused' : 'Qwen · Local-First'}</span>
        </button>

        {/* Viewport preset switcher for 1920x1080 / 1366x768 / Compact preview */}
        <label className="hidden md:flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[11px] text-[var(--sentinel-text-muted)]">
          <Monitor className="w-3 h-3 shrink-0" />
          <select
            aria-label="Desktop resolution preview"
            value={viewportMode}
            onChange={(e) => setViewportMode(e.target.value as WindowViewportMode)}
            className="bg-transparent text-[11px] text-[var(--sentinel-text)] focus:outline-none cursor-pointer"
          >
            <option value="responsive" className="bg-[#151E2E]">Fit Window</option>
            <option value="1920x1080" className="bg-[#151E2E]">1920×1080</option>
            <option value="1366x768" className="bg-[#151E2E]">1366×768</option>
            <option value="compact" className="bg-[#151E2E]">Compact</option>
          </select>
        </label>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="sm:hidden p-1.5 rounded-md text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
          aria-label="Global Search"
        >
          <Search className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setFloatingVoice((v) => ({ ...v, visible: !v.visible }))}
          title="Voice Assistant Preview"
          aria-label="Toggle Voice Assistant Preview"
          className={`p-1.5 rounded-md transition-colors ${
            floatingVoice.visible
              ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
              : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]'
          }`}
        >
          <Mic className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setNotificationsOpen(!notificationsOpen)}
          title="Notification Center"
          aria-label="Toggle Notification Center"
          className={`relative p-1.5 rounded-md transition-colors ${
            notificationsOpen
              ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
              : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]'
          }`}
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 flex items-center justify-center rounded-full bg-[var(--sentinel-accent)] text-[#0B1120] text-[10px] font-semibold font-mono-tabular">
              {unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTrayPreviewOpen(!trayPreviewOpen)}
          title="Windows System Tray Preview"
          className={`hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs border transition-colors whitespace-nowrap ${
            trayPreviewOpen
              ? 'border-[var(--sentinel-accent)] text-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)]'
              : 'border-[var(--sentinel-border)] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
          }`}
        >
          <span>Tray · {trayStatus}</span>
        </button>

        {/* Native Window Control Adapter Buttons */}
        <div className="flex items-center ml-1 pl-1.5 border-l border-[var(--sentinel-border)]">
          <button
            type="button"
            onClick={() => {
              mockNativeWindow.minimize();
              setWindowMinimized(true);
            }}
            title="Minimize window"
            aria-label="Minimize window"
            className="p-1.5 rounded text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)] transition-colors"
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
            className="p-1.5 rounded text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)] transition-colors"
          >
            {windowMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              mockNativeWindow.close();
              setCloseModalOpen(true);
            }}
            title="Close window"
            aria-label="Close window"
            className="p-1.5 rounded text-[var(--sentinel-text-muted)] hover:text-white hover:bg-[#EF4444] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
