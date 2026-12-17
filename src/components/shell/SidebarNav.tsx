import React from 'react';
import {
  Activity,
  AppWindow,
  Bot,
  Brain,
  Compass,
  Cpu,
  Eye,
  FolderKanban,
  Gamepad2,
  Globe,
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

const NAV_GROUPS: { groupLabel: string; items: NavEntry[] }[] = [
  {
    groupLabel: 'Companion',
    items: [
      { id: 'overview', label: 'Overview', shortcut: 'Alt+1', icon: Activity },
      { id: 'assistant', label: 'AI Assistant', shortcut: 'Alt+2', icon: Bot },
      { id: 'live-intelligence', label: 'Live Intelligence', shortcut: 'Alt+7', icon: Eye },
      { id: 'memory', label: 'Smart Memory', shortcut: 'Alt+8', icon: Brain },
      { id: 'internet-intelligence', label: 'Internet Research', shortcut: 'Alt+I', icon: Globe },
    ],
  },
  {
    groupLabel: 'Experiences',
    items: [
      { id: 'gaming', label: 'Gaming', shortcut: 'Alt+4', icon: Gamepad2 },
      { id: 'entertainment', label: 'Entertainment', shortcut: 'Alt+5', icon: Music },
      { id: 'productivity', label: 'Productivity', shortcut: 'Alt+6', icon: FolderKanban },
      { id: 'browser', label: 'Web Browser', shortcut: 'Alt+B', icon: AppWindow },
    ],
  },
  {
    groupLabel: 'System',
    items: [
      { id: 'computer', label: 'Computer', shortcut: 'Alt+3', icon: Cpu },
      { id: 'history', label: 'Activity History', shortcut: 'Alt+9', icon: History },
      { id: 'settings', label: 'Settings', shortcut: 'Alt+0', icon: Settings },
    ],
  },
];

export const SidebarNav: React.FC = () => {
  const {
    activeSection,
    setActiveSection,
    sidebarCollapsed,
    metrics,
    isPlaying,
    liveIntelligenceState,
    guideEngineState,
    gamingMode,
    floatingArrow,
    setFloatingArrow,
    floatingGuide,
    setFloatingGuide,
    internetOnline,
    settings,
  } = useSentinel();

  const statusTextFor = (id: NavSectionId): string | null => {
    switch (id) {
      case 'computer':
        return `${metrics.cpuPercent}%`;
      case 'gaming':
        return gamingMode ? guideEngineState : null;
      case 'entertainment':
        return isPlaying ? 'Playing' : null;
      case 'live-intelligence':
        return liveIntelligenceState;
      case 'internet-intelligence':
        if (!settings.internet.enabled) return 'Off';
        return internetOnline ? 'Online' : 'Offline';
      case 'browser':
        return activeSection === 'browser' ? 'Active' : null;
      default:
        return null;
    }
  };

  return (
    <aside
      aria-label="Primary Navigation"
      className={`shrink-0 flex flex-col justify-between border-r border-[var(--sentinel-border)] bg-[var(--sentinel-navy)] transition-[width] duration-150 select-none ${
        sidebarCollapsed ? 'w-16' : 'w-60'
      }`}
    >
      <nav className="py-3 px-2.5 space-y-5 overflow-y-auto flex-1 min-h-0">
        {NAV_GROUPS.map((group) => (
          <div key={group.groupLabel} className="space-y-1">
            {!sidebarCollapsed && (
              <p className="label-micro px-2.5 pb-1">
                {group.groupLabel}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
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
                    className={`w-full flex items-center ${
                      sidebarCollapsed ? 'justify-center px-0' : 'justify-between px-3'
                    } py-2 rounded-[10px] text-[12.5px] font-medium transition-colors whitespace-nowrap border ${
                      active
                        ? 'bg-[var(--sentinel-accent-soft)] border-[var(--sentinel-accent)]/25 text-[var(--sentinel-text)]'
                        : 'border-transparent text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-secondary)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          active ? 'text-[var(--sentinel-accent)]' : 'text-[var(--sentinel-text-muted)]'
                        }`}
                      />
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!sidebarCollapsed && badgeText && (
                      <span
                        className={`text-[10px] font-mono-tabular shrink-0 ${
                          active ? 'text-[var(--sentinel-accent)] font-semibold' : 'text-[var(--sentinel-text-subtle)]'
                        }`}
                      >
                        {badgeText}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Docked Desktop Overlay Quick Toggles */}
      <div className="py-3 px-2.5 border-t border-[var(--sentinel-border)] space-y-1 shrink-0">
        {!sidebarCollapsed && (
          <p className="label-micro px-2.5 pb-1">
            HUD Overlays
          </p>
        )}
        <button
          type="button"
          onClick={() => setFloatingGuide((f) => ({ ...f, visible: !f.visible }))}
          title="Toggle Floating Quest Guide Window"
          className={`w-full flex items-center ${
            sidebarCollapsed ? 'justify-center px-0' : 'justify-between px-3'
          } py-1.5 rounded-[10px] border text-[12px] font-medium transition-colors whitespace-nowrap ${
            floatingGuide.visible
              ? 'bg-[var(--sentinel-accent-soft)] border-[var(--sentinel-accent)]/30 text-[var(--sentinel-accent)]'
              : 'border-transparent text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-secondary)]'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
            {!sidebarCollapsed && <span className="truncate">Quest HUD</span>}
          </span>
          {!sidebarCollapsed && (
            <span className="text-[10px] font-mono-tabular opacity-85">
              {floatingGuide.visible ? 'ON' : 'OFF'}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setFloatingArrow((f) => ({ ...f, visible: !f.visible }))}
          title="Toggle Floating Navigation Arrow"
          className={`w-full flex items-center ${
            sidebarCollapsed ? 'justify-center px-0' : 'justify-between px-3'
          } py-1.5 rounded-[10px] border text-[12px] font-medium transition-colors whitespace-nowrap ${
            floatingArrow.visible
              ? 'bg-[var(--sentinel-accent-soft)] border-[var(--sentinel-accent)]/30 text-[var(--sentinel-accent)]'
              : 'border-transparent text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-secondary)]'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Compass className="w-3.5 h-3.5 shrink-0" />
            {!sidebarCollapsed && <span className="truncate">Waypoint HUD</span>}
          </span>
          {!sidebarCollapsed && (
            <span className="text-[10px] font-mono-tabular opacity-85">
              {floatingArrow.visible ? 'ON' : 'OFF'}
            </span>
          )}
        </button>
      </div>
    </aside>
  );
};
