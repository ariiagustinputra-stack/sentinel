import React, { useMemo, useState } from 'react';
import {
  FolderPlus,
  Heart,
  ListMusic,
  Music2,
  Pause,
  Play,
  Radio,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSentinel } from '../context/SentinelContext';
import { Panel, SectionHeader, StateBanner, ToggleSwitch } from '../components/shared/UiPrimitives';

type LibraryView = 'Songs' | 'Albums' | 'Artists' | 'Favorites' | 'Recently Played' | 'Frequently Played';

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const EntertainmentModule: React.FC = () => {
  const {
    tracks,
    currentTrackId,
    setCurrentTrackId,
    isPlaying,
    togglePlay,
    nextTrack,
    prevTrack,
    shuffle,
    setShuffle,
    repeat,
    setRepeat,
    volume,
    setVolume,
    muted,
    setMuted,
    trackProgressSec,
    setTrackProgressSec,
    duckingActive,
    triggerDuckingPreview,
    toggleTrackFavorite,
    settings,
    updateSettings,
    pushToast,
  } = useSentinel();

  const [libraryView, setLibraryView] = useState<LibraryView>('Songs');
  const [moodFilter, setMoodFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [rightTab, setRightTab] = useState<'Queue' | 'Lyrics' | 'Ducking'>('Queue');

  const currentTrack = tracks.find((t) => t.id === currentTrackId) ?? tracks[0];

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = [...tracks];
    if (libraryView === 'Favorites') list = list.filter((t) => t.favorite);
    if (libraryView === 'Frequently Played') list = list.sort((a, b) => b.playCount - a.playCount);
    if (moodFilter !== 'All') list = list.filter((t) => t.mood === moodFilter);
    if (q) {
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.album.toLowerCase().includes(q)
      );
    }
    return list;
  }, [tracks, libraryView, moodFilter, searchQuery]);

  const handleImportFolder = () => {
    pushToast({
      title: 'Import Music Folder',
      message: 'Native folder picker is handled by the desktop host shell (default: D:\\Music).',
      category: 'Entertainment',
      priority: 'low',
    });
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Entertainment"
        subtitle="Local lossless & MP3 music playback, mood playlists, voice audio ducking, and optional online integrations."
        simulated
        actions={
          <button
            type="button"
            onClick={handleImportFolder}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-secondary)] text-xs text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
          >
            <FolderPlus className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Import Music Folder
          </button>
        }
      />

      {/* Top Player + Queue/Lyrics/Ducking Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Main Player Card */}
        <Panel className="lg:col-span-7 p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div
              className="w-28 h-28 rounded-lg shrink-0 border border-[var(--sentinel-border-strong)] flex items-center justify-center"
              style={{ backgroundColor: currentTrack.artworkTone }}
              aria-hidden="true"
            >
              <Music2 className="w-10 h-10 text-[var(--sentinel-accent)]" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-[11px] text-[var(--sentinel-accent)]">
                {currentTrack.format} · {currentTrack.bitrate} · {currentTrack.mood}
              </p>
              <h2 className="font-display text-xl font-semibold text-[var(--sentinel-text)] truncate">
                {currentTrack.title}
              </h2>
              <p className="text-xs text-[var(--sentinel-text-muted)] truncate">
                {currentTrack.artist} — {currentTrack.album}
              </p>
              <p className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)] truncate">
                {currentTrack.folder}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleTrackFavorite(currentTrack.id)}
              aria-label="Toggle track favorite"
              className="self-start p-2 rounded-md border border-[var(--sentinel-border)] hover:border-[var(--sentinel-accent)]"
            >
              <Heart
                className={`w-4 h-4 ${
                  currentTrack.favorite ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[var(--sentinel-text-muted)]'
                }`}
              />
            </button>
          </div>

          {/* Seek Bar & Controls */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)] w-9 text-right">
                {formatTime(trackProgressSec)}
              </span>
              <input
                type="range"
                aria-label="Seek track"
                min={0}
                max={currentTrack.durationSec}
                value={trackProgressSec}
                onChange={(e) => setTrackProgressSec(Number(e.target.value))}
                className="flex-1 h-1.5 accent-[var(--sentinel-accent)] cursor-pointer"
              />
              <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)] w-9">
                {formatTime(currentTrack.durationSec)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShuffle(!shuffle)}
                  aria-label="Toggle shuffle"
                  className={`p-2 rounded-md ${
                    shuffle ? 'text-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)]' : 'text-[var(--sentinel-text-muted)]'
                  }`}
                >
                  <Shuffle className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={prevTrack}
                  aria-label="Previous track"
                  className="p-2 rounded-md text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="w-10 h-10 rounded-full bg-[var(--sentinel-accent)] text-[#0B1120] flex items-center justify-center hover:opacity-90"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={nextTrack}
                  aria-label="Next track"
                  className="p-2 rounded-md text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRepeat(repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off')
                  }
                  aria-label="Cycle repeat mode"
                  className={`px-2 py-1.5 rounded-md text-[11px] font-medium inline-flex items-center gap-1 ${
                    repeat !== 'off'
                      ? 'text-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)]'
                      : 'text-[var(--sentinel-text-muted)]'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span>{repeat === 'one' ? '1' : repeat === 'all' ? 'All' : 'Off'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMuted(!muted)}
                  aria-label="Mute"
                  className="p-1.5 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  aria-label="Volume"
                  min={0}
                  max={100}
                  value={duckingActive ? Math.round((volume * settings.entertainment.duckingPercent) / 100) : muted ? 0 : volume}
                  onChange={(e) => {
                    setMuted(false);
                    setVolume(Number(e.target.value));
                  }}
                  className="w-24 accent-[var(--sentinel-accent)]"
                />
                <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-muted)] w-8">
                  {duckingActive ? `${settings.entertainment.duckingPercent}%` : `${muted ? 0 : volume}%`}
                </span>
              </div>
            </div>
          </div>
        </Panel>

        {/* Right Side Panel: Queue / Lyrics / Audio Ducking */}
        <Panel className="lg:col-span-5 flex flex-col overflow-hidden">
          <div className="px-3 py-2 border-b border-[var(--sentinel-border)] flex items-center gap-1">
            {(['Queue', 'Lyrics', 'Ducking'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setRightTab(t)}
                className={`px-3 py-1 rounded text-xs font-medium ${
                  rightTab === t
                    ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)]'
                    : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                }`}
              >
                {t === 'Ducking' ? 'Audio Ducking' : t}
              </button>
            ))}
          </div>

          <div className="p-4 flex-1 overflow-y-auto max-h-64">
            {rightTab === 'Queue' && (
              <div className="space-y-1.5">
                {tracks.map((trk, i) => (
                  <button
                    key={trk.id}
                    type="button"
                    onClick={() => {
                      setCurrentTrackId(trk.id);
                      setTrackProgressSec(0);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded text-xs text-left ${
                      trk.id === currentTrack.id
                        ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)]'
                        : 'hover:bg-[var(--sentinel-bg)]/50 text-[var(--sentinel-text)]'
                    }`}
                  >
                    <span className="truncate">
                      <span className="font-mono-tabular text-[var(--sentinel-text-subtle)] mr-2">{i + 1}.</span>
                      {trk.title} — <span className="text-[var(--sentinel-text-muted)]">{trk.artist}</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-muted)] shrink-0">
                      {formatTime(trk.durationSec)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {rightTab === 'Lyrics' && (
              <div className="space-y-2 text-xs">
                {currentTrack.lyrics ? (
                  currentTrack.lyrics.map((line, i) => (
                    <p key={i} className="text-[var(--sentinel-text)] leading-relaxed">
                      {line}
                    </p>
                  ))
                ) : (
                  <p className="text-[var(--sentinel-text-muted)]">
                    No embedded or LRC lyrics available for "{currentTrack.title}".
                  </p>
                )}
              </div>
            )}

            {rightTab === 'Ducking' && (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--sentinel-text)]">Auto-duck during voice guidance</span>
                  <ToggleSwitch
                    checked={settings.entertainment.duckingEnabled}
                    onChange={(v) =>
                      updateSettings({
                        ...settings,
                        entertainment: { ...settings.entertainment, duckingEnabled: v },
                      })
                    }
                    label="Enable audio ducking"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-[var(--sentinel-text-muted)]">
                    <span>Reduced Volume</span>
                    <span className="font-mono-tabular">{settings.entertainment.duckingPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={70}
                    value={settings.entertainment.duckingPercent}
                    onChange={(e) =>
                      updateSettings({
                        ...settings,
                        entertainment: { ...settings.entertainment, duckingPercent: Number(e.target.value) },
                      })
                    }
                    className="w-full accent-[var(--sentinel-accent)]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 rounded border border-[var(--sentinel-border)]">
                    <p className="text-[var(--sentinel-text-muted)]">Fade Duration</p>
                    <p className="font-mono-tabular text-[var(--sentinel-text)]">{settings.entertainment.fadeDurationMs} ms</p>
                  </div>
                  <div className="p-2 rounded border border-[var(--sentinel-border)]">
                    <p className="text-[var(--sentinel-text-muted)]">Restore Delay</p>
                    <p className="font-mono-tabular text-[var(--sentinel-text)]">{settings.entertainment.restoreDelayMs} ms</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={triggerDuckingPreview}
                  className="w-full py-1.5 rounded-md border border-[var(--sentinel-accent)] text-[var(--sentinel-accent)] font-medium hover:bg-[var(--sentinel-accent-soft)]"
                >
                  {duckingActive ? 'Ducking Active (Previewing)…' : 'Preview Audio Ducking'}
                </button>
              </div>
            )}
          </div>
        </Panel>
      </div>

      {/* Music Library & Smart Playlists */}
      <Panel className="p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['Songs', 'Albums', 'Artists', 'Favorites', 'Recently Played', 'Frequently Played'] as LibraryView[]).map(
              (view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => setLibraryView(view)}
                  className={`px-2.5 py-1 rounded text-xs whitespace-nowrap ${
                    libraryView === view
                      ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)] font-medium'
                      : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                  }`}
                >
                  {view}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Mood playlist filter"
              value={moodFilter}
              onChange={(e) => setMoodFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-xs text-[var(--sentinel-text)]"
            >
              <option value="All">All Smart Playlists</option>
              <option value="Gaming">Gaming Playlist</option>
              <option value="Focus">Focus Playlist</option>
              <option value="Relaxation">Relaxation Playlist</option>
            </select>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-[var(--sentinel-text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search local music…"
                className="pl-8 pr-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-xs text-[var(--sentinel-text)]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--sentinel-border)] text-[11px] text-[var(--sentinel-text-muted)]">
                <th className="py-2 px-3 font-medium">Title</th>
                <th className="py-2 px-3 font-medium">Artist</th>
                <th className="py-2 px-3 font-medium">Album</th>
                <th className="py-2 px-3 font-medium">Mood</th>
                <th className="py-2 px-3 font-medium">Format</th>
                <th className="py-2 px-3 font-medium text-right">Plays</th>
                <th className="py-2 px-3 font-medium text-right">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--sentinel-border)]">
              {filteredTracks.map((trk) => (
                <tr
                  key={trk.id}
                  onClick={() => {
                    setCurrentTrackId(trk.id);
                    setTrackProgressSec(0);
                  }}
                  className={`cursor-pointer hover:bg-[var(--sentinel-elevated)]/40 ${
                    trk.id === currentTrack.id ? 'bg-[var(--sentinel-elevated)]/60' : ''
                  }`}
                >
                  <td className="py-2.5 px-3 font-medium text-[var(--sentinel-text)]">{trk.title}</td>
                  <td className="py-2.5 px-3 text-[var(--sentinel-text-muted)]">{trk.artist}</td>
                  <td className="py-2.5 px-3 text-[var(--sentinel-text-muted)]">{trk.album}</td>
                  <td className="py-2.5 px-3 text-[var(--sentinel-text-muted)]">{trk.mood}</td>
                  <td className="py-2.5 px-3 font-mono-tabular text-[var(--sentinel-text-muted)]">{trk.format}</td>
                  <td className="py-2.5 px-3 text-right font-mono-tabular text-[var(--sentinel-text-muted)]">{trk.playCount}</td>
                  <td className="py-2.5 px-3 text-right font-mono-tabular text-[var(--sentinel-text)]">{formatTime(trk.durationSec)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* Online Entertainment (Explicitly Marked Unavailable Until Configured) */}
      <Panel className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-[var(--sentinel-accent)]" />
            <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
              Online Entertainment Integrations
            </h3>
          </div>
          <span className="text-[11px] text-[var(--sentinel-text-muted)]">Optional · External providers</span>
        </div>
        <StateBanner
          kind="unavailable"
          title="YouTube, Spotify, Online Radio, Podcasts & Video Playback are unavailable until configured"
          description="SENTINEL never bypasses service restrictions or requires paid subscriptions. Configure local media or authorize official provider connectors in Settings."
        />
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
          {['YouTube', 'Spotify', 'Online Radio', 'Podcasts', 'Video Playback'].map((svc) => (
            <div
              key={svc}
              className="p-2.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40 flex items-center justify-between"
            >
              <span className="text-[var(--sentinel-text)]">{svc}</span>
              <ListMusic className="w-3.5 h-3.5 text-[var(--sentinel-text-subtle)]" />
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
};
