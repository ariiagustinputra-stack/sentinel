import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  FileText,
  Image as ImageIcon,
  Mic,
  PanelRight,
  Plus,
  RefreshCw,
  Search,
  Send,
  Square,
  Volume2,
} from 'lucide-react';
import { mockAIAdapter } from '../adapters/mockAdapter';
import { useSentinel } from '../context/SentinelContext';
import type { AssistantMode, ChatMessage, ConversationThread } from '../types/sentinel';
import { Panel, SectionHeader, StatusLabel } from '../components/shared/UiPrimitives';

const MODES: AssistantMode[] = [
  'General Assistant',
  'Computer Expert',
  'Gaming Coach',
  'Entertainment Assistant',
  'Coding Assistant',
  'Research Assistant',
];

export const AIAssistantModule: React.FC = () => {
  const {
    threads,
    setThreads,
    metrics,
    memories,
    settings,
    setFloatingVoice,
    pushToast,
  } = useSentinel();

  const [activeThreadId, setActiveThreadId] = useState<string>(threads[0]?.id ?? '');
  const [threadSearch, setThreadSearch] = useState('');
  const [composer, setComposer] = useState('');
  const [mode, setMode] = useState<AssistantMode>('Gaming Coach');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showContextPanel, setShowContextPanel] = useState(true);
  const [screenContextPermitted, setScreenContextPermitted] = useState(false);
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(false);
  const [attachedItems, setAttachedItems] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [sharedContext, setSharedContext] = useState<Record<string, boolean>>({
    activeApp: true,
    currentActivity: true,
    systemInfo: true,
    currentGame: true,
    memories: true,
    tools: true,
  });

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];

  const filteredThreads = useMemo(() => {
    const q = threadSearch.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.mode.toLowerCase().includes(q) ||
        t.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [threads, threadSearch]);

  const handleNewConversation = () => {
    const newThread: ConversationThread = {
      id: `thr-${Date.now()}`,
      title: `New ${mode} Session`,
      mode,
      updatedAt: 'Just now',
      messages: [],
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
  };

  const handleSend = async (overridePrompt?: string) => {
    const text = (overridePrompt ?? composer).trim();
    if (!text || !activeThread || isGenerating) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode,
    };

    if (!overridePrompt) setComposer('');
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              title: t.messages.length === 0 ? text.slice(0, 42) : t.title,
              mode,
              updatedAt: 'Just now',
              messages: [...t.messages, userMsg],
            }
          : t
      )
    );

    setIsGenerating(true);
    const sharedKeys = Object.entries(sharedContext)
      .filter(([, enabled]) => enabled)
      .map(([k]) => k);
    if (screenContextPermitted) sharedKeys.push('screenContext(OCR)');

    const res = await mockAIAdapter.sendMessage({
      threadId: activeThread.id,
      prompt: text,
      mode,
      sharedContextKeys: sharedKeys,
    });
    setIsGenerating(false);

    if (res.ok && res.data) {
      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: res.data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode,
        model: `${settings.aiProviders.qwenModel} (Simulated)`,
        confidence: res.data.confidence,
        evidence: res.data.evidence,
      };
      setThreads((prev) =>
        prev.map((t) => (t.id === activeThread.id ? { ...t, messages: [...t.messages, assistantMsg] } : t))
      );
      setAttachedItems([]);
    }
  };

  const handleStop = () => {
    void mockAIAdapter.stopGeneration(activeThread?.id ?? '');
    setIsGenerating(false);
  };

  const handleRegenerate = () => {
    if (!activeThread) return;
    const lastUser = [...activeThread.messages].reverse().find((m) => m.role === 'user');
    if (lastUser) void handleSend(lastUser.content);
  };

  const handleCopy = (id: string, content: string) => {
    void navigator.clipboard?.writeText(content);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="h-full flex flex-col gap-4">
      <SectionHeader
        title="AI Assistant"
        subtitle="Context-aware conversational companion powered by Qwen via SENTINEL Core."
        simulated
        actions={
          <div className="flex items-center gap-2">
            <StatusLabel tone="info" label={`${settings.aiProviders.activeProvider} · ${settings.aiProviders.qwenModel}`} />
            <button
              type="button"
              onClick={() => setShowContextPanel(!showContextPanel)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs transition-colors ${
                showContextPanel
                  ? 'border-[var(--sentinel-accent)] text-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)]'
                  : 'border-[var(--sentinel-border)] text-[var(--sentinel-text-muted)]'
              }`}
            >
              <PanelRight className="w-3.5 h-3.5" />
              <span>Context Panel</span>
            </button>
          </div>
        }
      />

      <div className="flex-1 min-h-[540px] grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Conversation Sidebar */}
        <Panel className="lg:col-span-3 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-[var(--sentinel-border)] space-y-2">
            <button
              type="button"
              onClick={handleNewConversation}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[var(--sentinel-accent)] text-[#0B1120] text-xs font-semibold hover:opacity-90"
            >
              <Plus className="w-3.5 h-3.5" /> New Conversation
            </button>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[var(--sentinel-text-muted)]" />
              <input
                type="text"
                value={threadSearch}
                onChange={(e) => setThreadSearch(e.target.value)}
                placeholder="Search history…"
                className="w-full pl-8 pr-3 py-1.5 rounded-md border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-xs text-[var(--sentinel-text)] focus:outline-none focus:border-[var(--sentinel-accent)]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredThreads.map((t) => {
              const selected = t.id === activeThread?.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveThreadId(t.id);
                    setMode(t.mode);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-md transition-colors ${
                    selected
                      ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-text)]'
                      : 'text-[var(--sentinel-text-muted)] hover:bg-[var(--sentinel-bg)]/50 hover:text-[var(--sentinel-text)]'
                  }`}
                >
                  <p className="text-xs font-medium truncate">{t.title}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--sentinel-text-subtle)] truncate">
                    {t.mode} · {t.updatedAt}
                  </p>
                </button>
              );
            })}
          </div>
        </Panel>

        {/* Main Chat Surface */}
        <Panel className={`${showContextPanel ? 'lg:col-span-6' : 'lg:col-span-9'} flex flex-col overflow-hidden`}>
          {/* Mode Selector Bar */}
          <div className="px-3 py-2 border-b border-[var(--sentinel-border)] flex items-center gap-1.5 overflow-x-auto">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-2.5 py-1 rounded text-[11px] whitespace-nowrap transition-colors ${
                  mode === m
                    ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)] font-medium'
                    : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {activeThread && activeThread.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <p className="font-display text-base font-medium text-[var(--sentinel-text)]">
                  {mode} Ready
                </p>
                <p className="mt-1 text-xs text-[var(--sentinel-text-muted)] max-w-md">
                  Messages in this prototype return simulated responses showing how local context, memories, and mode constraints will pass to SENTINEL Core.
                </p>
              </div>
            ) : (
              activeThread?.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[var(--sentinel-accent-soft)] border border-[var(--sentinel-accent)]/30 text-[var(--sentinel-text)]'
                        : 'bg-[var(--sentinel-elevated)] border border-[var(--sentinel-border)] text-[var(--sentinel-text)]'
                    }`}
                  >
                    <p>{msg.content}</p>
                    {msg.role === 'assistant' && (
                      <div className="mt-2 pt-2 border-t border-[var(--sentinel-border)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--sentinel-text-muted)]">
                        <span>
                          {msg.model}
                          {msg.confidence ? ` · Confidence ${Math.round(msg.confidence * 100)}%` : ''}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 hover:text-[var(--sentinel-text)]"
                          >
                            {copiedId === msg.id ? <Check className="w-3 h-3 text-[#22C55E]" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleRegenerate}
                            className="inline-flex items-center gap-1 hover:text-[var(--sentinel-text)]"
                          >
                            <RefreshCw className="w-3 h-3" /> Regenerate
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  <span className="mt-1 text-[10px] font-mono-tabular text-[var(--sentinel-text-subtle)]">
                    {msg.timestamp}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Composer */}
          <div className="p-3 border-t border-[var(--sentinel-border)] space-y-2 bg-[var(--sentinel-bg)]/40">
            {attachedItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--sentinel-text-muted)]">
                <span>Attached:</span>
                {attachedItems.map((item, i) => (
                  <button
                    key={`${item}-${i}`}
                    type="button"
                    onClick={() => setAttachedItems((prev) => prev.filter((_, idx) => idx !== i))}
                    className="underline hover:text-[var(--sentinel-text)]"
                  >
                    {item} (remove)
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                value={composer}
                onChange={(e) => setComposer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder={`Ask ${mode}… (Simulated prototype)`}
                className="flex-1 resize-none rounded-md border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] px-3 py-2 text-xs text-[var(--sentinel-text)] focus:outline-none focus:border-[var(--sentinel-accent)]"
              />
              {isGenerating ? (
                <button
                  type="button"
                  onClick={handleStop}
                  className="px-3 py-2 rounded-md border border-[#EF4444] text-[#EF4444] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Square className="w-3.5 h-3.5" /> Stop
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSend()}
                  disabled={!composer.trim()}
                  className="px-3.5 py-2 rounded-md bg-[var(--sentinel-accent)] text-[#0B1120] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" /> Send
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--sentinel-text-muted)]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAttachedItems((p) => [...p, 'sentinel_log_excerpt.txt'])}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-[var(--sentinel-elevated)] hover:text-[var(--sentinel-text)]"
                >
                  <FileText className="w-3.5 h-3.5" /> Attach File
                </button>
                <button
                  type="button"
                  onClick={() => setAttachedItems((p) => [...p, 'frame_preview.png'])}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-[var(--sentinel-elevated)] hover:text-[var(--sentinel-text)]"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Attach Image
                </button>
                <button
                  type="button"
                  onClick={() => setFloatingVoice((v) => ({ ...v, visible: true }))}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-[var(--sentinel-elevated)] hover:text-[var(--sentinel-text)]"
                >
                  <Mic className="w-3.5 h-3.5" /> Voice Input
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVoiceOutputEnabled(!voiceOutputEnabled);
                    pushToast({
                      title: 'Voice Output',
                      message: !voiceOutputEnabled ? 'TTS output preview enabled.' : 'TTS output disabled.',
                      category: 'Reminders',
                      priority: 'low',
                    });
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded ${
                    voiceOutputEnabled ? 'text-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)]' : 'hover:bg-[var(--sentinel-elevated)]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" /> Voice Out
                </button>
              </div>

              <button
                type="button"
                onClick={() => setScreenContextPermitted(!screenContextPermitted)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded border ${
                  screenContextPermitted
                    ? 'border-[var(--sentinel-accent)] text-[var(--sentinel-accent)]'
                    : 'border-[var(--sentinel-border)] text-[var(--sentinel-text-muted)]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Screen Context: {screenContextPermitted ? 'Permitted' : 'Off'}</span>
              </button>
            </div>
          </div>
        </Panel>

        {/* Optional Context Sharing Panel */}
        {showContextPanel && (
          <Panel className="lg:col-span-3 p-3.5 space-y-3 overflow-y-auto">
            <div>
              <h2 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">Shared Context</h2>
              <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                Control which local signals are attached to prompts.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              {[
                { key: 'activeApp', label: 'Active Application', value: metrics.activeApp },
                { key: 'currentActivity', label: 'Current Activity', value: 'Westfall Step 14/29' },
                {
                  key: 'systemInfo',
                  label: 'System Info',
                  value: `CPU ${metrics.cpuPercent}% · GPU ${metrics.gpuPercent}% · ${metrics.ramUsedGb} GB`,
                },
                { key: 'currentGame', label: 'Current Game', value: metrics.activeGame ?? 'None' },
                {
                  key: 'memories',
                  label: 'Relevant Memories',
                  value: `${memories.filter((m) => m.enabled).length} active items`,
                },
                { key: 'tools', label: 'Available Tools', value: 'Polestar Route · Windows Diag' },
              ].map((ctx) => (
                <label
                  key={ctx.key}
                  className="flex items-start justify-between gap-2 p-2 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--sentinel-text)]">{ctx.label}</p>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)] truncate">{ctx.value}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(sharedContext[ctx.key])}
                    onChange={(e) =>
                      setSharedContext((prev) => ({ ...prev, [ctx.key]: e.target.checked }))
                    }
                    className="mt-0.5 accent-[var(--sentinel-accent)]"
                  />
                </label>
              ))}
            </div>

            <div className="pt-2 border-t border-[var(--sentinel-border)] space-y-1 text-[11px] text-[var(--sentinel-text-muted)]">
              <p className="font-medium text-[var(--sentinel-text)]">Evidence & Confidence</p>
              <p>Last reply confidence: 93% (Simulated)</p>
              <p>Sources: Local Polestar Engine, System Telemetry</p>
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
};
