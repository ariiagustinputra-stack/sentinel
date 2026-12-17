import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useSentinel } from '../context/SentinelContext';
import { Panel, SectionHeader, StatusLabel } from '../components/shared/UiPrimitives';

export const ActivityHistoryModule: React.FC = () => {
  const { history } = useSentinel();
  const [dateFilter, setDateFilter] = useState<'All' | 'Today' | 'Yesterday' | 'Earlier'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [appFilter, setAppFilter] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [reviewTab, setReviewTab] = useState<'Gaming' | 'Productivity' | 'System Health'>('Gaming');

  const categories = ['All', ...Array.from(new Set(history.map((h) => h.category)))];
  const apps = ['All', ...Array.from(new Set(history.map((h) => h.application)))];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((item) => {
      if (dateFilter !== 'All' && item.dateGroup !== dateFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (severityFilter !== 'All' && item.severity !== severityFilter) return false;
      if (appFilter !== 'All' && item.application !== appFilter) return false;
      if (q && !item.title.toLowerCase().includes(q) && !item.detail.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [history, dateFilter, categoryFilter, severityFilter, appFilter, query]);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Activity History"
        subtitle="Chronological log of system events, gaming sessions, AI recommendations, and troubleshooting actions. No raw screen recordings are stored."
        simulated
      />

      {/* Session Review Summary Cards */}
      <Panel className="p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--sentinel-border)]">
          <h2 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">Session Review</h2>
          <div className="flex items-center gap-1 p-1 rounded bg-[var(--sentinel-bg)] border border-[var(--sentinel-border)]">
            {(['Gaming', 'Productivity', 'System Health'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setReviewTab(tab)}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  reviewTab === tab
                    ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)] font-medium'
                    : 'text-[var(--sentinel-text-muted)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {reviewTab === 'Gaming' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40">
              <p className="text-[var(--sentinel-text-muted)]">Latest Session</p>
              <p className="mt-1 font-semibold text-[var(--sentinel-text)]">World of Warcraft: Forever · 1h 12m</p>
            </div>
            <div className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40">
              <p className="text-[var(--sentinel-text-muted)]">Steps Completed</p>
              <p className="mt-1 font-mono-tabular font-semibold text-[var(--sentinel-accent)]">Westfall Steps 9 → 14</p>
            </div>
            <div className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40">
              <p className="text-[var(--sentinel-text-muted)]">AI Coach Interventions</p>
              <p className="mt-1 font-mono-tabular font-semibold text-[var(--sentinel-text)]">1 exception review · 0 idle calls</p>
            </div>
          </div>
        )}

        {reviewTab === 'Productivity' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40">
              <p className="text-[var(--sentinel-text-muted)]">Active Workspace</p>
              <p className="mt-1 font-semibold text-[var(--sentinel-text)]">D:\proyek\SENTINEL-SIX-FIX</p>
            </div>
            <div className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40">
              <p className="text-[var(--sentinel-text-muted)]">Checkpoints</p>
              <p className="mt-1 font-mono-tabular font-semibold text-[#22C55E]">Checkpoint #42 Verified</p>
            </div>
            <div className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40">
              <p className="text-[var(--sentinel-text-muted)]">Focus Time</p>
              <p className="mt-1 font-mono-tabular font-semibold text-[var(--sentinel-text)]">2h 18m logged</p>
            </div>
          </div>
        )}

        {reviewTab === 'System Health' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40">
              <p className="text-[var(--sentinel-text-muted)]">Thermal Peak</p>
              <p className="mt-1 font-mono-tabular font-semibold text-[var(--sentinel-text)]">CPU 64°C · GPU 67°C</p>
            </div>
            <div className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40">
              <p className="text-[var(--sentinel-text-muted)]">Storage SMART</p>
              <p className="mt-1 font-semibold text-[#22C55E]">C: 96% · D: 98% (0 errors)</p>
            </div>
            <div className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40">
              <p className="text-[var(--sentinel-text-muted)]">Windows Events</p>
              <p className="mt-1 font-mono-tabular font-semibold text-[#F59E0B]">1 driver latency advisory</p>
            </div>
          </div>
        )}
      </Panel>

      {/* Filters */}
      <Panel className="p-3 flex flex-wrap items-center gap-2 text-xs">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-[var(--sentinel-text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter activity…"
            className="w-full pl-8 pr-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-[var(--sentinel-text)]"
          />
        </div>

        <select
          aria-label="Date filter"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
          className="px-2.5 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-[var(--sentinel-text)]"
        >
          <option value="All">All Dates</option>
          <option value="Today">Today</option>
          <option value="Yesterday">Yesterday</option>
          <option value="Earlier">Earlier</option>
        </select>

        <select
          aria-label="Category filter"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-[var(--sentinel-text)]"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Categories' : c}
            </option>
          ))}
        </select>

        <select
          aria-label="Severity filter"
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-[var(--sentinel-text)]"
        >
          <option value="All">All Severities</option>
          <option value="info">Info</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="error">Error</option>
        </select>

        <select
          aria-label="Application filter"
          value={appFilter}
          onChange={(e) => setAppFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-[var(--sentinel-text)]"
        >
          {apps.map((a) => (
            <option key={a} value={a}>
              {a === 'All' ? 'All Applications' : a}
            </option>
          ))}
        </select>
      </Panel>

      {/* Timeline List */}
      <Panel className="divide-y divide-[var(--sentinel-border)]">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--sentinel-text-muted)]">
            No activity records match your current filters.
          </div>
        ) : (
          filtered.map((evt) => (
            <div key={evt.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                  <span className="font-mono-tabular">{evt.timestamp}</span> · {evt.category} · {evt.application}
                </p>
                <p className="text-xs font-semibold text-[var(--sentinel-text)]">{evt.title}</p>
                <p className="text-xs text-[var(--sentinel-text-muted)]">{evt.detail}</p>
              </div>
              <StatusLabel tone={evt.severity} label={evt.severity.toUpperCase()} />
            </div>
          ))
        )}
      </Panel>
    </div>
  );
};
