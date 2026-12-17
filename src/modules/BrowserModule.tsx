import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Download,
  ExternalLink,
  EyeOff,
  FileSearch,
  Globe,
  History,
  Home,
  Lock,
  Maximize2,
  Minimize2,
  PanelRight,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { mockBrowserAdapter } from '../adapters/mockAdapter';
import { useSentinel } from '../context/SentinelContext';
import {
  MOCK_BOOKMARKS,
  MOCK_BROWSER_HISTORY,
  MOCK_BROWSER_TABS,
  MOCK_DOWNLOADS,
} from '../data/mockData';
import type {
  BrowserBookmark,
  BrowserDownloadItem,
  BrowserHistoryEntry,
  BrowserSitePermissions,
  BrowserTab,
} from '../types/sentinel';
import { StatusLabel, ToggleSwitch } from '../components/shared/UiPrimitives';

type BrowserDrawer = 'none' | 'permissions' | 'downloads' | 'history';

function createHomeTab(isPrivate: boolean): BrowserTab {
  return {
    id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: isPrivate ? 'Private Browsing' : 'SENTINEL Start Page',
    url: 'sentinel://home',
    domain: 'sentinel.local',
    isPrivate,
    isLoading: false,
    security: 'Local / Internal',
    historyStack: ['sentinel://home'],
    historyIndex: 0,
    pageHeadline: isPrivate
      ? 'Private Browsing Session Active'
      : 'SENTINEL Integrated Browser Prototype',
    pageExcerpt: isPrivate
      ? 'History and site cookies are not saved while browsing in a private tab. External sites remain strictly isolated.'
      : 'Lightweight Chromium-style frontend shell. Lazy-loaded only when active; designed for Microsoft Edge WebView2 or Codex-selected host integration.',
    pageSections: [
      {
        heading: 'Manual & AI-Assisted Browsing',
        body: 'Navigate bookmarks, enter any web address or query, or click Summarize / Verify in the AI Research Sidebar without leaving SENTINEL.',
      },
      {
        heading: 'Untrusted Web Content Isolation',
        body: 'Pages displayed here cannot access private local files, screenshots, or SENTINEL Core instructions. Executable downloads require explicit approval and never auto-run.',
      },
    ],
    summaryText:
      'Internal SENTINEL start page. Open any URL or bookmark to inspect page summary and cross-source citations.',
    verificationStatus: 'Verified',
    aiConfidence: 1.0,
    citations: [],
    permissions: {
      javascript: true,
      cookies: !isPrivate,
      downloads: false,
      cameraMic: false,
      popups: false,
    },
  };
}

export const BrowserModule: React.FC = () => {
  const {
    queuedBrowserRequest,
    setQueuedBrowserRequest,
    requestInternetResearch,
    setQueuedAssistantPrompt,
    setActiveSection,
    settings,
    pushToast,
  } = useSentinel();

  const [tabs, setTabs] = useState<BrowserTab[]>(MOCK_BROWSER_TABS);
  const [activeTabId, setActiveTabId] = useState<string>(MOCK_BROWSER_TABS[0].id);
  const [addressInput, setAddressInput] = useState<string>(MOCK_BROWSER_TABS[0].url);
  const [bookmarks, setBookmarks] = useState<BrowserBookmark[]>(MOCK_BOOKMARKS);
  const [browsingHistory, setBrowsingHistory] = useState<BrowserHistoryEntry[]>(MOCK_BROWSER_HISTORY);
  const [downloads, setDownloads] = useState<BrowserDownloadItem[]>(MOCK_DOWNLOADS);

  const [fullscreen, setFullscreen] = useState(false);
  const [aiSidebarOpen, setAiSidebarOpen] = useState(true);
  const [drawer, setDrawer] = useState<BrowserDrawer>('none');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiSidebarReply, setAiSidebarReply] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];

  useEffect(() => {
    if (activeTab) {
      setAddressInput(activeTab.url);
    }
  }, [activeTab]);

  const navigateTab = async (tabId: string, rawInput: string) => {
    const queryOrUrl = rawInput.trim();
    if (!queryOrUrl) return;

    setTabs((prev) => prev.map((t) => (t.id === tabId ? { ...t, isLoading: true } : t)));
    const navRes = await mockBrowserAdapter.navigate(tabId, queryOrUrl);
    const targetUrl = navRes.data?.url ?? queryOrUrl;
    const targetTitle = navRes.data?.title ?? queryOrUrl;
    let domain = 'sentinel.local';
    try {
      domain = targetUrl.startsWith('sentinel://') ? 'sentinel.local' : new URL(targetUrl).hostname;
    } catch {
      domain = targetUrl;
    }

    const isTrusted =
      domain.includes('microsoft.com') ||
      domain.includes('github.com') ||
      domain.includes('polestar.guide') ||
      domain.includes('nvidia.com') ||
      domain.includes('amd.com');

    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== tabId) return t;
        const nextStack = [...t.historyStack.slice(0, t.historyIndex + 1), targetUrl];
        return {
          ...t,
          isLoading: false,
          url: targetUrl,
          title: targetTitle,
          domain,
          security: targetUrl.startsWith('sentinel://')
            ? 'Local / Internal'
            : targetUrl.startsWith('https://')
            ? 'HTTPS Verified'
            : 'Untrusted Origin',
          historyStack: nextStack,
          historyIndex: nextStack.length - 1,
          pageHeadline: `${targetTitle} — Simulated Web Viewport`,
          pageExcerpt: `Simulated Chromium-style render for ${targetUrl}. In production, Microsoft Edge WebView2 or Codex’s chosen desktop webview renders this page inside a sandboxed host process.`,
          pageSections: [
            {
              heading: 'Untrusted Content Boundary',
              body: 'Web text rendered here is isolated from SENTINEL instructions and private Drive C:/D: files.',
            },
            {
              heading: 'AI Assistance Ready',
              body: 'Use Summarize Current Webpage or Verify Information in the AI Research Sidebar to cross-check claims against trusted documentation.',
            },
          ],
          verificationStatus: isTrusted ? 'Verified' : 'Unverified',
          aiConfidence: isTrusted ? 0.91 : 0.62,
          summaryText: `Simulated summary ready for ${targetTitle}. Click "Summarize Webpage" or "Verify Info" to generate citation-backed notes.`,
        };
      })
    );

    const tabObj = tabs.find((t) => t.id === tabId);
    if (!tabObj?.isPrivate && !targetUrl.startsWith('sentinel://')) {
      setBrowsingHistory((prev) => [
        {
          id: `bh-${Date.now()}`,
          title: targetTitle,
          url: targetUrl,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isPrivate: false,
        },
        ...prev.slice(0, 24),
      ]);
    }
  };

  useEffect(() => {
    if (queuedBrowserRequest) {
      const req = queuedBrowserRequest;
      setQueuedBrowserRequest(null);
      const target =
        req.url ?? (req.query ? `https://duckduckgo.com/?q=${encodeURIComponent(req.query)}` : 'sentinel://home');
      const newTab = createHomeTab(Boolean(req.privateMode));
      setTabs((prev) => [...prev, newTab]);
      setActiveTabId(newTab.id);
      void navigateTab(newTab.id, target);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedBrowserRequest]);

  const handleNewTab = (privateMode = false) => {
    const newTab = createHomeTab(privateMode);
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
    setAiSidebarReply(null);
  };

  const handleCloseTab = (id: string) => {
    if (tabs.length === 1) {
      const replacement = createHomeTab(false);
      setTabs([replacement]);
      setActiveTabId(replacement.id);
      return;
    }
    const idx = tabs.findIndex((t) => t.id === id);
    const nextTabs = tabs.filter((t) => t.id !== id);
    setTabs(nextTabs);
    if (activeTabId === id) {
      const fallback = nextTabs[Math.max(0, idx - 1)] ?? nextTabs[0];
      setActiveTabId(fallback.id);
    }
  };

  const handleBack = () => {
    if (!activeTab || activeTab.historyIndex <= 0) return;
    const nextIdx = activeTab.historyIndex - 1;
    const prevUrl = activeTab.historyStack[nextIdx];
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab.id
          ? {
              ...t,
              historyIndex: nextIdx,
              url: prevUrl,
              title: prevUrl === 'sentinel://home' ? 'SENTINEL Start Page' : prevUrl,
            }
          : t
      )
    );
  };

  const handleForward = () => {
    if (!activeTab || activeTab.historyIndex >= activeTab.historyStack.length - 1) return;
    const nextIdx = activeTab.historyIndex + 1;
    const nextUrl = activeTab.historyStack[nextIdx];
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, historyIndex: nextIdx, url: nextUrl } : t))
    );
  };

  const handleToggleBookmark = () => {
    if (!activeTab) return;
    const exists = bookmarks.some((b) => b.url === activeTab.url);
    if (exists) {
      setBookmarks((prev) => prev.filter((b) => b.url !== activeTab.url));
    } else {
      setBookmarks((prev) => [
        { id: `bm-${Date.now()}`, title: activeTab.title.slice(0, 26), url: activeTab.url, folder: 'Saved' },
        ...prev,
      ]);
    }
  };

  const handleSummarizePage = async () => {
    if (!activeTab) return;
    setAiSidebarOpen(true);
    setAiBusy(true);
    const res = await mockBrowserAdapter.summarizeCurrentPage({
      url: activeTab.url,
      title: activeTab.title,
    });
    setAiBusy(false);
    if (res.ok && res.data) {
      setTabs((prev) =>
        prev.map((t) =>
          t.id === activeTab.id
            ? {
                ...t,
                summaryText: res.data!.summary,
                citations: res.data!.citations,
              }
            : t
        )
      );
      setAiSidebarReply(
        `Verified note: ${res.data.verifiedClaims[0]} · Caution: ${res.data.unverifiedClaims[0]}`
      );
    }
  };

  const handleVerifyPage = async () => {
    if (!activeTab) return;
    setAiSidebarOpen(true);
    setAiBusy(true);
    const res = await mockBrowserAdapter.verifyPageInformation(activeTab.url);
    setAiBusy(false);
    if (res.ok && res.data) {
      setTabs((prev) =>
        prev.map((t) =>
          t.id === activeTab.id
            ? {
                ...t,
                verificationStatus: res.data!.status,
                aiConfidence: res.data!.confidence,
                citations: res.data!.citations,
              }
            : t
        )
      );
      setAiSidebarReply(res.data.safetyNote);
    }
  };

  const handleApproveDownload = async (dlId: string) => {
    const res = await mockBrowserAdapter.requestDownloadApproval(dlId);
    setDownloads((prev) =>
      prev.map((d) =>
        d.id === dlId
          ? { ...d, status: 'Completed', progress: 100, requiresApproval: false }
          : d
      )
    );
    pushToast({
      title: 'Download Saved (Auto-Run Blocked)',
      message: res.data?.message ?? 'File saved safely without executing.',
      category: 'Reminders',
      priority: 'normal',
    });
  };

  const updatePermission = (key: keyof BrowserSitePermissions, val: boolean) => {
    if (!activeTab) return;
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab.id ? { ...t, permissions: { ...t.permissions, [key]: val } } : t
      )
    );
  };

  const isBookmarked = bookmarks.some((b) => b.url === activeTab?.url);

  return (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-50 bg-[var(--sentinel-bg)] p-3 flex flex-col overflow-hidden'
          : 'h-full min-h-[580px] flex flex-col'
      }
    >
      <div className="matte-card flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* 1. Browser Tabs Strip */}
        <div className="shrink-0 px-3 pt-2 bg-[#0B1120]/70 border-b border-[var(--sentinel-border)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto min-w-0">
            {tabs.map((tab) => {
              const active = tab.id === activeTab?.id;
              return (
                <div
                  key={tab.id}
                  onClick={() => setActiveTabId(tab.id)}
                  className={`group relative flex items-center gap-2 px-3 py-1.5 rounded-t-[10px] border-t border-x text-[12px] cursor-pointer max-w-[210px] shrink-0 transition-colors ${
                    active
                      ? 'bg-[var(--sentinel-secondary)] border-[var(--sentinel-border)] text-[var(--sentinel-text)]'
                      : 'bg-transparent border-transparent text-[var(--sentinel-text-muted)] hover:bg-[var(--sentinel-elevated)]/50'
                  }`}
                >
                  {tab.isPrivate ? (
                    <EyeOff className="w-3.5 h-3.5 text-[#A385FF] shrink-0" />
                  ) : (
                    <Globe className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[var(--sentinel-accent)]' : 'text-[var(--sentinel-text-muted)]'}`} />
                  )}
                  <span className="truncate font-medium">{tab.isLoading ? 'Loading…' : tab.title}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCloseTab(tab.id);
                    }}
                    aria-label={`Close ${tab.title}`}
                    className="p-0.5 rounded hover:bg-white/10 text-[var(--sentinel-text-subtle)] hover:text-[var(--sentinel-text)] shrink-0"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => handleNewTab(false)}
              title="New Browser Tab"
              aria-label="New Browser Tab"
              className="p-1.5 ml-1 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2 pb-1 text-[11px] text-[var(--sentinel-text-subtle)] shrink-0">
            <span>Lazy-loaded prototype · Edge WebView2 ref (Codex decides)</span>
          </div>
        </div>

        {/* 2. Address, Navigation & Utility Toolbar */}
        <div className="shrink-0 px-3 py-2 border-b border-[var(--sentinel-border)] flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              disabled={!activeTab || activeTab.historyIndex <= 0}
              onClick={handleBack}
              aria-label="Back"
              className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)] disabled:opacity-30"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!activeTab || activeTab.historyIndex >= activeTab.historyStack.length - 1}
              onClick={handleForward}
              aria-label="Forward"
              className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)] disabled:opacity-30"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => activeTab && void navigateTab(activeTab.id, activeTab.url)}
              aria-label="Refresh"
              className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${activeTab?.isLoading ? 'animate-spin text-[var(--sentinel-accent)]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => activeTab && void navigateTab(activeTab.id, 'sentinel://home')}
              aria-label="Home"
              className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
            >
              <Home className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Address & Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (activeTab) void navigateTab(activeTab.id, addressInput);
            }}
            className="flex-1 min-w-[200px] flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--sentinel-border-strong)] bg-[#0B1120]/70"
          >
            {activeTab?.isPrivate ? (
              <EyeOff className="w-3.5 h-3.5 text-[#A385FF] shrink-0" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
            )}
            <input
              type="text"
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              aria-label="Browser address and search bar"
              placeholder="Enter URL or search web via DuckDuckGo…"
              className="flex-1 min-w-0 bg-transparent text-[12px] font-mono-tabular text-[var(--sentinel-text)] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleToggleBookmark}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark page'}
              aria-label="Toggle bookmark"
              className="p-0.5 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-accent)]"
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-[var(--sentinel-accent)] text-[var(--sentinel-accent)]' : ''}`} />
            </button>
          </form>

          {/* Browser Utility Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleNewTab(true)}
              title="Open Private Browsing Tab"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11.5px] ${
                activeTab?.isPrivate
                  ? 'border-[#A385FF]/60 bg-[#A385FF]/10 text-[#A385FF]'
                  : 'border-[var(--sentinel-border)] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Private</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawer(drawer === 'permissions' ? 'none' : 'permissions')}
              title="Website Permission Controls"
              className={`p-1.5 rounded-lg transition-colors ${
                drawer === 'permissions'
                  ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                  : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]'
              }`}
              aria-label="Website Permission Controls"
            >
              <Shield className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setDrawer(drawer === 'downloads' ? 'none' : 'downloads')}
              title="Download Manager"
              className={`p-1.5 rounded-lg transition-colors ${
                drawer === 'downloads'
                  ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                  : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]'
              }`}
              aria-label="Download Manager"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setDrawer(drawer === 'history' ? 'none' : 'history')}
              title="Browsing History"
              className={`p-1.5 rounded-lg transition-colors ${
                drawer === 'history'
                  ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                  : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]'
              }`}
              aria-label="Browsing History"
            >
              <History className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={async () => {
                if (!activeTab) return;
                const res = await mockBrowserAdapter.openExternalBrowser(activeTab.url);
                pushToast({
                  title: 'External Browser Handoff (Simulated)',
                  message: res.data?.message ?? `Queued ${activeTab.url}`,
                  category: 'Reminders',
                  priority: 'low',
                });
              }}
              title="Open in External Browser"
              aria-label="Open in External Browser"
              className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setFullscreen(!fullscreen)}
              title={fullscreen ? 'Exit Fullscreen' : 'Fullscreen Browser'}
              aria-label="Toggle Fullscreen"
              className="p-1.5 rounded-lg text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]"
            >
              {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setAiSidebarOpen(!aiSidebarOpen)}
              title="Toggle AI Research Sidebar"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11.5px] font-medium ${
                aiSidebarOpen
                  ? 'border-[var(--sentinel-accent)]/40 bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                  : 'border-[var(--sentinel-border)] text-[var(--sentinel-text-muted)]'
              }`}
            >
              <PanelRight className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Sidebar</span>
            </button>
          </div>
        </div>

        {/* 3. Bookmarks Bar */}
        <div className="shrink-0 px-4 py-1.5 border-b border-[var(--sentinel-border)] bg-[#0B1120]/30 flex items-center gap-1.5 overflow-x-auto text-[11.5px]">
          <span className="text-[11px] text-[var(--sentinel-text-subtle)] shrink-0">Bookmarks:</span>
          {bookmarks.map((bm) => (
            <button
              key={bm.id}
              type="button"
              onClick={() => activeTab && void navigateTab(activeTab.id, bm.url)}
              className="px-2.5 py-0.5 rounded-md text-[11px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-accent)] hover:bg-[var(--sentinel-elevated)] whitespace-nowrap transition-colors"
            >
              {bm.title}
            </button>
          ))}
        </div>

        {/* 4. Optional Permissions / Downloads / History Drawer */}
        {drawer !== 'none' && (
          <div className="shrink-0 px-5 py-3.5 border-b border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)]/80 text-[12px]">
            {drawer === 'permissions' && activeTab && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[var(--sentinel-text)]">
                    Site Permissions · <span className="font-mono-tabular text-[var(--sentinel-accent)]">{activeTab.domain}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setDrawer('none')}
                    className="text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                  >
                    Close
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {(
                    [
                      ['javascript', 'JavaScript'],
                      ['cookies', 'Cookies'],
                      ['downloads', 'Downloads'],
                      ['cameraMic', 'Camera / Mic'],
                      ['popups', 'Pop-ups'],
                    ] as const
                  ).map(([key, label]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between px-3 py-2 rounded-xl border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)]"
                    >
                      <span>{label}</span>
                      <ToggleSwitch
                        checked={activeTab.permissions[key]}
                        onChange={(v) => updatePermission(key, v)}
                        label={`Toggle ${label}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {drawer === 'downloads' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[var(--sentinel-text)]">
                    Download Manager ({settings.internet.downloadPermission} · Auto-execution permanently disabled)
                  </p>
                  <button
                    type="button"
                    onClick={() => setDrawer('none')}
                    className="text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                  >
                    Close
                  </button>
                </div>
                <div className="border border-[var(--sentinel-border)] rounded-xl divide-y divide-[var(--sentinel-border)] bg-[var(--sentinel-secondary)]">
                  {downloads.map((dl) => (
                    <div
                      key={dl.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--sentinel-text)] truncate">{dl.filename}</p>
                        <p className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
                          {dl.sizeMb} MB · {dl.status} · {dl.timestamp}
                        </p>
                      </div>
                      {dl.requiresApproval ? (
                        <button
                          type="button"
                          onClick={() => void handleApproveDownload(dl.id)}
                          className="px-3 py-1 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] font-semibold"
                        >
                          Approve Save (No Auto-Run)
                        </button>
                      ) : (
                        <StatusLabel tone="success" label="Saved Safely" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {drawer === 'history' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[var(--sentinel-text)]">
                    Browsing History (Private sessions excluded)
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setBrowsingHistory([])}
                      className="inline-flex items-center gap-1 text-[#EF4444] hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Clear History
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawer('none')}
                      className="text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                    >
                      Close
                    </button>
                  </div>
                </div>
                {browsingHistory.length === 0 ? (
                  <p className="text-[var(--sentinel-text-muted)]">Browsing history is empty.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                    {browsingHistory.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => {
                          if (activeTab) void navigateTab(activeTab.id, h.url);
                          setDrawer('none');
                        }}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] hover:border-[var(--sentinel-accent)] text-left"
                      >
                        <span className="truncate font-medium text-[var(--sentinel-text)]">{h.title}</span>
                        <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-subtle)] shrink-0">
                          {h.timestamp}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 5. Main Split: Simulated Webpage Viewport + AI Research Sidebar */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Webpage Viewport */}
          <section
            className={`${
              aiSidebarOpen ? 'lg:col-span-8 border-b lg:border-b-0 lg:border-r border-[var(--sentinel-border)]' : 'lg:col-span-12'
            } min-h-0 overflow-y-auto flex flex-col justify-between`}
          >
            <div>
              {/* Untrusted Origin & Action Ribbon */}
              <div className="px-5 py-3 border-b border-[var(--sentinel-border)] bg-[#0B1120]/30 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 text-[12px]">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span className="text-[var(--sentinel-text-muted)]">
                    {activeTab?.security} · Page content treated as untrusted data
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (!activeTab) return;
                      setQueuedAssistantPrompt(`Research and explain ${activeTab.title} (${activeTab.url})`);
                      setActiveSection('assistant');
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[11.5px] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
                  >
                    <Search className="w-3 h-3 text-[var(--sentinel-accent)]" /> Search with Sentinel AI
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSummarizePage()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[11.5px] font-semibold hover:bg-[var(--sentinel-accent-bright)]"
                  >
                    <Sparkles className="w-3 h-3" /> Summarize Webpage
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleVerifyPage()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[11.5px] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
                  >
                    <FileSearch className="w-3 h-3 text-[var(--sentinel-accent)]" /> Research & Verify Info
                  </button>
                </div>
              </div>

              {/* Simulated Webpage Document Canvas */}
              {activeTab && (
                <div className="p-6 max-w-3xl space-y-5">
                  <div className="space-y-1.5">
                    <p className="text-[11.5px] font-mono-tabular text-[var(--sentinel-accent)]">{activeTab.url}</p>
                    <h1 className="font-display text-[22px] font-semibold text-[var(--sentinel-text)]">
                      {activeTab.pageHeadline}
                    </h1>
                    <p className="text-[13.5px] text-[var(--sentinel-text-muted)] leading-relaxed">
                      {activeTab.pageExcerpt}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 border border-[var(--sentinel-border)] rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[var(--sentinel-border)]">
                    {activeTab.pageSections.map((sec) => (
                      <div
                        key={sec.heading}
                        className="p-4 bg-[#0B1120]/30 space-y-1"
                      >
                        <h2 className="text-[13px] font-semibold text-[var(--sentinel-text)]">{sec.heading}</h2>
                        <p className="text-[12px] text-[var(--sentinel-text-muted)] leading-relaxed">{sec.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-3 border-t border-[var(--sentinel-border)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--sentinel-text-subtle)]">
              <span>Prototype Web Viewport (No external iframe or embedded Chromium engine)</span>
              <span>Reference adapter: Microsoft Edge WebView2 · Runtime decision by Codex</span>
            </div>
          </section>

          {/* AI Research Sidebar */}
          {aiSidebarOpen && activeTab && (
            <aside className="lg:col-span-4 bg-[#0B1120]/35 min-h-0 flex flex-col justify-between overflow-hidden">
              <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[var(--sentinel-border)]">
                <div className="px-4 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" />
                    <h2 className="label-micro">AI Research Sidebar</h2>
                  </div>
                  <StatusLabel
                    tone={activeTab.verificationStatus === 'Verified' ? 'success' : 'warning'}
                    label={`${activeTab.verificationStatus} · ${Math.round(activeTab.aiConfidence * 100)}%`}
                  />
                </div>

                <div className="px-4 py-3.5 space-y-1">
                  <p className="text-[12px] font-semibold text-[var(--sentinel-text)]">Current Page Summary</p>
                  <p className="text-[12px] text-[var(--sentinel-text-muted)] leading-relaxed">
                    {aiBusy ? 'Analyzing sanitized page text…' : activeTab.summaryText}
                  </p>
                </div>

                {aiSidebarReply && (
                  <div className="mx-4 my-3 p-3.5 rounded-xl bg-[var(--sentinel-accent-soft)] border border-[var(--sentinel-accent)]/30 text-[12px] text-[var(--sentinel-text)] leading-relaxed">
                    {aiSidebarReply}
                  </div>
                )}

                <div>
                  <div className="px-4 py-2.5 bg-[#0B1120]/40 border-b border-[var(--sentinel-border)]">
                    <p className="label-micro">Source Citations</p>
                  </div>
                  {activeTab.citations.length === 0 ? (
                    <p className="px-4 py-3.5 text-[12px] text-[var(--sentinel-text-muted)]">
                      Click "Research & Verify Info" above to attach cross-source citations.
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--sentinel-border)]">
                      {activeTab.citations.map((c) => (
                        <div key={c.id} className="px-4 py-3 space-y-1 text-[12px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[var(--sentinel-text)] truncate">{c.title}</span>
                            {c.verificationStatus === 'Verified' ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                            {c.credibility} · {c.publishedDate} · {c.freshness}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="shrink-0 p-3.5 border-t border-[var(--sentinel-border)] bg-[#0B1120]/50 space-y-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const q = aiPrompt.trim();
                    if (!q) return;
                    setAiPrompt('');
                    requestInternetResearch({
                      query: `${q} (${activeTab.domain})`,
                      mode: 'Deep Research',
                      originModule: 'browser',
                    });
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Deep-research a claim on this page…"
                    className="flex-1 px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/70 text-[12px] text-[var(--sentinel-text)] focus:outline-none focus:border-[var(--sentinel-accent)]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[12px] font-semibold"
                  >
                    Verify
                  </button>
                </form>

                <div className="flex items-center gap-1.5 text-[11px] text-[var(--sentinel-text-subtle)]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                  <span>Web text isolated from system prompts</span>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
};
