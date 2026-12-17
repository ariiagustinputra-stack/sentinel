import React, { useState } from 'react';
import {
  CheckSquare,
  ExternalLink,
  FileCode2,
  FolderOpen,
  GitCommitHorizontal,
  Plus,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { mockCodex } from '../adapters/mockAdapter';
import { useSentinel } from '../context/SentinelContext';
import { UsageBar } from '../components/shared/Charts';
import { Panel, SectionHeader, StatusLabel } from '../components/shared/UiPrimitives';

export const ProductivityModule: React.FC = () => {
  const { projects, setProjects, pushToast } = useSentinel();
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
    <div className="space-y-5">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Project List */}
        <Panel className="lg:col-span-4 p-3 space-y-2">
          <div className="flex items-center justify-between px-1 pb-2 border-b border-[var(--sentinel-border)]">
            <span className="text-xs font-semibold text-[var(--sentinel-text)]">Projects on Drive D:</span>
            <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">{projects.length}</span>
          </div>

          <div className="space-y-2">
            {projects.map((prj) => {
              const selected = prj.id === selectedProject?.id;
              return (
                <button
                  key={prj.id}
                  type="button"
                  onClick={() => setSelectedProjectId(prj.id)}
                  className={`w-full text-left p-3 rounded-md border transition-colors ${
                    selected
                      ? 'border-[var(--sentinel-accent)] bg-[var(--sentinel-elevated)]'
                      : 'border-[var(--sentinel-border)] hover:border-[var(--sentinel-border-strong)] bg-[var(--sentinel-bg)]/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--sentinel-text)] truncate">{prj.name}</span>
                    <span className="font-mono-tabular text-[11px] text-[var(--sentinel-accent)]">{prj.progress}%</span>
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
        </Panel>

        {/* Center/Right: Selected Project Workspace & Optional Codex */}
        <div className="lg:col-span-8 space-y-4">
          {selectedProject && (
            <Panel className="p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--sentinel-border)]">
                <div>
                  <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                    {selectedProject.status} · Updated {selectedProject.lastUpdated}
                  </p>
                  <h2 className="font-display text-base font-semibold text-[var(--sentinel-text)]">
                    {selectedProject.name}
                  </h2>
                  <p className="text-xs font-mono-tabular text-[var(--sentinel-text-muted)]">{selectedProject.path}</p>
                </div>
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--sentinel-border-strong)] text-xs text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Open Project
                </button>
              </div>

              {/* Tasks */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-[var(--sentinel-text)] flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Task Management
                  </h3>
                  <span className="text-[11px] text-[var(--sentinel-text-muted)]">
                    {selectedProject.tasks.filter((t) => t.done).length}/{selectedProject.tasks.length} completed
                  </span>
                </div>

                <div className="space-y-1.5">
                  {selectedProject.tasks.map((task) => (
                    <label
                      key={task.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40 cursor-pointer text-xs"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => handleToggleTask(task.id)}
                          className="accent-[var(--sentinel-accent)]"
                        />
                        <span className={task.done ? 'line-through text-[var(--sentinel-text-muted)]' : 'text-[var(--sentinel-text)]'}>
                          {task.title}
                        </span>
                      </span>
                      <span className="text-[11px] text-[var(--sentinel-text-subtle)] shrink-0">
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
                    className="flex-1 px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-xs text-[var(--sentinel-text)]"
                  />
                  <button
                    type="button"
                    onClick={handleAddTask}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[var(--sentinel-elevated)] border border-[var(--sentinel-border-strong)] text-xs text-[var(--sentinel-text)]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>

              {/* Research & File Notes */}
              <div className="pt-2 border-t border-[var(--sentinel-border)] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-medium text-[var(--sentinel-text)] mb-1">Research & Notes</p>
                  <ul className="list-disc pl-4 space-y-1 text-[var(--sentinel-text-muted)]">
                    {selectedProject.notes.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-[var(--sentinel-text)] mb-1">Recommended Next Step</p>
                  <p className="text-[var(--sentinel-text-muted)]">{selectedProject.currentTask}</p>
                </div>
              </div>
            </Panel>
          )}

          {/* Optional Codex Integration Panel (No FCC or Claude Code) */}
          <Panel className="p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--sentinel-border)]">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[var(--sentinel-accent)]" />
                <div>
                  <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
                    Codex Integration (Optional)
                  </h3>
                  <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                    SENTINEL remains fully usable when Codex is closed or unavailable.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCodexConnected(!codexConnected)}
                className="px-3 py-1 rounded border border-[var(--sentinel-border-strong)] text-xs text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
              >
                {codexConnected ? 'Simulate Codex Offline' : 'Preview Codex Connected'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-2.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40">
                <p className="text-[11px] text-[var(--sentinel-text-muted)]">Active Target</p>
                <p className="font-mono-tabular text-[var(--sentinel-text)] truncate">D:\proyek\SENTINEL-SIX-FIX</p>
              </div>
              <div className="p-2.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40">
                <p className="text-[11px] text-[var(--sentinel-text-muted)]">Latest Checkpoint & Backup</p>
                <p className="text-[var(--sentinel-text)]">Checkpoint #42 · Drive D: Backup</p>
              </div>
              <div className="p-2.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40">
                <p className="text-[11px] text-[var(--sentinel-text-muted)]">Test & Quality Snapshot</p>
                <p className="text-[#22C55E]">18/18 checks · Audit clean (Sim)</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--sentinel-accent)] text-[#0B1120] text-xs font-semibold"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open Codex
              </button>
              <button
                type="button"
                onClick={() => void handleRequestAudit()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--sentinel-border-strong)] text-xs text-[var(--sentinel-text)]"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Request Code Audit
              </button>
              <button
                type="button"
                onClick={() => setAuditReportMessage('Checkpoint #42 diff: 4 adapter interfaces aligned with zero regressions (Simulated).')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--sentinel-border-strong)] text-xs text-[var(--sentinel-text)]"
              >
                <GitCommitHorizontal className="w-3.5 h-3.5" /> View Checkpoints
              </button>
              <button
                type="button"
                onClick={() => setAuditReportMessage('Test report: 18 passed, 0 failed · TypeScript strict check clean (Simulated).')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--sentinel-border-strong)] text-xs text-[var(--sentinel-text)]"
              >
                <FileCode2 className="w-3.5 h-3.5" /> View Test Reports
              </button>
            </div>

            {auditReportMessage && (
              <p className="text-xs text-[var(--sentinel-text-muted)] pt-1 border-t border-[var(--sentinel-border)]">
                {auditReportMessage}
              </p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
};
