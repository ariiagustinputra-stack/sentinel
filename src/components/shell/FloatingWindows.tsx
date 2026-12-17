import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Lock,
  Maximize2,
  Mic,
  Minimize2,
  Navigation,
  Pin,
  Search,
  SkipForward,
  Unlock,
  Volume2,
  X,
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import type { NavSectionId } from '../../types/sentinel';

export const FloatingWindows: React.FC = () => {
  const {
    floatingArrow,
    setFloatingArrow,
    floatingGuide,
    setFloatingGuide,
    floatingVoice,
    setFloatingVoice,
    guides,
    activeGuideId,
    activeStepIndex,
    setActiveStepIndex,
    toggleObjectiveComplete,
    searchOpen,
    setSearchOpen,
    setActiveSection,
    memories,
    tracks,
    setCurrentTrackId,
    closeModalOpen,
    setCloseModalOpen,
    windowMinimized,
    setWindowMinimized,
  } = useSentinel();

  const [searchQuery, setSearchQuery] = useState('');
  const [doneExpanded, setDoneExpanded] = useState(false);

  const activeGuide = guides.find((g) => g.id === activeGuideId) ?? guides[0];
  const step = activeGuide.steps[activeStepIndex] ?? activeGuide.steps[0];
  const openObjectives = step ? step.objectives.filter((o) => !o.completed) : [];
  const doneObjectives = step ? step.objectives.filter((o) => o.completed) : [];

  // Lightweight pointer drag helper for floating preview windows
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const startDrag = (
    e: React.MouseEvent,
    origX: number,
    origY: number,
    locked: boolean,
    onMove: (x: number, y: number) => void
  ) => {
    if (locked) return;
    e.preventDefault();
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX, origY };
    const handleMove = (mv: MouseEvent) => {
      if (!dragRef.current) return;
      const nx = Math.max(16, Math.min(window.innerWidth - 220, dragRef.current.origX + (mv.clientX - dragRef.current.startX)));
      const ny = Math.max(48, Math.min(window.innerHeight - 160, dragRef.current.origY + (mv.clientY - dragRef.current.startY)));
      onMove(nx, ny);
    };
    const handleUp = () => {
      dragRef.current = null;
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  };

  // Global Search results
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const modules: { id: NavSectionId; label: string; kind: string }[] = [
      { id: 'overview', label: 'Overview Command Center', kind: 'Module' },
      { id: 'assistant', label: 'AI Assistant', kind: 'Module' },
      { id: 'computer', label: 'Computer Management & Diagnostics', kind: 'Module' },
      { id: 'gaming', label: 'Gaming — Polestar Guide Suite', kind: 'Module' },
      { id: 'entertainment', label: 'Entertainment & Music Player', kind: 'Module' },
      { id: 'productivity', label: 'Productivity & Codex', kind: 'Module' },
      { id: 'live-intelligence', label: 'Live Screen Intelligence', kind: 'Module' },
      { id: 'memory', label: 'Smart Memory', kind: 'Module' },
      { id: 'history', label: 'Activity History', kind: 'Module' },
      { id: 'settings', label: 'Settings', kind: 'Module' },
    ];
    if (!q) return { modules: modules.slice(0, 5), guides: guides.slice(0, 3), tracks: tracks.slice(0, 2), memories: memories.slice(0, 2) };
    return {
      modules: modules.filter((m) => m.label.toLowerCase().includes(q)),
      guides: guides.filter((g) => g.title.toLowerCase().includes(q) || g.zone.toLowerCase().includes(q)),
      tracks: tracks.filter((t) => t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q)),
      memories: memories.filter((m) => m.title.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)),
    };
  }, [searchQuery, guides, tracks, memories]);

  return (
    <>
      {/* 1. Floating Navigation Arrow (Polestar-inspired independent window) */}
      {floatingArrow.visible && (
        <div
          style={{
            left: floatingArrow.x,
            top: floatingArrow.y,
            opacity: floatingArrow.opacity / 100,
            transform: `scale(${floatingArrow.scale})`,
            transformOrigin: 'top left',
          }}
          className="fixed z-40 w-64 rounded-lg border border-[var(--sentinel-border-strong)] bg-[#0B1120]/95 shadow-2xl p-3 text-[#F1F5F9]"
        >
          <div
            onMouseDown={(e) =>
              startDrag(e, floatingArrow.x, floatingArrow.y, floatingArrow.locked, (x, y) =>
                setFloatingArrow((a) => ({ ...a, x, y }))
              )
            }
            className={`flex items-center justify-between pb-2 border-b border-white/10 ${
              floatingArrow.locked ? 'cursor-default' : 'cursor-move'
            }`}
          >
            <span className="text-[11px] font-medium text-[#94A3B8]">Navigation Arrow Preview</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFloatingArrow((a) => ({ ...a, locked: !a.locked }))}
                title={floatingArrow.locked ? 'Unlock position' : 'Lock position'}
                className="p-1 text-[#94A3B8] hover:text-white"
              >
                {floatingArrow.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => setFloatingArrow((a) => ({ ...a, visible: false }))}
                aria-label="Close navigation arrow"
                className="p-1 text-[#94A3B8] hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="py-3 flex flex-col items-center text-center">
            {/* Polestar-style neutral directional dial awaiting real telemetry */}
            <div className="w-16 h-16 rounded-full border border-[#D4AF37]/40 bg-[#151E2E] flex items-center justify-center">
              <Navigation className="w-7 h-7 text-[#D4AF37]" />
            </div>
            <p className="mt-2.5 text-sm font-semibold text-[#F1F5F9]">{step?.focusNpc ?? 'Target NPC'}</p>
            <p className="text-xs font-mono-tabular text-[#D4AF37]">
              {step?.zone ?? 'Westfall'} · ({step?.coords ?? '56.3, 47.5'})
            </p>
            <p className="mt-1 text-[11px] text-[#94A3B8]">
              Distance: Awaiting live game coordinate bridge
            </p>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-1.5 text-[11px] text-[#94A3B8]">
            <div className="flex items-center justify-between gap-2">
              <span>Opacity ({floatingArrow.opacity}%)</span>
              <input
                type="range"
                min={40}
                max={100}
                value={floatingArrow.opacity}
                onChange={(e) => setFloatingArrow((a) => ({ ...a, opacity: Number(e.target.value) }))}
                className="w-24 accent-[#D4AF37]"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Size ({Math.round(floatingArrow.scale * 100)}%)</span>
              <input
                type="range"
                min={80}
                max={125}
                value={Math.round(floatingArrow.scale * 100)}
                onChange={(e) => setFloatingArrow((a) => ({ ...a, scale: Number(e.target.value) / 100 }))}
                className="w-24 accent-[#D4AF37]"
              />
            </div>
          </div>
        </div>
      )}

      {/* 2. Floating Quest Guide (Polestar GuideFrame desktop adaptation) */}
      {floatingGuide.visible && (
        <div
          style={{
            left: floatingGuide.x,
            top: floatingGuide.y,
            opacity: floatingGuide.opacity / 100,
          }}
          className="fixed z-40 w-80 rounded-lg border border-[var(--sentinel-border-strong)] bg-[#0F172A]/95 shadow-2xl text-[#F1F5F9] overflow-hidden"
        >
          {/* Header / Drag Handle */}
          <div
            onMouseDown={(e) =>
              startDrag(e, floatingGuide.x, floatingGuide.y, false, (x, y) =>
                setFloatingGuide((g) => ({ ...g, x, y }))
              )
            }
            className="flex items-center justify-between px-3 py-2 bg-[#151E2E] border-b border-white/10 cursor-move"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate text-[#F1F5F9]">{activeGuide.title}</p>
              <p className="text-[11px] text-[#94A3B8]">
                {floatingGuide.alwaysOnTop ? 'Always on top · ' : ''}Local Guide Engine
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setFloatingGuide((g) => ({ ...g, alwaysOnTop: !g.alwaysOnTop }))}
                title="Always on top"
                className={`p-1 rounded ${floatingGuide.alwaysOnTop ? 'text-[#D4AF37]' : 'text-[#94A3B8]'}`}
              >
                <Pin className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setFloatingGuide((g) => ({ ...g, compact: !g.compact }))}
                title={floatingGuide.compact ? 'Standard view' : 'Compact mode'}
                className="p-1 text-[#94A3B8] hover:text-white"
              >
                {floatingGuide.compact ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => setFloatingGuide((g) => ({ ...g, visible: false }))}
                aria-label="Close floating guide"
                className="p-1 text-[#94A3B8] hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Step Navigator Bar */}
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/10 bg-[#0B1120]/60 text-xs">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={activeStepIndex === 0}
                onClick={() => setActiveStepIndex(Math.max(0, activeStepIndex - 1))}
                className="p-1 rounded hover:bg-white/10 disabled:opacity-30"
                aria-label="Previous step"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono-tabular text-[11px]">
                Step {step?.stepNumber ?? 1} / {activeGuide.totalSteps}
              </span>
              <button
                type="button"
                disabled={activeStepIndex >= activeGuide.steps.length - 1}
                onClick={() => setActiveStepIndex(Math.min(activeGuide.steps.length - 1, activeStepIndex + 1))}
                className="p-1 rounded hover:bg-white/10 disabled:opacity-30"
                aria-label="Next step"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setActiveStepIndex((activeStepIndex + 1) % activeGuide.steps.length)}
              className="inline-flex items-center gap-1 text-[11px] text-[#94A3B8] hover:text-white"
            >
              <SkipForward className="w-3 h-3" /> Skip
            </button>
          </div>

          {/* Focus NPC & Open Objectives */}
          {step && (
            <div className="p-3 space-y-2.5 max-h-80 overflow-y-auto">
              <div>
                <p className="text-xs font-semibold text-[#94BCEB]">{step.focusNpc}</p>
                <p className="text-[11px] text-[#94A3B8]">
                  {step.focusRole} · ({step.coords})
                </p>
              </div>

              <div className="space-y-1.5">
                {openObjectives.map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => toggleObjectiveComplete(activeGuide.id, step.stepNumber, obj.id)}
                    className="w-full flex items-center justify-between gap-2 text-left text-xs py-1 px-2 rounded hover:bg-white/5"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-3.5 h-3.5 rounded-sm border border-[#D4AF37]/60 shrink-0" />
                      <span className="truncate">{obj.text}</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#94A3B8] shrink-0">
                      {obj.current}/{obj.required}
                    </span>
                  </button>
                ))}
              </div>

              {/* Polestar collapsible completed goals line */}
              {doneObjectives.length > 0 && (
                <div>
                  <button
                    type="button"
                    onClick={() => setDoneExpanded(!doneExpanded)}
                    className="text-[11px] text-[#22C55E] hover:underline inline-flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" /> {doneObjectives.length} done {doneExpanded ? '(hide)' : '(show)'}
                  </button>
                  {doneExpanded && (
                    <div className="mt-1 space-y-1 pl-2">
                      {doneObjectives.map((obj) => (
                        <div key={obj.id} className="text-[11px] text-[#94A3B8] line-through">
                          {obj.text}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {!floatingGuide.compact && step.whileHere.length > 0 && (
                <div className="pt-2 border-t border-white/10">
                  <p className="text-[11px] font-medium text-[#D4AF37]">While you’re here</p>
                  {step.whileHere.map((wh) => (
                    <div key={wh.id} className="mt-1 flex items-center justify-between text-[11px] text-[#94A3B8]">
                      <span className="truncate">{wh.text}</span>
                      <span className="font-mono-tabular shrink-0">{wh.current}/{wh.required}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Progress + Opacity */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-[#94A3B8]">
                <span>Opacity {floatingGuide.opacity}%</span>
                <input
                  type="range"
                  min={50}
                  max={100}
                  value={floatingGuide.opacity}
                  onChange={(e) => setFloatingGuide((g) => ({ ...g, opacity: Number(e.target.value) }))}
                  className="w-28 accent-[#D4AF37]"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Compact Floating Voice Assistant Preview (Never activates real microphone) */}
      {floatingVoice.visible && (
        <div className="fixed bottom-16 left-60 z-40 w-80 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-secondary)] shadow-2xl p-3.5">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--sentinel-border)]">
            <div className="flex items-center gap-2">
              <Mic className="w-4 h-4 text-[var(--sentinel-accent)]" />
              <span className="text-xs font-semibold text-[var(--sentinel-text)]">Voice Assistant Preview</span>
            </div>
            <button
              type="button"
              onClick={() => setFloatingVoice((v) => ({ ...v, visible: false }))}
              aria-label="Close voice assistant"
              className="p-1 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="py-3 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--sentinel-text-muted)]">State</span>
              <span className="font-medium text-[var(--sentinel-accent)]">{floatingVoice.voiceState}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--sentinel-text-muted)]">Mic Permission</span>
              <span className="text-[11px] text-[var(--sentinel-text-muted)]">Not Requested (Prototype)</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setFloatingVoice((v) => ({
                    ...v,
                    voiceState: v.voiceState === 'Listening' ? 'Processing' : v.voiceState === 'Processing' ? 'Speaking' : 'Listening',
                  }))
                }
                className="px-3 py-1.5 rounded-md bg-[var(--sentinel-accent)] text-[#0B1120] text-xs font-medium hover:opacity-90"
              >
                Simulate Push-to-Talk
              </button>
              <button
                type="button"
                onClick={() => setFloatingVoice((v) => ({ ...v, voiceState: 'Idle' }))}
                className="px-3 py-1.5 rounded-md border border-[var(--sentinel-border-strong)] text-xs text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
              >
                Stop Speaking
              </button>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[var(--sentinel-border)] text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--sentinel-text-muted)]">Speed ({floatingVoice.speed.toFixed(1)}x)</span>
                <input
                  type="range"
                  min={8}
                  max={15}
                  value={Math.round(floatingVoice.speed * 10)}
                  onChange={(e) => setFloatingVoice((v) => ({ ...v, speed: Number(e.target.value) / 10 }))}
                  className="w-28 accent-[var(--sentinel-accent)]"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[var(--sentinel-text-muted)]">
                  <Volume2 className="w-3 h-3" /> Volume ({floatingVoice.volume}%)
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={floatingVoice.volume}
                  onChange={(e) => setFloatingVoice((v) => ({ ...v, volume: Number(e.target.value) }))}
                  className="w-28 accent-[var(--sentinel-accent)]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Global Search Modal (Ctrl+K) */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-start justify-center pt-20 px-4">
          <div className="w-full max-w-xl rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-secondary)] shadow-2xl overflow-hidden">
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--sentinel-border)]">
              <Search className="w-4 h-4 text-[var(--sentinel-accent)]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to module, Polestar guide, track, or memory…"
                className="flex-1 bg-transparent text-sm text-[var(--sentinel-text)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
              >
                Esc
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-3 space-y-4">
              {searchResults.modules.length > 0 && (
                <div>
                  <p className="px-2 pb-1 text-[11px] font-medium text-[var(--sentinel-text-muted)]">Modules</p>
                  {searchResults.modules.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setActiveSection(m.id);
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded text-xs text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
                    >
                      <span>{m.label}</span>
                      <span className="text-[11px] text-[var(--sentinel-text-muted)]">Open</span>
                    </button>
                  ))}
                </div>
              )}
              {searchResults.guides.length > 0 && (
                <div>
                  <p className="px-2 pb-1 text-[11px] font-medium text-[var(--sentinel-text-muted)]">Polestar Guides</p>
                  {searchResults.guides.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setActiveSection('gaming');
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded text-xs text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
                    >
                      <span>{g.title}</span>
                      <span className="text-[11px] text-[var(--sentinel-text-muted)]">Lv {g.levelRange}</span>
                    </button>
                  ))}
                </div>
              )}
              {searchResults.tracks.length > 0 && (
                <div>
                  <p className="px-2 pb-1 text-[11px] font-medium text-[var(--sentinel-text-muted)]">Music Library</p>
                  {searchResults.tracks.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setCurrentTrackId(t.id);
                        setActiveSection('entertainment');
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded text-xs text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
                    >
                      <span>{t.title} — {t.artist}</span>
                      <span className="text-[11px] text-[var(--sentinel-text-muted)]">{t.format}</span>
                    </button>
                  ))}
                </div>
              )}
              {searchResults.memories.length > 0 && (
                <div>
                  <p className="px-2 pb-1 text-[11px] font-medium text-[var(--sentinel-text-muted)]">Smart Memory</p>
                  {searchResults.memories.map((mem) => (
                    <button
                      key={mem.id}
                      type="button"
                      onClick={() => {
                        setActiveSection('memory');
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded text-xs text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
                    >
                      <span>{mem.title}</span>
                      <span className="text-[11px] text-[var(--sentinel-text-muted)]">{mem.category}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. Native Window Minimized / Close Preview Modals */}
      {windowMinimized && (
        <div className="fixed inset-0 z-50 bg-[#0B1120]/90 flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-secondary)] p-5 text-center space-y-3">
            <p className="font-display text-base font-semibold text-[var(--sentinel-text)]">
              SENTINEL Minimized to System Tray
            </p>
            <p className="text-xs text-[var(--sentinel-text-muted)]">
              Background UI telemetry updates are paused while minimized to preserve Super Optimal CPU/RAM headroom.
            </p>
            <button
              type="button"
              onClick={() => setWindowMinimized(false)}
              className="px-4 py-2 rounded-md bg-[var(--sentinel-accent)] text-[#0B1120] text-xs font-semibold"
            >
              Restore SENTINEL Window
            </button>
          </div>
        </div>
      )}

      {closeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-secondary)] p-5 space-y-4">
            <div>
              <h3 className="font-display text-base font-semibold text-[var(--sentinel-text)]">
                Close SENTINEL Window
              </h3>
              <p className="mt-1 text-xs text-[var(--sentinel-text-muted)]">
                Native close behavior will be executed by the desktop shell adapter. Choose an action for this preview:
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCloseModalOpen(false)}
                className="px-3 py-1.5 rounded-md border border-[var(--sentinel-border-strong)] text-xs text-[var(--sentinel-text)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setCloseModalOpen(false);
                  setWindowMinimized(true);
                }}
                className="px-3 py-1.5 rounded-md bg-[var(--sentinel-accent)] text-[#0B1120] text-xs font-semibold"
              >
                Minimize to Tray
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
