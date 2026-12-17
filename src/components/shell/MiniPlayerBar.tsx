import React from 'react';
import {
  Maximize2,
  Music2,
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
  } = useSentinel();

  const currentTrack = tracks.find((t) => t.id === currentTrackId) ?? tracks[0];
  const effectiveVolume = duckingActive
    ? Math.round((volume * settings.entertainment.duckingPercent) / 100)
    : muted
    ? 0
    : volume;

  return (
    <footer className="h-14 shrink-0 flex items-center justify-between gap-4 px-3 border-t border-[var(--sentinel-border)] bg-[var(--sentinel-navy)]">
      {/* Left: Track artwork + info */}
      <div className="flex items-center gap-3 min-w-0 w-64">
        <div
          className="w-9 h-9 rounded-md shrink-0 flex items-center justify-center border border-[var(--sentinel-border)]"
          style={{ backgroundColor: currentTrack?.artworkTone ?? '#1e3a5f' }}
          aria-hidden="true"
        >
          <Music2 className="w-4 h-4 text-[var(--sentinel-accent)]" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--sentinel-text)] truncate">
            {currentTrack?.title ?? 'No track selected'}
          </p>
          <p className="text-[11px] text-[var(--sentinel-text-muted)] truncate">
            {currentTrack?.artist} · {currentTrack?.format}
            {duckingActive ? ' · Ducking active' : ''}
          </p>
        </div>
      </div>

      {/* Center: Playback controls & seek bar */}
      <div className="flex-1 max-w-lg flex flex-col items-center gap-1 min-w-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={prevTrack}
            aria-label="Previous track"
            className="p-1 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] transition-colors"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause playback' : 'Start playback'}
            className="w-7 h-7 flex items-center justify-center rounded-full bg-[var(--sentinel-accent)] text-[#0B1120] hover:opacity-90 transition-opacity"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={nextTrack}
            aria-label="Next track"
            className="p-1 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] transition-colors"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="w-full flex items-center gap-2">
          <span className="text-[10px] font-mono-tabular text-[var(--sentinel-text-muted)] w-8 text-right">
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
          <span className="text-[10px] font-mono-tabular text-[var(--sentinel-text-muted)] w-8">
            {formatTime(currentTrack?.durationSec ?? 220)}
          </span>
        </div>
      </div>

      {/* Right: Volume, expand player & quiet system status */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden md:flex items-center gap-2">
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
            className="w-20 h-1 accent-[var(--sentinel-accent)] cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={() => setActiveSection('entertainment')}
          title="Expand Entertainment Player"
          aria-label="Expand Entertainment Player"
          className="p-1.5 rounded text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)] transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>

        <div className="hidden xl:flex items-center gap-2 pl-3 border-l border-[var(--sentinel-border)] text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
          <span>CPU {metrics.cpuPercent}%</span>
          <span>·</span>
          <span>GPU {metrics.gpuPercent}%</span>
          <span>·</span>
          <span>{settings.performance.profile}</span>
        </div>
      </div>
    </footer>
  );
};
