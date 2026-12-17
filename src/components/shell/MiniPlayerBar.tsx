import React from 'react';
import {
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const MiniPlayerBar: React.FC = () => {
  const {
    tracks,
    currentTrackId,
    isPlaying,
    togglePlay,
    nextTrack,
    prevTrack,
    volume,
    setVolume,
    muted,
    setMuted,
    trackProgressSec,
    setTrackProgressSec,
    duckingActive,
    setActiveSection,
    metrics,
    settings,
    liveIntelligenceState,
    gameDetectionState,
    guideUpdateLatencyMs,
    aiRequestCount,
  } = useSentinel();

  const currentTrack = tracks.find((t) => t.id === currentTrackId) ?? tracks[0];
  const effectiveVolume = duckingActive
    ? Math.round((volume * settings.entertainment.duckingPercent) / 100)
    : muted
    ? 0
    : volume;

  return (
    <footer className="h-12 shrink-0 flex items-center justify-between gap-4 px-4 border-t border-[var(--sentinel-border)] bg-[var(--sentinel-navy)] select-none">
      {/* Left: Compact Track Info */}
      <div className="flex items-center gap-3 min-w-0 w-56 lg:w-64 shrink-0">
        <button
          type="button"
          onClick={() => setActiveSection('entertainment')}
          title="Open Music Player"
          className="w-8 h-8 rounded-lg shrink-0 overflow-hidden border border-[var(--sentinel-border-strong)] relative"
          style={{ backgroundColor: currentTrack?.artworkTone ?? '#1e3a5f' }}
        >
          <svg viewBox="0 0 28 28" className="w-full h-full" aria-hidden="true">
            <circle cx="14" cy="14" r="9" stroke="var(--sentinel-accent)" strokeOpacity="0.45" strokeWidth="1" fill="none" />
            <circle cx="14" cy="14" r="3.5" fill="var(--sentinel-accent)" fillOpacity="0.9" />
          </svg>
        </button>
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setActiveSection('entertainment')}
            className="text-[12.5px] font-medium text-[var(--sentinel-text)] hover:text-[var(--sentinel-accent)] truncate block text-left w-full transition-colors leading-tight"
          >
            {currentTrack?.title ?? 'No track selected'}
          </button>
          <p className="text-[10.5px] text-[var(--sentinel-text-muted)] truncate leading-tight">
            {currentTrack?.artist} · {currentTrack?.format}
            {duckingActive ? ' · Ducking' : ''}
          </p>
        </div>
      </div>

      {/* Center: Inline Transport & Scrubber */}
      <div className="flex-1 max-w-lg flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={prevTrack}
            aria-label="Previous track"
            className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] transition-colors"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause playback' : 'Start playback'}
            className="w-7 h-7 flex items-center justify-center rounded-full bg-[var(--sentinel-accent)] text-[#0B1120] hover:bg-[var(--sentinel-accent-bright)] transition-colors"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={nextTrack}
            aria-label="Next track"
            className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] transition-colors"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1 flex items-center gap-2.5 min-w-0">
          <span className="text-[10.5px] font-mono-tabular text-[var(--sentinel-text-subtle)] w-8 text-right shrink-0">
            {formatTime(trackProgressSec)}
          </span>
          <input
            type="range"
            aria-label="Seek track progress"
            min={0}
            max={currentTrack?.durationSec ?? 220}
            value={trackProgressSec}
            onChange={(e) => setTrackProgressSec(Number(e.target.value))}
            className="w-full h-1 accent-[var(--sentinel-accent)] cursor-pointer"
          />
          <span className="text-[10.5px] font-mono-tabular text-[var(--sentinel-text-subtle)] w-8 shrink-0">
            {formatTime(currentTrack?.durationSec ?? 220)}
          </span>
        </div>
      </div>

      {/* Right: Volume + Native Telemetry Status Dock */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden md:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMuted(!muted)}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="p-1 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
          >
            {muted || volume === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <input
            type="range"
            aria-label="Playback volume"
            min={0}
            max={100}
            value={effectiveVolume}
            onChange={(e) => {
              setMuted(false);
              setVolume(Number(e.target.value));
            }}
            className="w-16 h-1 accent-[var(--sentinel-accent)] cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={() => setActiveSection('entertainment')}
          title="Expand Entertainment Player"
          aria-label="Expand Entertainment Player"
          className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)] transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>

        <div className="hidden lg:flex items-center gap-2 pl-3 border-l border-[var(--sentinel-border)] text-[10.5px] font-mono-tabular text-[var(--sentinel-text-subtle)] whitespace-nowrap">
          <span>CPU {metrics.cpuPercent}%</span>
          <span>·</span>
          <span>GPU {metrics.gpuPercent}%</span>
          <span className="hidden xl:inline">·</span>
          <span className="hidden xl:inline text-[#22C55E]">RAM Only</span>
          <span className="hidden 2xl:inline">·</span>
          <span className="hidden 2xl:inline">
            {liveIntelligenceState === 'Active'
              ? `${settings.liveCapture.captureFps} FPS / ${guideUpdateLatencyMs}ms`
              : liveIntelligenceState}
          </span>
          <span className="hidden 2xl:inline">·</span>
          <span className="hidden 2xl:inline">{gameDetectionState} · Req {aiRequestCount}</span>
        </div>
      </div>
    </footer>
  );
};
