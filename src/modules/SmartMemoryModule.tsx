import React, { useMemo, useState } from 'react';
import { Download, Edit3, Save, Search, Trash2, X } from 'lucide-react';
import { useSentinel } from '../context/SentinelContext';
import type { MemoryItem } from '../types/sentinel';
import { SectionHeader, ToggleSwitch } from '../components/shared/UiPrimitives';

const MEMORY_CATEGORIES: ('All' | MemoryItem['category'])[] = [
  'All',
  'User preferences',
  'Computer information',
  'Gaming progress',
  'Gaming preferences',
  'Entertainment preferences',
  'Music preferences',
  'Project context',
  'Important information',
  'Learned feedback',
  'Troubleshooting history',
];

export const SmartMemoryModule: React.FC = () => {
  const { memories, setMemories, settings, updateSettings, pushToast } = useSentinel();
  const [category, setCategory] = useState<'All' | MemoryItem['category']>('All');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return memories.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (q && !m.title.toLowerCase().includes(q) && !m.content.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [memories, category, search]);

  const handleSaveEdit = (id: string) => {
    setMemories((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, content: editContent, updatedAt: '2026-12-17' } : m
      )
    );
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
    pushToast({
      title: 'Memory Deleted',
      message: 'Removed simulated memory record from local view.',
      category: 'Reminders',
      priority: 'low',
    });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(memories, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sentinel-memory-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Smart Memory"
        subtitle="Transparent personal memory records. Only items provided by SENTINEL Core or edited by you appear here."
        simulated
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-[12px]">
              <span className="text-[var(--sentinel-text-muted)]">Memory Active</span>
              <ToggleSwitch
                checked={settings.privacy.memoryPersistencePermitted}
                onChange={(v) =>
                  updateSettings({ ...settings, privacy: { ...settings.privacy, memoryPersistencePermitted: v } })
                }
                label="Toggle memory persistence"
              />
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-secondary)] text-[12px] font-medium text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Export JSON
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Categories Rail */}
        <aside className="lg:col-span-3 matte-card overflow-hidden">
          <div className="p-3.5 border-b border-[var(--sentinel-border)]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--sentinel-text-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search memories…"
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/60 text-[12px] text-[var(--sentinel-text)] focus:outline-none focus:border-[var(--sentinel-accent)]"
              />
            </div>
          </div>

          <div className="p-2 space-y-0.5">
            {MEMORY_CATEGORIES.map((cat) => {
              const count = cat === 'All' ? memories.length : memories.filter((m) => m.category === cat).length;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-[10px] text-[12px] text-left transition-colors ${
                    active
                      ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)] font-medium border border-[var(--sentinel-accent)]/25'
                      : 'text-[var(--sentinel-text-muted)] border border-transparent hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]/60'
                  }`}
                >
                  <span className="truncate">{cat}</span>
                  <span className="font-mono-tabular text-[11px] shrink-0">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="p-4 border-t border-[var(--sentinel-border)] bg-[#0B1120]/30 text-[12px]">
            <label className="flex items-center justify-between gap-2 text-[var(--sentinel-text-muted)]">
              <span>Retention Window</span>
              <select
                value={settings.privacy.retentionDays}
                onChange={(e) =>
                  updateSettings({
                    ...settings,
                    privacy: { ...settings.privacy, retentionDays: Number(e.target.value) },
                  })
                }
                className="px-2.5 py-1 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] text-[11.5px] font-mono-tabular text-[var(--sentinel-text)]"
              >
                <option value={7}>7 days</option>
                <option value={30}>30 days</option>
                <option value={90}>90 days</option>
                <option value={365}>1 year</option>
              </select>
            </label>
          </div>
        </aside>

        {/* Right Chronological Memory Ledger */}
        <section className="lg:col-span-9 matte-card overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-[13px] text-[var(--sentinel-text-muted)]">
              No memory entries match your current search or category filter.
            </div>
          ) : (
            <div className="divide-y divide-[var(--sentinel-border)]">
              {filtered.map((mem) => {
                const isEditing = editingId === mem.id;
                return (
                  <div key={mem.id} className="px-5 py-4 space-y-2 hover:bg-[var(--sentinel-elevated)]/25 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)]">
                          {mem.category} · Source: {mem.source} · Created {mem.createdAt} · Updated {mem.updatedAt}
                        </p>
                        <h3 className="mt-0.5 font-display text-[14.5px] font-semibold text-[var(--sentinel-text)]">
                          {mem.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <ToggleSwitch
                          checked={mem.enabled}
                          onChange={(v) =>
                            setMemories((prev) => prev.map((m) => (m.id === mem.id ? { ...m, enabled: v } : m)))
                          }
                          label={`Enable ${mem.title}`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(mem.id);
                            setEditContent(mem.content);
                          }}
                          aria-label="Edit memory"
                          className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)] transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(mem.id)}
                          aria-label="Delete memory"
                          className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[#EF4444] hover:bg-[var(--sentinel-elevated)] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="space-y-2 pt-1">
                        <textarea
                          rows={3}
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full p-3 rounded-lg border border-[var(--sentinel-accent)] bg-[#0B1120]/70 text-[13px] text-[var(--sentinel-text)] focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-[var(--sentinel-border)] text-[12px] text-[var(--sentinel-text)]"
                          >
                            <X className="w-3.5 h-3.5" /> Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(mem.id)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[12px] font-semibold"
                          >
                            <Save className="w-3.5 h-3.5" /> Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p
                        className={`text-[13px] leading-relaxed ${
                          mem.enabled ? 'text-[var(--sentinel-text)]' : 'text-[var(--sentinel-text-muted)] opacity-60'
                        }`}
                      >
                        {mem.content}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
