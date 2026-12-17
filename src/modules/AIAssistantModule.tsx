import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  Mic,
  PanelRight,
  Plus,
  RefreshCw,
  Search,
  Square,
  Volume2,
} from 'lucide-react';
import { mockAIAdapter } from '../adapters/mockAdapter';
import { useSentinel } from '../context/SentinelContext';
import type { AssistantMode, ChatMessage, ConversationThread } from '../types/sentinel';
import { SectionHeader, StatusLabel } from '../components/shared/UiPrimitives';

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
    queuedAssistantPrompt,
    setQueuedAssistantPrompt,
    requestInternetResearch,
    liveIntelligenceState,
    aiAdvisorState,
    processingState,
    aiRequestCount,
    incrementAiRequestCount,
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
    incrementAiRequestCount();
    const sharedKeys = Object.entries(sharedContext)
      .filter(([, enabled]) => enabled)
      .map(([k]) => k);
    if (screenContextPermitted) sharedKeys.push('screenContext(Live Observation / RapidOCR)');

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

  useEffect(() => {
    if (queuedAssistantPrompt) {
      const prompt = queuedAssistantPrompt;
      setQueuedAssistantPrompt(null);
      void handleSend(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedAssistantPrompt]);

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
    <div className="h-full min-h-[560px] flex flex-col gap-4">
      <SectionHeader
        title="AI Assistant"
        subtitle="Connected conversational companion powered by Qwen via SENTINEL Core."
        simulated
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusLabel
              tone={aiAdvisorState === 'Standby' ? 'info' : 'warning'}
              label={`AI Advisor: ${aiAdvisorState} · ${settings.aiProviders.qwenModel} (${aiRequestCount} req · Sim)`}
            />
            <button
              type="button"
              onClick={() => setShowContextPanel(!showContextPanel)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[12px] font-medium transition-colors ${
                showContextPanel
                  ? 'border-[var(--sentinel-accent)]/40 text-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)]'
                  : 'border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
              }`}
            >
              <PanelRight className="w-3.5 h-3.5" />
              <span>Context Inspector</span>
            </button>
          </div>
        }
      />

      {/* 3-Pane Matte Bento Split */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Conversation History Rail */}
        <aside className="lg:col-span-3 matte-card flex flex-col min-h-0 max-h-60 lg:max-h-none overflow-hidden">
          <div className="p-3.5 border-b border-[var(--sentinel-border)] space-y-2.5 shrink-0">
            <button
              type="button"
              onClick={handleNewConversation}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[12px] font-semibold hover:bg-[var(--sentinel-accent-bright)] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> New Conversation
            </button>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--sentinel-text-muted)]" />
              <input
                type="text"
                value={threadSearch}
                onChange={(e) => setThreadSearch(e.target.value)}
                placeholder="Search threads…"
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/60 text-[12px] text-[var(--sentinel-text)] focus:outline-none focus:border-[var(--sentinel-accent)]"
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
                  className={`w-full text-left px-3 py-2.5 rounded-[10px] transition-colors ${
                    selected
                      ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-text)] border border-[var(--sentinel-accent)]/30'
                      : 'text-[var(--sentinel-text-muted)] border border-transparent hover:bg-[var(--sentinel-elevated)]/60 hover:text-[var(--sentinel-text)]'
                  }`}
                >
                  <p className="text-[12.5px] font-medium truncate">{t.title}</p>
                  <p className="mt-0.5 text-[10.5px] font-mono-tabular text-[var(--sentinel-text-subtle)] truncate">
                    {t.mode} · {t.updatedAt}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Conversation Canvas */}
        <section
          className={`${
            showContextPanel ? 'lg:col-span-6' : 'lg:col-span-9'
          } matte-card flex flex-col min-h-[420px] lg:min-h-0 overflow-hidden`}
        >
          {/* Mode Selector Strip */}
          <div className="shrink-0 px-4 py-2.5 border-b border-[var(--sentinel-border)] flex items-center gap-1 overflow-x-auto">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] whitespace-nowrap transition-colors ${
                  mode === m
                    ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)] font-medium'
                    : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Messages Stream */}
          <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">
            {activeThread && activeThread.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-2.5">
                <div className="w-12 h-12 rounded-full border border-[var(--sentinel-accent)]/35 bg-[#0B1120] flex items-center justify-center">
                  <div className="w-5 h-5 rounded-full bg-[var(--sentinel-accent)]/85" />
                </div>
                <p className="font-display text-[15px] font-semibold text-[var(--sentinel-text)]">
                  {mode} Ready
                </p>
                <p className="text-[12px] text-[var(--sentinel-text-muted)] max-w-md leading-relaxed">
                  Responses in this frontend prototype are simulated to demonstrate context attachments, evidence provenance, and mode switching.
                </p>
              </div>
            ) : (
              activeThread?.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] px-4 py-3 rounded-xl text-[13px] leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[var(--sentinel-accent-soft)] border border-[var(--sentinel-accent)]/30 text-[var(--sentinel-text)]'
                        : 'bg-[var(--sentinel-elevated)] border border-[var(--sentinel-border)] text-[var(--sentinel-text)]'
                    }`}
                  >
                    <p>{msg.content}</p>
                    {msg.role === 'assistant' && (
                      <div className="mt-2.5 pt-2 border-t border-[var(--sentinel-border)] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
                        <span>
                          {msg.model}
                          {msg.confidence ? ` · ${Math.round(msg.confidence * 100)}% conf` : ''}
                        </span>
                        <div className="flex items-center gap-3">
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
                  <span className="mt-1 px-1 text-[10px] font-mono-tabular text-[var(--sentinel-text-subtle)]">
                    {msg.timestamp}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Docked Bottom Composer */}
          <div className="shrink-0 p-4 border-t border-[var(--sentinel-border)] space-y-2.5 bg-[#0B1120]/35">
            {attachedItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--sentinel-text-muted)]">
                <span>Attached:</span>
                {attachedItems.map((item, i) => (
                  <button
                    key={`${item}-${i}`}
                    type="button"
                    onClick={() => setAttachedItems((prev) => prev.filter((_, idx) => idx !== i))}
                    className="px-2.5 py-0.5 rounded-lg bg-[var(--sentinel-elevated)] border border-[var(--sentinel-border)] hover:text-[var(--sentinel-text)]"
                  >
                    {item} ×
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
                placeholder={`Ask ${mode}…`}
                className="flex-1 resize-none rounded-xl border border-[var(--sentinel-border-strong)] bg-[#0B1120]/70 px-3.5 py-2 text-[13px] text-[var(--sentinel-text)] focus:outline-none focus:border-[var(--sentinel-accent)]"
              />
              {isGenerating ? (
                <button
                  type="button"
                  onClick={handleStop}
                  className="px-3.5 py-2 rounded-xl border border-[#EF4444] text-[#EF4444] text-[12px] font-semibold inline-flex items-center gap-1.5"
                >
                  <Square className="w-3.5 h-3.5" /> Stop
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSend()}
                  disabled={!composer.trim()}
                  className="w-9 h-9 rounded-xl bg-[var(--sentinel-accent)] text-[#0B1120] flex items-center justify-center disabled:opacity-35 hover:bg-[var(--sentinel-accent-bright)] transition-colors shrink-0"
                  aria-label="Send message"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[var(--sentinel-text-muted)]">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setAttachedItems((p) => [...p, 'sentinel_log_excerpt.txt'])}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[var(--sentinel-elevated)] hover:text-[var(--sentinel-text)]"
                >
                  <FileText className="w-3.5 h-3.5" /> File
                </button>
                <button
                  type="button"
                  onClick={() => setAttachedItems((p) => [...p, 'frame_preview.png'])}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[var(--sentinel-elevated)] hover:text-[var(--sentinel-text)]"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Image
                </button>
                <button
                  type="button"
                  onClick={() => setFloatingVoice((v) => ({ ...v, visible: true }))}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[var(--sentinel-elevated)] hover:text-[var(--sentinel-text)]"
                >
                  <Mic className="w-3.5 h-3.5" /> Voice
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
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg ${
                    voiceOutputEnabled ? 'text-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)]' : 'hover:bg-[var(--sentinel-elevated)]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" /> TTS
                </button>
                <button
                  type="button"
                  onClick={() =>
                    requestInternetResearch({
                      query:
                        composer.trim() ||
                        activeThread?.messages.at(-1)?.content.slice(0, 72) ||
                        `${mode} documentation and latest version check`,
                      mode: 'Deep Research',
                      originModule: 'assistant',
                    })
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[var(--sentinel-elevated)] hover:text-[var(--sentinel-accent)]"
                >
                  <Globe className="w-3.5 h-3.5" /> Web Research
                </button>
              </div>

              <button
                type="button"
                onClick={() => setScreenContextPermitted(!screenContextPermitted)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] ${
                  screenContextPermitted
                    ? 'border-[var(--sentinel-accent)]/45 text-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)]'
                    : 'border-[var(--sentinel-border)] text-[var(--sentinel-text-muted)]'
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>Screen Context: {screenContextPermitted ? 'Permitted' : 'Off'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right Pane: Connected Context Inspector */}
        {showContextPanel && (
          <aside className="lg:col-span-3 matte-card flex flex-col min-h-0 overflow-y-auto">
            <div className="px-4 py-3.5 border-b border-[var(--sentinel-border)]">
              <h2 className="label-micro">Connected Context</h2>
              <p className="mt-0.5 text-[11px] text-[var(--sentinel-text-subtle)]">
                Local signals informing Qwen responses
              </p>
            </div>

            <div className="divide-y divide-[var(--sentinel-border)] text-[12px]">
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
                  className="flex items-start justify-between gap-2.5 px-4 py-2.5 cursor-pointer hover:bg-[var(--sentinel-elevated)]/45 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--sentinel-text)]">{ctx.label}</p>
                    <p className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)] truncate mt-0.5">
                      {ctx.value}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(sharedContext[ctx.key])}
                    onChange={(e) =>
                      setSharedContext((prev) => ({ ...prev, [ctx.key]: e.target.checked }))
                    }
                    className="mt-1 accent-[var(--sentinel-accent)]"
                  />
                </label>
              ))}
            </div>

            <div className="p-4 border-t border-[var(--sentinel-border)] space-y-2 text-[11.5px] text-[var(--sentinel-text-muted)]">
              <p className="label-micro">Evidence & Live Observation</p>
              <p className="font-mono-tabular">Live Intel: {liveIntelligenceState} · Privacy: RAM Only</p>
              <p className="font-mono-tabular">Processing: {processingState} · AI: {aiAdvisorState}</p>
              <p>Sources: Local Quest DB, System Telemetry</p>
              <button
                type="button"
                onClick={() =>
                  requestInternetResearch({
                    query: activeThread?.title || 'Verify latest assistant response sources',
                    mode: 'Web Search',
                    originModule: 'assistant',
                  })
                }
                className="w-full mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[12px] font-medium text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)] transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Verify Online
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
