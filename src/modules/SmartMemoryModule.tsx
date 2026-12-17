import React, { useMemo, useState } from 'react';
import { Download, Edit3, Save, Search, Trash2, X } from 'lucide-react';
import { useSentinel } from '../context/SentinelContext';
import type { MemoryItem } from '../types/sentinel';
import { Panel, SectionHeader, ToggleSwitch } from '../components/shared/UiPrimitives';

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
    <div className="space-y-5">
      <SectionHeader
        title="Smart Memory"
        subtitle="Transparent personal memory records. Only items provided by SENTINEL Core or edited by you appear here."
        simulated
        actions={
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs">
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--sentinel-border-strong)] text-xs text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
            >
              <Download className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Export JSON
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Categories Sidebar */}
        <Panel className="lg:col-span-3 p-3 space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[var(--sentinel-text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search memories…"
              className="w-full pl-8 pr-2.5 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-xs text-[var(--sentinel-text)]"
            />
          </div>

          <div className="space-y-0.5 pt-1">
            {MEMORY_CATEGORIES.map((cat) => {
              const count = cat === 'All' ? memories.length : memories.filter((m) => m.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs text-left transition-colors ${
                    category === cat
                      ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)] font-medium'
                      : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                  }`}
                >
                  <span className="truncate">{cat}</span>
                  <span className="font-mono-tabular text-[11px]">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[var(--sentinel-border)] space-y-1.5 text-xs">
            <label className="flex items-center justify-between text-[var(--sentinel-text-muted)]">
              <span>Retention Window</span>
              <select
                value={settings.privacy.retentionDays}
                onChange={(e) =>
                  updateSettings({
                    ...settings,
                    privacy: { ...settings.privacy, retentionDays: Number(e.target.value) },
                  })
                }
                className="px-2 py-1 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-[var(--sentinel-text)]"
              >
                <option value={7}>7 days</option>
                <option value={30}>30 days</option>
                <option value={90}>90 days</option>
                <option value={365}>1 year</option>
              </select>
            </label>
          </div>
        </Panel>

        {/* Memory Cards */}
        <div className="lg:col-span-9 space-y-3">
          {filtered.length === 0 ? (
            <Panel className="p-8 text-center text-xs text-[var(--sentinel-text-muted)]">
              No memory entries match your current search or category filter.
            </Panel>
          ) : (
            filtered.map((mem) => {
              const isEditing = editingId === mem.id;
              return (
                <Panel key={mem.id} className="p-4 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                        {mem.category} · Source: {mem.source} · Created {mem.createdAt} · Updated {mem.updatedAt}
                      </p>
                      <h3 className="mt-1 text-sm font-semibold text-[var(--sentinel-text)]">{mem.title}</h3>
                    </div>

                    <div className="flex items-center gap-2">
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
                        className="p-1.5 rounded text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(mem.id)}
                        aria-label="Delete memory"
                        className="p-1.5 rounded text-[var(--sentinel-text-muted)] hover:text-[#EF4444] hover:bg-[var(--sentinel-elevated)]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full p-2 rounded border border-[var(--sentinel-accent)] bg-[var(--sentinel-bg)] text-xs text-[var(--sentinel-text)]"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--sentinel-border)] text-xs"
                        >
                          <X className="w-3 h-3" /> Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(mem.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--sentinel-accent)] text-[#0B1120] text-xs font-semibold"
                        >
                          <Save className="w-3 h-3" /> Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className={`text-xs leading-relaxed ${mem.enabled ? 'text-[var(--sentinel-text)]' : 'text-[var(--sentinel-text-muted)] opacity-60'}`}>
                      {mem.content}
                    </p>
                  )}
                </Panel>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
