import React from 'react';
import {
  Activity,
  Bot,
  Brain,
  Compass,
  Cpu,
  Eye,
  FolderKanban,
  Gamepad2,
  History,
  Music,
  Settings,
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import type { NavSectionId } from '../../types/sentinel';

interface NavEntry {
  id: NavSectionId;
  label: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavEntry[] = [
  { id: 'overview', label: 'Overview', shortcut: 'Alt+1', icon: Activity },
  { id: 'assistant', label: 'AI Assistant', shortcut: 'Alt+2', icon: Bot },
  { id: 'computer', label: 'Computer', shortcut: 'Alt+3', icon: Cpu },
  { id: 'gaming', label: 'Gaming', shortcut: 'Alt+4', icon: Gamepad2 },
  { id: 'entertainment', label: 'Entertainment', shortcut: 'Alt+5', icon: Music },
  { id: 'productivity', label: 'Productivity', shortcut: 'Alt+6', icon: FolderKanban },
  { id: 'live-intelligence', label: 'Live Intelligence', shortcut: 'Alt+7', icon: Eye },
  { id: 'memory', label: 'Smart Memory', shortcut: 'Alt+8', icon: Brain },
  { id: 'history', label: 'Activity History', shortcut: 'Alt+9', icon: History },
  { id: 'settings', label: 'Settings', shortcut: 'Alt+0', icon: Settings },
];

export const SidebarNav: React.FC = () => {
  const {
    activeSection,
    setActiveSection,
    sidebarCollapsed,
    metrics,
    isPlaying,
    captureStatus,
    gamingMode,
    floatingArrow,
    setFloatingArrow,
    floatingGuide,
    setFloatingGuide,
  } = useSentinel();

  const statusTextFor = (id: NavSectionId): string | null => {
    switch (id) {
      case 'computer':
        return `${metrics.cpuPercent}%`;
      case 'gaming':
        return gamingMode ? 'Active' : null;
      case 'entertainment':
        return isPlaying ? 'Playing' : null;
      case 'live-intelligence':
        return captureStatus === 'Active' ? 'Live' : 'Standby';
      default:
        return null;
    }
  };

  return (
    <aside
      aria-label="Primary Navigation"
      className={`shrink-0 flex flex-col justify-between border-r border-[var(--sentinel-border)] bg-[var(--sentinel-navy)] transition-[width] duration-150 ${
        sidebarCollapsed ? 'w-16' : 'w-56'
      }`}
    >
      <nav className="p-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          const badgeText = statusTextFor(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              title={sidebarCollapsed ? `${item.label} (${item.shortcut})` : item.shortcut}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-text)]'
                  : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-secondary)]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[var(--sentinel-accent)]' : 'text-[var(--sentinel-text-muted)]'
                  }`}
                />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!sidebarCollapsed && badgeText && (
                <span
                  className={`text-[11px] font-mono-tabular shrink-0 ${
                    active ? 'text-[var(--sentinel-accent)]' : 'text-[var(--sentinel-text-subtle)]'
                  }`}
                >
                  {badgeText}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Floating Overlay Quick Toggles */}
      <div className="p-2 border-t border-[var(--sentinel-border)] space-y-1">
        {!sidebarCollapsed && (
          <p className="px-2 pt-1 pb-0.5 text-[11px] text-[var(--sentinel-text-subtle)]">
            Floating Previews
          </p>
        )}
        <button
          type="button"
          onClick={() => setFloatingGuide((f) => ({ ...f, visible: !f.visible }))}
          title="Toggle Floating Quest Guide Window"
          className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap ${
            floatingGuide.visible
              ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
              : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-secondary)]'
          }`}
        >
          <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
          {!sidebarCollapsed && <span className="truncate">Quest Overlay</span>}
        </button>
        <button
          type="button"
          onClick={() => setFloatingArrow((f) => ({ ...f, visible: !f.visible }))}
          title="Toggle Floating Navigation Arrow"
          className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap ${
            floatingArrow.visible
              ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
              : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-secondary)]'
          }`}
        >
          <Compass className="w-3.5 h-3.5 shrink-0" />
          {!sidebarCollapsed && <span className="truncate">Nav Arrow</span>}
        </button>
      </div>
    </aside>
  );
};
