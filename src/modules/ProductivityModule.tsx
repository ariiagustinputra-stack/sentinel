import React, { useState } from 'react';
import {
  CheckSquare,
  ExternalLink,
  FileCode2,
  FolderOpen,
  GitCommitHorizontal,
  Globe,
  Plus,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { mockCodex } from '../adapters/mockAdapter';
import { useSentinel } from '../context/SentinelContext';
import { UsageBar } from '../components/shared/Charts';
import { SectionHeader, StatusLabel } from '../components/shared/UiPrimitives';

export const ProductivityModule: React.FC = () => {
  const { projects, setProjects, pushToast, requestInternetResearch } = useSentinel();
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id ?? '');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [codexConnected, setCodexConnected] = useState(false);
  const [auditReportMessage, setAuditReportMessage] = useState<string | null>(null);

  const selectedProject = projects.find((p) => p.id === selectedProjectId) ?? projects[0];

  const handleToggleTask = (taskId: string) => {
    setProjects((prev) =>
      prev.map((prj) => {
        if (prj.id !== selectedProject.id) return prj;
        const tasks = prj.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
        const doneCount = tasks.filter((t) => t.done).length;
        const progress = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : prj.progress;
        return { ...prj, tasks, progress };
      })
    );
  };

  const handleAddTask = () => {
    const title = newTaskTitle.trim();
    if (!title || !selectedProject) return;
    setProjects((prev) =>
      prev.map((prj) =>
        prj.id === selectedProject.id
          ? {
              ...prj,
              tasks: [...prj.tasks, { id: `t-${Date.now()}`, title, done: false, priority: 'medium' }],
            }
          : prj
      )
    );
    setNewTaskTitle('');
  };

  const handleRequestAudit = async () => {
    const res = await mockCodex.requestCodeAudit(selectedProject.path);
    if (res.data) {
      setAuditReportMessage(res.data.status);
      pushToast({
        title: 'Code Audit Queued (Simulated)',
        message: res.data.status,
        category: 'Project progress',
        priority: 'normal',
      });
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Productivity & Projects"
        subtitle="Workspace task management, Drive D: project tracking, and optional Codex integration."
        simulated
        actions={
          <StatusLabel
            tone={codexConnected ? 'success' : 'muted'}
            label={codexConnected ? 'Codex Bridge Simulated' : 'Codex Disconnected (Optional)'}
          />
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Projects on Drive D: + Codex Controls */}
        <div className="lg:col-span-4 space-y-4">
          <section className="matte-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--sentinel-border)] flex items-center justify-between">
              <span className="label-micro">Projects on Drive D:</span>
              <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)]">{projects.length}</span>
            </div>

            <div className="p-2 space-y-1">
              {projects.map((prj) => {
                const selected = prj.id === selectedProject?.id;
                return (
                  <button
                    key={prj.id}
                    type="button"
                    onClick={() => setSelectedProjectId(prj.id)}
                    className={`w-full text-left px-3.5 py-3 rounded-[10px] transition-colors ${
                      selected
                        ? 'bg-[var(--sentinel-accent-soft)] border border-[var(--sentinel-accent)]/30'
                        : 'border border-transparent hover:bg-[var(--sentinel-elevated)]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-[var(--sentinel-text)] truncate">{prj.name}</span>
                      <span className="font-mono-tabular text-[11.5px] font-semibold text-[var(--sentinel-accent)] shrink-0">
                        {prj.progress}%
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)] truncate">
                      {prj.path}
                    </p>
                    <div className="mt-2">
                      <UsageBar value={prj.progress} height={4} />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Codex Optional Integration Card */}
          <section className="matte-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[var(--sentinel-accent)] shrink-0" />
                <span className="text-[13px] font-semibold text-[var(--sentinel-text)]">Codex Integration</span>
              </div>
              <button
                type="button"
                onClick={() => setCodexConnected(!codexConnected)}
                className="px-2.5 py-1 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[11px] font-medium text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
              >
                {codexConnected ? 'Go Offline' : 'Preview Connected'}
              </button>
            </div>

            <div className="divide-y divide-[var(--sentinel-border)] border-y border-[var(--sentinel-border)] text-[11.5px]">
              <div className="py-2 flex justify-between gap-2">
                <span className="text-[var(--sentinel-text-muted)]">Target</span>
                <span className="font-mono-tabular text-[var(--sentinel-text)] truncate">D:\proyek\SENTINEL-SIX-FIX</span>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <span className="text-[var(--sentinel-text-muted)]">Backup</span>
                <span className="text-[var(--sentinel-text)] truncate">Checkpoint #42</span>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <span className="text-[var(--sentinel-text-muted)]">Checks</span>
                <span className="font-mono-tabular text-[#22C55E]">18/18 clean</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11.5px]">
              <button
                type="button"
                onClick={() =>
                  pushToast({
                    title: 'Codex Launcher',
                    message: 'Native Codex launch will be bound by the desktop host adapter.',
                    category: 'Codex availability',
                    priority: 'low',
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] font-semibold hover:bg-[var(--sentinel-accent-bright)]"
              >
                <ExternalLink className="w-3 h-3" /> Open Codex
              </button>
              <button
                type="button"
                onClick={() => void handleRequestAudit()}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
              >
                <ShieldCheck className="w-3 h-3 text-[var(--sentinel-accent)]" /> Code Audit
              </button>
              <button
                type="button"
                onClick={() =>
                  setAuditReportMessage(
                    'Checkpoint #42 diff: 4 adapter interfaces aligned with zero regressions (Simulated).'
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/40 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
              >
                <GitCommitHorizontal className="w-3 h-3" /> Checkpoints
              </button>
              <button
                type="button"
                onClick={() =>
                  setAuditReportMessage(
                    'Test report: 18 passed, 0 failed · TypeScript strict check clean (Simulated).'
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/40 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
              >
                <FileCode2 className="w-3 h-3" /> Test Reports
              </button>
            </div>

            {auditReportMessage && (
              <p className="text-[11px] font-mono-tabular text-[var(--sentinel-accent)] leading-snug">
                {auditReportMessage}
              </p>
            )}
          </section>
        </div>

        {/* Right Column: Selected Project Workspace */}
        <section className="lg:col-span-8 matte-card overflow-hidden">
          {selectedProject && (
            <div className="divide-y divide-[var(--sentinel-border)]">
              <div className="p-5 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
                    {selectedProject.status} · Updated {selectedProject.lastUpdated}
                  </p>
                  <h2 className="mt-1 font-display text-[18px] font-semibold text-[var(--sentinel-text)]">
                    {selectedProject.name}
                  </h2>
                  <p className="mt-0.5 text-[11.5px] font-mono-tabular text-[var(--sentinel-text-subtle)]">
                    {selectedProject.path}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      requestInternetResearch({
                        query:
                          selectedProject.name.toLowerCase().includes('polestar')
                            ? 'Polestar-Guides/polestar'
                            : `${selectedProject.name} architecture and API docs`,
                        mode: selectedProject.name.toLowerCase().includes('polestar')
                          ? 'GitHub Explorer'
                          : 'Deep Research',
                        originModule: 'productivity',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[12px] font-medium text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)] transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Research Docs
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      pushToast({
                        title: 'Open Project Folder',
                        message: `Folder open adapter requested for ${selectedProject.path}`,
                        category: 'Project progress',
                        priority: 'low',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[12px] font-medium text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)] transition-colors"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Open Project
                  </button>
                </div>
              </div>

              {/* Tasks List */}
              <div className="p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="label-micro flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Task Management
                  </h3>
                  <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
                    {selectedProject.tasks.filter((t) => t.done).length}/{selectedProject.tasks.length} completed
                  </span>
                </div>

                <div className="divide-y divide-[var(--sentinel-border)] border-y border-[var(--sentinel-border)]">
                  {selectedProject.tasks.map((task) => (
                    <label
                      key={task.id}
                      className="flex items-center justify-between gap-3 py-2.5 px-2 hover:bg-[var(--sentinel-elevated)]/40 cursor-pointer text-[12.5px] transition-colors rounded-md"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => handleToggleTask(task.id)}
                          className="w-3.5 h-3.5 accent-[var(--sentinel-accent)] rounded-sm"
                        />
                        <span
                          className={
                            task.done
                              ? 'line-through text-[var(--sentinel-text-muted)]'
                              : 'text-[var(--sentinel-text)] font-medium'
                          }
                        >
                          {task.title}
                        </span>
                      </span>
                      <span className="text-[10.5px] font-mono-tabular uppercase tracking-wider text-[var(--sentinel-text-subtle)] shrink-0">
                        {task.priority}
                      </span>
                    </label>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                    placeholder="Add project task…"
                    className="flex-1 px-3.5 py-2 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/60 text-[12.5px] text-[var(--sentinel-text)] focus:outline-none focus:border-[var(--sentinel-accent)]"
                  />
                  <button
                    type="button"
                    onClick={handleAddTask}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--sentinel-elevated)] border border-[var(--sentinel-border-strong)] text-[12px] font-medium text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Add Task
                  </button>
                </div>
              </div>

              {/* Split Notes & Recommended Next Step */}
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--sentinel-border)] text-[12.5px]">
                <div className="p-5">
                  <p className="label-micro mb-2">Research & Notes</p>
                  <ul className="list-disc pl-4 space-y-1.5 text-[var(--sentinel-text-muted)] leading-relaxed">
                    {selectedProject.notes.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-5">
                  <p className="label-micro mb-2">Recommended Next Step</p>
                  <p className="text-[var(--sentinel-text)] leading-relaxed">{selectedProject.currentTask}</p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
