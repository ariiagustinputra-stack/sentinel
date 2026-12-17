import React, { useMemo, useState } from 'react';
import {
  FolderPlus,
  Globe,
  Heart,
  ListMusic,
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
import { SectionHeader, ToggleSwitch } from '../components/shared/UiPrimitives';

type LibraryView = 'Songs' | 'Albums' | 'Artists' | 'Favorites' | 'Recently Played' | 'Frequently Played';

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const AlbumCoverArt: React.FC<{ tone: string; title: string; size?: 'sm' | 'lg' }> = ({
  tone,
  title,
  size = 'lg',
}) => {
  const dim = size === 'lg' ? 'w-28 h-28 sm:w-36 sm:h-36 rounded-xl' : 'w-full aspect-square rounded-lg';
  const seed = title.charCodeAt(0) % 3;
  return (
    <div
      className={`${dim} shrink-0 border border-white/10 overflow-hidden shadow-xl relative`}
      style={{ backgroundColor: tone }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <defs>
          <radialGradient id={`g-${title.replace(/\W/g, '')}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#0B1120" stopOpacity="0.6" />
          </radialGradient>
        </defs>
        <rect width="120" height="120" fill={`url(#g-${title.replace(/\W/g, '')})`} />
        {seed === 0 && (
          <>
            <circle cx="60" cy="60" r="40" fill="none" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1.2" />
            <circle cx="60" cy="60" r="24" fill="none" stroke="#D4AF37" strokeOpacity="0.7" strokeWidth="1.4" />
            <circle cx="60" cy="60" r="7" fill="#D4AF37" />
          </>
        )}
        {seed === 1 && (
          <>
            <polygon points="60,18 98,60 60,102 22,60" fill="none" stroke="#D4AF37" strokeOpacity="0.6" strokeWidth="1.4" />
            <polygon points="60,34 82,60 60,86 38,60" fill="#D4AF37" fillOpacity="0.22" stroke="#D4AF37" strokeWidth="1.2" />
          </>
        )}
        {seed === 2 && (
          <>
            <path d="M18 82 Q 60 22, 102 82" fill="none" stroke="#D4AF37" strokeOpacity="0.7" strokeWidth="1.6" />
            <path d="M26 92 Q 60 44, 94 92" fill="none" stroke="#D4AF37" strokeOpacity="0.4" strokeWidth="1.2" />
            <circle cx="60" cy="36" r="6" fill="#D4AF37" />
          </>
        )}
      </svg>
    </div>
  );
};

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
    requestInternetResearch,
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

  const smartCollections = [
    { id: 'All', title: 'All Local Music', sub: `${tracks.length} tracks · D:\\Music`, tone: '#1E2A3A' },
    { id: 'Focus', title: 'Focus & Deep Work', sub: 'Instrumental · FLAC', tone: '#1C3144' },
    { id: 'Gaming', title: 'Quest & Raid Mix', sub: 'Atmospheric · WoW', tone: '#3E2E1D' },
    { id: 'Relaxation', title: 'Midnight Orbit', sub: 'Ambient · WAV/FLAC', tone: '#25243D' },
  ];

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Entertainment"
        subtitle="Local lossless music library, smart mood playlists, voice audio ducking, and optional service connectors."
        simulated
        actions={
          <button
            type="button"
            onClick={handleImportFolder}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-secondary)] text-[12px] font-medium text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
          >
            <FolderPlus className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Import Folder
          </button>
        }
      />

      {/* 3-Column Bento Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Library & Connectors */}
        <div className="xl:col-span-3 space-y-4">
          <section className="matte-card p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="label-micro">Your Library</h2>
              <span className="text-[10.5px] font-mono-tabular text-[var(--sentinel-text-subtle)]">D:\Music</span>
            </div>

            <div className="flex flex-wrap gap-1">
              {(['Songs', 'Albums', 'Artists', 'Favorites', 'Frequently Played'] as LibraryView[]).map((view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => setLibraryView(view)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                    libraryView === view
                      ? 'bg-[var(--sentinel-accent)] text-[#0B1120]'
                      : 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--sentinel-text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter library…"
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/60 text-[12px] text-[var(--sentinel-text)] focus:outline-none focus:border-[var(--sentinel-accent)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {smartCollections.map((col) => {
                const active = moodFilter === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setMoodFilter(col.id)}
                    className={`p-2 rounded-xl border text-left transition-colors ${
                      active
                        ? 'border-[var(--sentinel-accent)]/55 bg-[var(--sentinel-elevated)]'
                        : 'border-[var(--sentinel-border)] bg-[#0B1120]/45 hover:border-[var(--sentinel-border-strong)]'
                    }`}
                  >
                    <AlbumCoverArt tone={col.tone} title={col.title} size="sm" />
                    <p className="mt-2 text-[11.5px] font-medium text-[var(--sentinel-text)] truncate">{col.title}</p>
                    <p className="text-[10px] text-[var(--sentinel-text-muted)] truncate">{col.sub}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="matte-card p-4 space-y-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1.5 label-micro">
                <Radio className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Connectors
              </span>
              <span className="text-[10px] font-mono-tabular text-[var(--sentinel-text-subtle)]">Not Configured</span>
            </div>
            <p className="text-[11.5px] text-[var(--sentinel-text-muted)] leading-snug">
              YouTube, Spotify, Online Radio, Podcasts & Video Playback remain offline until configured in Settings.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5 text-[10.5px]">
              {['YouTube', 'Spotify', 'Online Radio', 'Podcasts', 'Video Playback'].map((svc) => (
                <span
                  key={svc}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/50 text-[var(--sentinel-text-muted)]"
                >
                  <ListMusic className="w-2.5 h-2.5 text-[var(--sentinel-text-subtle)]" />
                  {svc}
                </span>
              ))}
            </div>
          </section>
        </div>

        {/* Center: Now Playing Hero Showcase + Clean Tracklist */}
        <div className="xl:col-span-6 space-y-4">
          <section
            className="matte-card p-5 space-y-5"
            style={{
              background: `linear-gradient(155deg, ${currentTrack.artworkTone}99 0%, #131B2E 70%)`,
            }}
          >
            <div className="flex flex-col sm:flex-row sm:items-end gap-5">
              <AlbumCoverArt tone={currentTrack.artworkTone} title={currentTrack.title} size="lg" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <span className="label-micro text-[var(--sentinel-accent)]">
                  Now Playing · {currentTrack.format} · {currentTrack.bitrate}
                </span>
                <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[var(--sentinel-text)] truncate">
                  {currentTrack.title}
                </h2>
                <p className="text-[13px] text-[var(--sentinel-text-muted)] truncate">
                  <span className="font-semibold text-[var(--sentinel-text)]">{currentTrack.artist}</span> ·{' '}
                  {currentTrack.album} · {currentTrack.mood}
                </p>
                <p className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)] truncate">
                  {currentTrack.folder}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="w-11 h-11 rounded-full bg-[var(--sentinel-accent)] text-[#0B1120] flex items-center justify-center hover:bg-[var(--sentinel-accent-bright)] transition-colors shadow-lg"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={prevTrack}
                    aria-label="Previous track"
                    className="p-2 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-white/5"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextTrack}
                    aria-label="Next track"
                    className="p-2 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-white/5"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShuffle(!shuffle)}
                    aria-label="Toggle shuffle"
                    className={`p-2 rounded-lg ${
                      shuffle ? 'text-[var(--sentinel-accent)]' : 'text-[var(--sentinel-text-muted)]'
                    }`}
                  >
                    <Shuffle className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setRepeat(repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off')
                    }
                    aria-label="Cycle repeat"
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] ${
                      repeat !== 'off' ? 'text-[var(--sentinel-accent)]' : 'text-[var(--sentinel-text-muted)]'
                    }`}
                  >
                    <Repeat className="w-4 h-4" />
                    <span>{repeat === 'one' ? '1' : repeat === 'all' ? 'All' : ''}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleTrackFavorite(currentTrack.id)}
                    aria-label="Toggle favorite"
                    className="p-2 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        currentTrack.favorite ? 'fill-[#EF4444] text-[#EF4444]' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMuted(!muted)}
                    aria-label="Mute"
                    className="p-1 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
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
                    className="w-24 h-1 accent-[var(--sentinel-accent)] cursor-pointer"
                  />
                </div>
              </div>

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
                  className="flex-1 h-1 accent-[var(--sentinel-accent)] cursor-pointer"
                />
                <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)] w-9">
                  {formatTime(currentTrack.durationSec)}
                </span>
              </div>
            </div>
          </section>

          {/* Track Rows Matte Card */}
          <section className="matte-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="border-b border-[var(--sentinel-border)] bg-[#0B1120]/45">
                    <th className="label-micro py-3 pl-5 pr-2 w-8">#</th>
                    <th className="label-micro py-3 px-3">Title</th>
                    <th className="label-micro py-3 px-3 hidden sm:table-cell">Album</th>
                    <th className="label-micro py-3 px-3 text-right">Plays</th>
                    <th className="label-micro py-3 pl-3 pr-5 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--sentinel-border)]">
                  {filteredTracks.map((trk, idx) => {
                    const active = trk.id === currentTrack.id;
                    return (
                      <tr
                        key={trk.id}
                        onClick={() => {
                          setCurrentTrackId(trk.id);
                          setTrackProgressSec(0);
                        }}
                        className={`cursor-pointer transition-colors ${
                          active ? 'bg-[var(--sentinel-elevated)]' : 'hover:bg-[var(--sentinel-elevated)]/45'
                        }`}
                      >
                        <td className={`py-3 pl-5 pr-2 font-mono-tabular ${active ? 'text-[var(--sentinel-accent)] font-semibold' : 'text-[var(--sentinel-text-subtle)]'}`}>
                          {idx + 1}
                        </td>
                        <td className="py-3 px-3">
                          <p className={`font-medium ${active ? 'text-[var(--sentinel-accent)]' : 'text-[var(--sentinel-text)]'}`}>
                            {trk.title}
                          </p>
                          <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                            {trk.artist} · {trk.format}
                          </p>
                        </td>
                        <td className="py-3 px-3 text-[var(--sentinel-text-muted)] hidden sm:table-cell">{trk.album}</td>
                        <td className="py-3 px-3 text-right font-mono-tabular text-[var(--sentinel-text-muted)]">{trk.playCount}</td>
                        <td className="py-3 pl-3 pr-5 text-right font-mono-tabular text-[var(--sentinel-text)]">{formatTime(trk.durationSec)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right: Queue, Lyrics & Audio Ducking Studio */}
        <section className="xl:col-span-3 matte-card overflow-hidden">
          <div className="p-2 border-b border-[var(--sentinel-border)] bg-[#0B1120]/45 flex items-center gap-1">
            {(['Queue', 'Lyrics', 'Ducking'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setRightTab(t)}
                className={`flex-1 py-1.5 rounded-lg text-[11.5px] font-medium transition-colors ${
                  rightTab === t
                    ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)]'
                    : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="p-2 max-h-[540px] overflow-y-auto">
            {rightTab === 'Queue' && (
              <div className="space-y-1">
                {tracks.map((trk, i) => (
                  <button
                    key={trk.id}
                    type="button"
                    onClick={() => {
                      setCurrentTrackId(trk.id);
                      setTrackProgressSec(0);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-[12px] text-left transition-colors border ${
                      trk.id === currentTrack.id
                        ? 'bg-[var(--sentinel-accent-soft)] border-[var(--sentinel-accent)]/25 text-[var(--sentinel-accent)]'
                        : 'border-transparent hover:bg-[var(--sentinel-elevated)]/60 text-[var(--sentinel-text)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        <span className="font-mono-tabular text-[var(--sentinel-text-subtle)] mr-1.5">{i + 1}.</span>
                        {trk.title}
                      </p>
                      <p className="text-[11px] text-[var(--sentinel-text-muted)] truncate">{trk.artist}</p>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-muted)] shrink-0">
                      {formatTime(trk.durationSec)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {rightTab === 'Lyrics' && (
              <div className="p-3 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="label-micro truncate">
                    Lyrics · {currentTrack.title}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      requestInternetResearch({
                        query: `${currentTrack.artist} ${currentTrack.title} lyrics and discography`,
                        mode: 'Web Search',
                        originModule: 'entertainment',
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11px] text-[var(--sentinel-accent)] hover:underline shrink-0"
                  >
                    <Globe className="w-3 h-3" /> Research
                  </button>
                </div>
                {currentTrack.lyrics ? (
                  currentTrack.lyrics.map((line, i) => (
                    <p key={i} className="text-[13px] text-[var(--sentinel-text)] leading-relaxed">
                      {line}
                    </p>
                  ))
                ) : (
                  <p className="text-[12px] text-[var(--sentinel-text-muted)] leading-relaxed">
                    No embedded or LRC lyrics found for "{currentTrack.title}".
                  </p>
                )}
              </div>
            )}

            {rightTab === 'Ducking' && (
              <div className="p-3 space-y-4 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--sentinel-text)]">Auto-duck on Voice</span>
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
                <div className="space-y-1.5">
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
                    className="w-full h-1 accent-[var(--sentinel-accent)]"
                  />
                </div>
                <div className="grid grid-cols-2 rounded-lg border border-[var(--sentinel-border)] divide-x divide-[var(--sentinel-border)] bg-[#0B1120]/50 text-[11px]">
                  <div className="p-3">
                    <p className="label-micro">Fade</p>
                    <p className="mt-1 font-mono-tabular text-[var(--sentinel-text)]">{settings.entertainment.fadeDurationMs} ms</p>
                  </div>
                  <div className="p-3">
                    <p className="label-micro">Restore</p>
                    <p className="mt-1 font-mono-tabular text-[var(--sentinel-text)]">{settings.entertainment.restoreDelayMs} ms</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={triggerDuckingPreview}
                  className="w-full py-2 rounded-lg border border-[var(--sentinel-accent)]/50 text-[var(--sentinel-accent)] font-medium hover:bg-[var(--sentinel-accent-soft)] transition-colors"
                >
                  {duckingActive ? 'Ducking Active…' : 'Preview Audio Ducking'}
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
