import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Lock,
  Maximize2,
  Mic,
  Minimize2,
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
    liveIntelligenceState,
    gameDetectionState,
    guideEngineState,
    aiAdvisorState,
    processingState,
    guideUpdateLatencyMs,
    aiRequestCount,
    navBearingDeg,
    navDistanceYards,
    settings,
  } = useSentinel();

  const [searchQuery, setSearchQuery] = useState('');
  const [doneExpanded, setDoneExpanded] = useState(false);

  const activeGuide = guides.find((g) => g.id === activeGuideId) ?? guides[0];
  const step = activeGuide.steps[activeStepIndex] ?? activeGuide.steps[0];
  const openObjectives = step ? step.objectives.filter((o) => !o.completed) : [];
  const doneObjectives = step ? step.objectives.filter((o) => o.completed) : [];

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
      const nx = Math.max(12, Math.min(window.innerWidth - 220, dragRef.current.origX + (mv.clientX - dragRef.current.startX)));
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

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const modules: { id: NavSectionId; label: string }[] = [
      { id: 'overview', label: 'Overview Command Center' },
      { id: 'assistant', label: 'AI Assistant' },
      { id: 'computer', label: 'Computer Management & Diagnostics' },
      { id: 'gaming', label: 'Gaming — Polestar RPG Suite' },
      { id: 'entertainment', label: 'Entertainment & Music Player' },
      { id: 'productivity', label: 'Productivity & Codex' },
      { id: 'live-intelligence', label: 'Live Screen Intelligence' },
      { id: 'memory', label: 'Smart Memory' },
      { id: 'internet-intelligence', label: 'Internet Intelligence & Web Research' },
      { id: 'browser', label: 'SENTINEL Integrated Web Browser' },
      { id: 'history', label: 'Activity History' },
      { id: 'settings', label: 'Settings' },
    ];
    if (!q) {
      return {
        modules: modules.slice(0, 5),
        guides: guides.slice(0, 3),
        tracks: tracks.slice(0, 2),
        memories: memories.slice(0, 2),
      };
    }
    return {
      modules: modules.filter((m) => m.label.toLowerCase().includes(q)),
      guides: guides.filter((g) => g.title.toLowerCase().includes(q) || g.zone.toLowerCase().includes(q)),
      tracks: tracks.filter((t) => t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q)),
      memories: memories.filter((m) => m.title.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)),
    };
  }, [searchQuery, guides, tracks, memories]);

  return (
    <>
      {/* 1. Floating Navigation Arrow (Frosted Obsidian Waypoint HUD) */}
      {floatingArrow.visible && (
        <div
          style={{
            left: floatingArrow.x,
            top: floatingArrow.y,
            opacity: floatingArrow.opacity / 100,
            transform: `scale(${floatingArrow.scale})`,
            transformOrigin: 'top left',
          }}
          className="fixed z-40 w-64 rounded-xl border border-white/[0.1] bg-[#0B1120]/90 backdrop-blur-md shadow-2xl text-[#F3F5F9] overflow-hidden"
        >
          <div
            onMouseDown={(e) =>
              startDrag(e, floatingArrow.x, floatingArrow.y, floatingArrow.locked, (x, y) =>
                setFloatingArrow((a) => ({ ...a, x, y }))
              )
            }
            className={`h-9 px-3.5 flex items-center justify-between bg-[#131B2E]/85 border-b border-white/[0.06] ${
              floatingArrow.locked ? 'cursor-default' : 'cursor-move'
            }`}
          >
            <span className="label-micro text-[var(--sentinel-accent)]">
              Polestar Waypoint
            </span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setFloatingArrow((a) => ({ ...a, locked: !a.locked }))}
                title={floatingArrow.locked ? 'Unlock position' : 'Lock position'}
                className="p-1 rounded-md text-[#9AA5B8] hover:text-white"
              >
                {floatingArrow.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => setFloatingArrow((a) => ({ ...a, visible: false }))}
                aria-label="Close navigation arrow"
                className="p-1 rounded-md text-[#9AA5B8] hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="p-4 flex flex-col items-center text-center">
            <div className="relative w-20 h-20 rounded-full border border-[var(--sentinel-accent)]/30 bg-[#131B2E]/70 flex items-center justify-center">
              <svg
                viewBox="0 0 80 80"
                className="w-16 h-16 transition-transform duration-300"
                style={{ transform: `rotate(${navBearingDeg}deg)` }}
                aria-hidden="true"
              >
                <circle cx="40" cy="40" r="34" stroke="var(--sentinel-accent)" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 4" fill="none" />
                <polygon points="40,14 52,54 40,46 28,54" fill="var(--sentinel-accent)" />
                <polygon points="40,14 52,54 40,46" fill="var(--sentinel-accent-bright)" />
              </svg>
            </div>
            <p className="mt-3 text-[13.5px] font-semibold text-[#8AB8F0]">{step?.focusNpc ?? 'Target NPC'}</p>
            <p className="mt-0.5 text-[11px] font-mono-tabular text-[var(--sentinel-accent)]">
              {step?.zone ?? 'Westfall'} · ({step?.coords ?? '56.3, 47.5'})
            </p>
            <p className="mt-1 text-[11px] font-mono-tabular text-[#F3F5F9]">
              {gameDetectionState === 'Connected'
                ? `${navDistanceYards} yds · Bearing ${navBearingDeg}°`
                : 'Game Not Detected'}
            </p>
            <p className="mt-1 text-[10px] font-mono-tabular text-[#9AA5B8]">
              Live Intel: {liveIntelligenceState} · {guideEngineState} (Sim)
            </p>
          </div>

          <div className="px-3.5 py-2.5 bg-[#131B2E]/75 border-t border-white/[0.06] space-y-1.5 text-[10px] font-mono-tabular text-[#9AA5B8]">
            <div className="flex items-center justify-between gap-2">
              <span>Opacity {floatingArrow.opacity}%</span>
              <input
                type="range"
                min={40}
                max={100}
                value={floatingArrow.opacity}
                onChange={(e) => setFloatingArrow((a) => ({ ...a, opacity: Number(e.target.value) }))}
                className="w-24 h-1 accent-[var(--sentinel-accent)]"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Scale {Math.round(floatingArrow.scale * 100)}%</span>
              <input
                type="range"
                min={80}
                max={125}
                value={Math.round(floatingArrow.scale * 100)}
                onChange={(e) => setFloatingArrow((a) => ({ ...a, scale: Number(e.target.value) / 100 }))}
                className="w-24 h-1 accent-[var(--sentinel-accent)]"
              />
            </div>
          </div>
        </div>
      )}

      {/* 2. Floating Quest Guide (Frosted Obsidian HUD) */}
      {floatingGuide.visible && (
        <div
          style={{
            left: floatingGuide.x,
            top: floatingGuide.y,
            opacity: floatingGuide.opacity / 100,
          }}
          className="fixed z-40 w-[340px] rounded-xl border border-white/[0.1] bg-[#0B1120]/90 backdrop-blur-md shadow-2xl text-[#F3F5F9] overflow-hidden"
        >
          <div
            onMouseDown={(e) =>
              startDrag(e, floatingGuide.x, floatingGuide.y, false, (x, y) =>
                setFloatingGuide((g) => ({ ...g, x, y }))
              )
            }
            className="flex items-center justify-between px-3.5 py-2.5 bg-[#131B2E]/85 border-b border-white/[0.06] cursor-move"
          >
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold truncate text-[#F3F5F9]">{activeGuide.title}</p>
              <p className="text-[10px] font-mono-tabular text-[#9AA5B8] truncate">
                {floatingGuide.alwaysOnTop ? 'Pin · ' : ''}Live Intel: {liveIntelligenceState} · {guideEngineState} (Sim)
              </p>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setFloatingGuide((g) => ({ ...g, alwaysOnTop: !g.alwaysOnTop }))}
                title="Always on top"
                className={`p-1 rounded-md ${floatingGuide.alwaysOnTop ? 'text-[var(--sentinel-accent)]' : 'text-[#9AA5B8]'}`}
              >
                <Pin className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setFloatingGuide((g) => ({ ...g, compact: !g.compact }))}
                title={floatingGuide.compact ? 'Standard view' : 'Compact mode'}
                className="p-1 rounded-md text-[#9AA5B8] hover:text-white"
              >
                {floatingGuide.compact ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => setFloatingGuide((g) => ({ ...g, visible: false }))}
                aria-label="Close floating guide"
                className="p-1 rounded-md text-[#9AA5B8] hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/[0.06] bg-[#131B2E]/50 text-[11px]">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={activeStepIndex === 0}
                onClick={() => setActiveStepIndex(Math.max(0, activeStepIndex - 1))}
                className="p-0.5 rounded hover:bg-white/10 disabled:opacity-30"
                aria-label="Manual override previous step"
                title="Manual step override (Auto-progression active)"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono-tabular text-[11px] text-[var(--sentinel-accent)]">
                Auto · Step {step?.stepNumber ?? 1}/{activeGuide.totalSteps}
              </span>
              <button
                type="button"
                disabled={activeStepIndex >= activeGuide.steps.length - 1}
                onClick={() => setActiveStepIndex(Math.min(activeGuide.steps.length - 1, activeStepIndex + 1))}
                className="p-0.5 rounded hover:bg-white/10 disabled:opacity-30"
                aria-label="Manual override step forward"
                title="Manual step override (Auto-progression active)"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setActiveStepIndex((activeStepIndex + 1) % activeGuide.steps.length)}
              title="Manual override skip (not needed during live observation)"
              className="inline-flex items-center gap-1 text-[10.5px] text-[#9AA5B8] hover:text-white"
            >
              <SkipForward className="w-3 h-3" /> Override
            </button>
          </div>

          {step && (
            <div className="p-3.5 space-y-3 max-h-72 overflow-y-auto">
              <div>
                <p className="text-[13px] font-semibold text-[#8AB8F0]">{step.focusNpc}</p>
                <p className="text-[11px] text-[#9AA5B8]">
                  {step.focusRole} · <span className="font-mono-tabular">({step.coords})</span>
                </p>
              </div>

              <div className="divide-y divide-white/[0.06] border border-white/[0.06] rounded-lg overflow-hidden bg-[#131B2E]/65">
                {openObjectives.map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => toggleObjectiveComplete(activeGuide.id, step.stepNumber, obj.id)}
                    className="w-full flex items-center justify-between gap-2 text-left text-[12px] py-2 px-3 hover:bg-[#182236]/80 transition-colors"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-3 h-3 rounded-sm border border-[var(--sentinel-accent)]/70 shrink-0" />
                      <span className="truncate">{obj.text}</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[var(--sentinel-accent)] shrink-0">
                      {obj.current}/{obj.required}
                    </span>
                  </button>
                ))}
              </div>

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
                    <div className="mt-1 space-y-0.5 pl-2">
                      {doneObjectives.map((obj) => (
                        <div key={obj.id} className="text-[11px] text-[#9AA5B8] line-through">
                          {obj.text}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {!floatingGuide.compact && step.whileHere.length > 0 && (
                <div className="pt-2.5 border-t border-white/[0.06]">
                  <p className="label-micro text-[var(--sentinel-accent)]">
                    While you’re here
                  </p>
                  {step.whileHere.map((wh) => (
                    <div key={wh.id} className="mt-1 flex items-center justify-between text-[11px] text-[#9AA5B8]">
                      <span className="truncate">{wh.text}</span>
                      <span className="font-mono-tabular shrink-0">{wh.current}/{wh.required}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2.5 border-t border-white/[0.06] space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono-tabular text-[#9AA5B8]">
                  <span>AI: {aiAdvisorState} · {processingState}</span>
                  <span>
                    {liveIntelligenceState === 'Active' ? `${settings.liveCapture.captureFps} FPS · ${guideUpdateLatencyMs}ms` : liveIntelligenceState} · Req {aiRequestCount} · RAM Only (Sim)
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono-tabular text-[#9AA5B8]">
                  <span>Opacity {floatingGuide.opacity}%</span>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    value={floatingGuide.opacity}
                    onChange={(e) => setFloatingGuide((g) => ({ ...g, opacity: Number(e.target.value) }))}
                    className="w-24 h-1 accent-[var(--sentinel-accent)]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Compact Floating Voice Assistant HUD (Frosted Obsidian Glass) */}
      {floatingVoice.visible && (
        <div className="fixed bottom-16 left-4 z-40 w-80 rounded-xl border border-white/[0.1] bg-[#0B1120]/92 backdrop-blur-md shadow-2xl overflow-hidden">
          <div className="h-9 px-3.5 flex items-center justify-between bg-[#131B2E]/85 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Mic className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" />
              <span className="label-micro text-[var(--sentinel-text)]">
                Voice Assistant
              </span>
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

          <div className="p-4 space-y-2.5 text-[12px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--sentinel-text-muted)]">Voice State</span>
              <span className="font-mono-tabular font-medium text-[var(--sentinel-accent)]">{floatingVoice.voiceState}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--sentinel-text-muted)] whitespace-nowrap">AI Advisor (Sim)</span>
              <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text)] whitespace-nowrap">
                {aiAdvisorState} · {processingState} · {aiRequestCount} req
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--sentinel-text-muted)]">Mic Permission</span>
              <span className="text-[11px] text-[var(--sentinel-text-subtle)]">Not Requested</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  setFloatingVoice((v) => ({
                    ...v,
                    voiceState: v.voiceState === 'Listening' ? 'Processing' : v.voiceState === 'Processing' ? 'Speaking' : 'Listening',
                  }))
                }
                className="px-3 py-1.5 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[12px] font-semibold hover:bg-[var(--sentinel-accent-bright)]"
              >
                Push-to-Talk
              </button>
              <button
                type="button"
                onClick={() => setFloatingVoice((v) => ({ ...v, voiceState: 'Idle' }))}
                className="px-3 py-1.5 rounded-lg border border-white/[0.1] text-[12px] text-[var(--sentinel-text)] hover:bg-[#182236]"
              >
                Stop Speaking
              </button>
            </div>

            <div className="space-y-1.5 pt-2.5 border-t border-white/[0.06] text-[11px] font-mono-tabular">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--sentinel-text-muted)]">Speed {floatingVoice.speed.toFixed(1)}x</span>
                <input
                  type="range"
                  min={8}
                  max={15}
                  value={Math.round(floatingVoice.speed * 10)}
                  onChange={(e) => setFloatingVoice((v) => ({ ...v, speed: Number(e.target.value) / 10 }))}
                  className="w-24 h-1 accent-[var(--sentinel-accent)]"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[var(--sentinel-text-muted)]">
                  <Volume2 className="w-3 h-3" /> Vol {floatingVoice.volume}%
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={floatingVoice.volume}
                  onChange={(e) => setFloatingVoice((v) => ({ ...v, volume: Number(e.target.value) }))}
                  className="w-24 h-1 accent-[var(--sentinel-accent)]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Raycast-Style Command Palette (Ctrl+K) */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-16 px-4">
          <div className="w-full max-w-xl rounded-xl border border-white/[0.1] bg-[#131B2E]/95 backdrop-blur-md shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--sentinel-border)] bg-[#0B1120]/80">
              <Search className="w-4 h-4 text-[var(--sentinel-accent)] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to module, Polestar guide, track, or memory…"
                className="flex-1 bg-transparent text-[13px] text-[var(--sentinel-text)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="px-2 py-0.5 rounded bg-[var(--sentinel-elevated)] border border-[var(--sentinel-border)] text-[10px] font-mono-tabular text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
              >
                ESC
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-[var(--sentinel-border)]">
              {searchResults.modules.length > 0 && (
                <div className="py-2">
                  <p className="label-micro px-4 py-1">
                    Modules
                  </p>
                  {searchResults.modules.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setActiveSection(m.id);
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-4 py-2 text-[12.5px] text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
                    >
                      <span>{m.label}</span>
                      <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)]">Open</span>
                    </button>
                  ))}
                </div>
              )}
              {searchResults.guides.length > 0 && (
                <div className="py-2">
                  <p className="label-micro px-4 py-1">
                    Polestar Guides
                  </p>
                  {searchResults.guides.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setActiveSection('gaming');
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-4 py-2 text-[12.5px] text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
                    >
                      <span>{g.title}</span>
                      <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)]">Lv {g.levelRange}</span>
                    </button>
                  ))}
                </div>
              )}
              {searchResults.tracks.length > 0 && (
                <div className="py-2">
                  <p className="label-micro px-4 py-1">
                    Music Library
                  </p>
                  {searchResults.tracks.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setCurrentTrackId(t.id);
                        setActiveSection('entertainment');
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-4 py-2 text-[12.5px] text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
                    >
                      <span>{t.title} — {t.artist}</span>
                      <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)]">{t.format}</span>
                    </button>
                  ))}
                </div>
              )}
              {searchResults.memories.length > 0 && (
                <div className="py-2">
                  <p className="label-micro px-4 py-1">
                    Smart Memory
                  </p>
                  {searchResults.memories.map((mem) => (
                    <button
                      key={mem.id}
                      type="button"
                      onClick={() => {
                        setActiveSection('memory');
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-4 py-2 text-[12.5px] text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
                    >
                      <span>{mem.title}</span>
                      <span className="text-[11px] text-[var(--sentinel-text-subtle)]">{mem.category}</span>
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
        <div className="fixed inset-0 z-50 bg-[#0B1120]/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-xl border border-white/[0.08] bg-[#131B2E] p-6 text-center space-y-3 shadow-2xl">
            <p className="font-display text-[16px] font-semibold text-[var(--sentinel-text)]">
              SENTINEL Minimized to System Tray
            </p>
            <p className="text-[12.5px] text-[var(--sentinel-text-muted)] leading-relaxed">
              Background UI telemetry updates are paused while minimized to preserve Super Optimal CPU/RAM headroom.
            </p>
            <button
              type="button"
              onClick={() => setWindowMinimized(false)}
              className="px-4 py-2 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[12px] font-semibold hover:bg-[var(--sentinel-accent-bright)]"
            >
              Restore SENTINEL Window
            </button>
          </div>
        </div>
      )}

      {closeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-xl border border-white/[0.08] bg-[#131B2E] p-6 space-y-4 shadow-2xl">
            <div>
              <h3 className="font-display text-[16px] font-semibold text-[var(--sentinel-text)]">
                Close SENTINEL Window
              </h3>
              <p className="mt-1.5 text-[12.5px] text-[var(--sentinel-text-muted)] leading-relaxed">
                Native close behavior will be executed by the desktop shell adapter. Choose an action for this preview:
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCloseModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-white/[0.1] text-[12px] text-[var(--sentinel-text)] hover:bg-[#182236]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setCloseModalOpen(false);
                  setWindowMinimized(true);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[12px] font-semibold hover:bg-[var(--sentinel-accent-bright)]"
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
