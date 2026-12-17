import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useSentinel } from '../context/SentinelContext';
import { SectionHeader, StatusLabel } from '../components/shared/UiPrimitives';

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
    <div className="space-y-4">
      <SectionHeader
        title="Activity History"
        subtitle="Chronological log of system events, gaming sessions, AI recommendations, and troubleshooting actions. No raw screen recordings are stored."
        simulated
        actions={
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--sentinel-secondary)] border border-[var(--sentinel-border)]">
            {(['Gaming', 'Productivity', 'System Health'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setReviewTab(tab)}
                className={`px-3 py-1 rounded-lg text-[12px] font-medium transition-colors ${
                  reviewTab === tab
                    ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                    : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        }
      />

      {/* Session Review KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {reviewTab === 'Gaming' && (
          <>
            <div className="matte-card p-5">
              <p className="label-micro">Latest Session</p>
              <p className="mt-1.5 text-[14.5px] font-semibold text-[var(--sentinel-text)]">
                World of Warcraft: Forever · 1h 12m
              </p>
            </div>
            <div className="matte-card p-5">
              <p className="label-micro">Steps Completed</p>
              <p className="mt-1.5 text-[14.5px] font-mono-tabular font-semibold text-[var(--sentinel-accent)]">
                Westfall Steps 9 → 14
              </p>
            </div>
            <div className="matte-card p-5">
              <p className="label-micro">AI Coach Interventions</p>
              <p className="mt-1.5 text-[14.5px] font-mono-tabular font-semibold text-[var(--sentinel-text)]">
                1 exception review · 0 idle calls
              </p>
            </div>
          </>
        )}

        {reviewTab === 'Productivity' && (
          <>
            <div className="matte-card p-5">
              <p className="label-micro">Active Workspace</p>
              <p className="mt-1.5 text-[14.5px] font-mono-tabular font-semibold text-[var(--sentinel-text)] truncate">
                D:\proyek\SENTINEL-SIX-FIX
              </p>
            </div>
            <div className="matte-card p-5">
              <p className="label-micro">Checkpoints</p>
              <p className="mt-1.5 text-[14.5px] font-mono-tabular font-semibold text-[#22C55E]">
                Checkpoint #42 Verified
              </p>
            </div>
            <div className="matte-card p-5">
              <p className="label-micro">Focus Time</p>
              <p className="mt-1.5 text-[14.5px] font-mono-tabular font-semibold text-[var(--sentinel-text)]">
                2h 18m logged
              </p>
            </div>
          </>
        )}

        {reviewTab === 'System Health' && (
          <>
            <div className="matte-card p-5">
              <p className="label-micro">Thermal Peak</p>
              <p className="mt-1.5 text-[14.5px] font-mono-tabular font-semibold text-[var(--sentinel-text)]">
                CPU 64°C · GPU 67°C
              </p>
            </div>
            <div className="matte-card p-5">
              <p className="label-micro">Storage SMART</p>
              <p className="mt-1.5 text-[14.5px] font-semibold text-[#22C55E]">C: 96% · D: 98% (0 errors)</p>
            </div>
            <div className="matte-card p-5">
              <p className="label-micro">Windows Events</p>
              <p className="mt-1.5 text-[14.5px] font-mono-tabular font-semibold text-[#F59E0B]">
                1 driver latency advisory
              </p>
            </div>
          </>
        )}
      </div>

      {/* Split: Filter Rail + Chronological Event Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <aside className="lg:col-span-3 matte-card p-4 space-y-3.5 text-[12px]">
          <div className="flex items-center justify-between">
            <span className="label-micro">Filters</span>
            <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-muted)]">
              {filtered.length} events
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--sentinel-text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter activity…"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/60 text-[12px] text-[var(--sentinel-text)] focus:outline-none focus:border-[var(--sentinel-accent)]"
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--sentinel-text-muted)]">Date Window</span>
              <select
                aria-label="Date filter"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[var(--sentinel-text)]"
              >
                <option value="All">All Dates</option>
                <option value="Today">Today</option>
                <option value="Yesterday">Yesterday</option>
                <option value="Earlier">Earlier</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--sentinel-text-muted)]">Category</span>
              <select
                aria-label="Category filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[var(--sentinel-text)]"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Categories' : c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--sentinel-text-muted)]">Severity</span>
              <select
                aria-label="Severity filter"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[var(--sentinel-text)]"
              >
                <option value="All">All Severities</option>
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--sentinel-text-muted)]">Application</span>
              <select
                aria-label="Application filter"
                value={appFilter}
                onChange={(e) => setAppFilter(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[var(--sentinel-text)]"
              >
                {apps.map((a) => (
                  <option key={a} value={a}>
                    {a === 'All' ? 'All Applications' : a}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </aside>

        <section className="lg:col-span-9 matte-card overflow-hidden divide-y divide-[var(--sentinel-border)]">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-[13px] text-[var(--sentinel-text-muted)]">
              No activity records match your current filters.
            </div>
          ) : (
            filtered.map((evt) => (
              <div
                key={evt.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--sentinel-elevated)]/25 transition-colors"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                    <span className="font-mono-tabular">{evt.timestamp}</span> · {evt.category} · {evt.application}
                  </p>
                  <p className="text-[13.5px] font-semibold text-[var(--sentinel-text)]">{evt.title}</p>
                  <p className="text-[12.5px] text-[var(--sentinel-text-muted)] leading-relaxed">{evt.detail}</p>
                </div>
                <div className="shrink-0">
                  <StatusLabel tone={evt.severity} label={evt.severity.toUpperCase()} />
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
};
