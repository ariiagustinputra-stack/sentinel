import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  Globe,
  History,
  Lock,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { mockBrowserAdapter, mockInternetResearch } from '../adapters/mockAdapter';
import { useSentinel } from '../context/SentinelContext';
import type {
  GitHubRepoSnapshot,
  ReaderDocument,
  ResearchMode,
  ResearchReport,
} from '../types/sentinel';
import { UsageBar } from '../components/shared/Charts';
import { SectionHeader, StateBanner, StatusLabel } from '../components/shared/UiPrimitives';

const RESEARCH_MODES: ResearchMode[] = [
  'Web Search',
  'Deep Research',
  'Website Reader',
  'GitHub Explorer',
];

const RESEARCH_STAGES = [
  { pct: 22, label: 'Checking local Smart Memory & Polestar cache first…' },
  { pct: 52, label: 'Querying configured free search provider…' },
  { pct: 78, label: 'Isolating & reading untrusted web snippets…' },
  { pct: 95, label: 'Cross-referencing dates, versions & credibility…' },
];

export const InternetIntelligenceModule: React.FC = () => {
  const {
    internetOnline,
    setInternetOnline,
    researchHistory,
    setResearchHistory,
    queuedResearchRequest,
    setQueuedResearchRequest,
    openInSentinelBrowser,
    setActiveSection,
    settings,
    pushToast,
  } = useSentinel();

  const [mode, setMode] = useState<ResearchMode>('Web Search');
  const [queryInput, setQueryInput] = useState(
    'Polestar Westfall Step 14 Deadmines prerequisite verification'
  );
  const [activeReport, setActiveReport] = useState<ResearchReport | null>(researchHistory[0] ?? null);
  const [readerDoc, setReaderDoc] = useState<ReaderDocument | null>(null);
  const [repoSnapshot, setRepoSnapshot] = useState<GitHubRepoSnapshot | null>(null);

  const [isRunning, setIsRunning] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressStep, setProgressStep] = useState('');
  const [cancelledBanner, setCancelledBanner] = useState(false);
  const cancelRef = useRef(false);

  const runSearchOrDeepResearch = async (
    q: string,
    targetMode: ResearchMode,
    originModule: ResearchReport['originModule'] = 'internet-intelligence'
  ) => {
    const trimmed = q.trim();
    if (!trimmed) return;

    if (!settings.internet.enabled || !internetOnline) {
      pushToast({
        title: !settings.internet.enabled ? 'Internet Access Disabled' : 'Offline Mode Active',
        message: 'Local Smart Memory and cached reports remain available offline.',
        category: 'Reminders',
        priority: 'normal',
      });
      return;
    }

    cancelRef.current = false;
    setCancelledBanner(false);
    setIsRunning(true);
    setProgressPct(12);
    setProgressStep(RESEARCH_STAGES[0].label);

    for (const stage of RESEARCH_STAGES) {
      if (cancelRef.current) return;
      setProgressPct(stage.pct);
      setProgressStep(stage.label);
      await new Promise((r) => setTimeout(r, 180));
    }
    if (cancelRef.current) return;

    if (targetMode === 'Website Reader') {
      const targetUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      const res = await mockInternetResearch.readWebsite(targetUrl);
      if (cancelRef.current) return;
      setIsRunning(false);
      setProgressPct(100);
      if (res.ok && res.data) {
        setReaderDoc(res.data);
      }
      return;
    }

    if (targetMode === 'GitHub Explorer') {
      const res = await mockInternetResearch.exploreGitHubRepo(trimmed);
      if (cancelRef.current) return;
      setIsRunning(false);
      setProgressPct(100);
      if (res.ok && res.data) {
        setRepoSnapshot(res.data);
      }
      return;
    }

    const res = await mockInternetResearch.runResearch({
      query: trimmed,
      mode: targetMode,
      originModule,
    });
    if (cancelRef.current) return;
    setIsRunning(false);
    setProgressPct(100);
    if (res.ok && res.data) {
      setActiveReport(res.data);
      if (settings.internet.keepResearchHistory) {
        setResearchHistory((prev) => [res.data!, ...prev].slice(0, 12));
      }
    }
  };

  useEffect(() => {
    if (queuedResearchRequest) {
      const req = queuedResearchRequest;
      setQueuedResearchRequest(null);
      setMode(req.mode);
      setQueryInput(req.query);
      void runSearchOrDeepResearch(req.query, req.mode, req.originModule);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedResearchRequest]);

  const handleCancelResearch = () => {
    cancelRef.current = true;
    void mockInternetResearch.cancelResearch(activeReport?.id ?? 'active');
    setIsRunning(false);
    setProgressPct(0);
    setProgressStep('Cancelled by user');
    setCancelledBanner(true);
  };

  const handleOpenExternal = async (url: string) => {
    const res = await mockBrowserAdapter.openExternalBrowser(url);
    pushToast({
      title: 'External Browser Handoff (Simulated)',
      message: res.data?.message ?? `Queued ${url} for external browser.`,
      category: 'Reminders',
      priority: 'low',
    });
  };

  const handleReadUrl = (url: string) => {
    setMode('Website Reader');
    setQueryInput(url);
    void runSearchOrDeepResearch(url, 'Website Reader');
  };

  const isConnected = settings.internet.enabled && internetOnline;

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Internet Intelligence & Web Research"
        subtitle="Local-first web search, deep multi-source research, untrusted website reader, and GitHub repository verification."
        simulated
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setInternetOnline(!internetOnline)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[12px] font-medium transition-colors ${
                isConnected
                  ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
                  : 'border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[var(--sentinel-text-muted)]'
              }`}
            >
              {isConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>
                {!settings.internet.enabled
                  ? 'Internet Disabled'
                  : internetOnline
                  ? 'Online · Simulated'
                  : 'Offline Mode'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('settings')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-[12px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)] transition-colors"
            >
              <Settings className="w-3.5 h-3.5" /> Internet Settings
            </button>
          </div>
        }
      />

      {/* Search & Mode Bar Matte Card */}
      <section className="matte-card p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0B1120]/60 border border-[var(--sentinel-border)]">
            {RESEARCH_MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  if (m === 'Website Reader' && !queryInput.startsWith('http')) {
                    setQueryInput('https://learn.microsoft.com/en-us/microsoft-edge/webview2/');
                  } else if (m === 'GitHub Explorer' && queryInput.includes(' ')) {
                    setQueryInput('Polestar-Guides/polestar');
                  }
                }}
                className={`px-3 py-1 rounded-lg text-[12px] font-medium whitespace-nowrap transition-colors ${
                  mode === m
                    ? 'bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                    : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-[11.5px] text-[var(--sentinel-text-muted)]">
            <span>
              Provider: <span className="text-[var(--sentinel-text)] font-medium">{settings.internet.searchProvider}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{settings.internet.freeProviderOnly ? 'Free-only budget' : 'Standard'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{settings.internet.networkUsageMbToday} MB today</span>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runSearchOrDeepResearch(queryInput, mode);
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-[var(--sentinel-accent)]" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder={
                mode === 'Website Reader'
                  ? 'Enter webpage URL (treated strictly as untrusted data)…'
                  : mode === 'GitHub Explorer'
                  ? 'Enter owner/repo or GitHub repository URL…'
                  : 'Ask a research question or verify system / game facts…'
              }
              className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-[var(--sentinel-border-strong)] bg-[#0B1120]/70 text-[13px] text-[var(--sentinel-text)] focus:outline-none focus:border-[var(--sentinel-accent)]"
            />
          </div>

          {isRunning ? (
            <button
              type="button"
              onClick={handleCancelResearch}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-[#EF4444] text-[#EF4444] text-[12px] font-semibold hover:bg-[#EF4444]/10 transition-colors whitespace-nowrap"
            >
              <XCircle className="w-3.5 h-3.5" /> Cancel Research
            </button>
          ) : (
            <button
              type="submit"
              disabled={!queryInput.trim() || !isConnected}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--sentinel-accent)] text-[#0B1120] text-[12px] font-semibold hover:bg-[var(--sentinel-accent-bright)] disabled:opacity-40 transition-colors whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>
                {mode === 'Website Reader'
                  ? 'Read Safely'
                  : mode === 'GitHub Explorer'
                  ? 'Inspect Repository'
                  : mode === 'Deep Research'
                  ? 'Start Deep Research'
                  : 'Search Web'}
              </span>
            </button>
          )}
        </form>

        {isRunning && (
          <div className="pt-1 space-y-1.5">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="text-[var(--sentinel-accent)] font-medium">{progressStep}</span>
              <span className="font-mono-tabular text-[var(--sentinel-text-muted)]">{progressPct}%</span>
            </div>
            <UsageBar value={progressPct} height={4} />
          </div>
        )}

        {cancelledBanner && (
          <div className="px-3.5 py-2.5 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[12px] text-[#F59E0B]">
            Research operation was cancelled before completion. No partial external state was saved.
          </div>
        )}
      </section>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Primary Result / Reader / GitHub Pane */}
        <section className="xl:col-span-8 matte-card overflow-hidden divide-y divide-[var(--sentinel-border)]">
          {!isConnected && (
            <div className="p-5">
              <StateBanner
                kind="offline"
                title={!settings.internet.enabled ? 'Internet Access is Disabled in Settings' : 'Workstation Offline'}
                description="SENTINEL prefers local memory and cached reports and avoids background requests while offline. Enable Internet Access or reconnect to run live searches."
                actionLabel={!settings.internet.enabled ? 'Open Settings' : 'Simulate Reconnect'}
                onAction={() => {
                  if (!settings.internet.enabled) setActiveSection('settings');
                  else setInternetOnline(true);
                }}
              />
            </div>
          )}

          {/* WEB SEARCH & DEEP RESEARCH RESULTS */}
          {(mode === 'Web Search' || mode === 'Deep Research') && activeReport && (
            <>
              <div className="p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-[var(--sentinel-text-muted)]">
                      <span>{activeReport.mode}</span>
                      <span aria-hidden="true">·</span>
                      <span>Origin: {activeReport.originModule}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{activeReport.timestamp}</span>
                    </div>
                    <h2 className="font-display text-[17.5px] font-semibold text-[var(--sentinel-text)]">
                      {activeReport.query}
                    </h2>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="label-micro">AI Confidence</p>
                    <p className="metric-display text-[22px] font-semibold text-[var(--sentinel-accent)]">
                      {Math.round(activeReport.aiConfidence * 100)}%
                    </p>
                  </div>
                </div>

                {/* Local-first transparency */}
                <div className="px-4 py-2.5 rounded-xl border border-[var(--sentinel-border)] bg-[#0B1120]/45 text-[12px] text-[var(--sentinel-text-muted)]">
                  <span className="font-medium text-[var(--sentinel-text)]">Local-First Check: </span>
                  {activeReport.localCheckNote}
                </div>

                {/* Verified vs Unverified Side-by-Side Split */}
                <div className="grid grid-cols-1 md:grid-cols-2 border border-[var(--sentinel-border)] rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[var(--sentinel-border)]">
                  <div className="p-4 bg-[#22C55E]/[0.04] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#22C55E]">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Verified Findings (Multi-Source)</span>
                    </div>
                    <p className="text-[12.5px] text-[var(--sentinel-text)] leading-relaxed">
                      {activeReport.verifiedSummary}
                    </p>
                  </div>

                  <div className="p-4 bg-[#F59E0B]/[0.04] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#F59E0B]">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Unverified / Needs Caution</span>
                    </div>
                    <ul className="space-y-1 text-[12px] text-[var(--sentinel-text-muted)] leading-relaxed">
                      {activeReport.unverifiedNotes.map((note, idx) => (
                        <li key={idx}>• {note}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Citations & Search Results */}
              <div>
                <div className="px-5 py-3 border-b border-[var(--sentinel-border)] bg-[#0B1120]/30 flex items-center justify-between">
                  <h3 className="label-micro">Search Results & Source Citations</h3>
                  <span className="text-[11.5px] font-mono-tabular text-[var(--sentinel-text-muted)]">
                    {activeReport.citations.length} sources
                  </span>
                </div>

                <div className="divide-y divide-[var(--sentinel-border)]">
                  {activeReport.citations.map((cit) => (
                    <div
                      key={cit.id}
                      className="px-5 py-4 space-y-1.5 hover:bg-[var(--sentinel-elevated)]/30 transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11.5px] text-[var(--sentinel-text-muted)]">
                          {cit.credibility} · {cit.domain} · Published{' '}
                          <span className="font-mono-tabular">{cit.publishedDate}</span> · {cit.freshness}
                          {cit.versionVerified ? ` · ${cit.versionVerified}` : ''}
                        </span>
                        <StatusLabel
                          tone={
                            cit.verificationStatus === 'Verified'
                              ? 'success'
                              : cit.verificationStatus === 'Partially Verified'
                              ? 'info'
                              : 'warning'
                          }
                          label={cit.verificationStatus}
                        />
                      </div>

                      <h4 className="text-[14px] font-semibold text-[var(--sentinel-text)]">{cit.title}</h4>
                      <p className="text-[12.5px] text-[var(--sentinel-text-muted)] leading-relaxed">{cit.snippet}</p>

                      <div className="flex flex-wrap items-center gap-4 pt-1 text-[12px]">
                        <button
                          type="button"
                          onClick={() => handleReadUrl(cit.url)}
                          className="inline-flex items-center gap-1.5 text-[var(--sentinel-accent)] hover:underline"
                        >
                          <BookOpen className="w-3.5 h-3.5" /> Safe Reader
                        </button>
                        <button
                          type="button"
                          onClick={() => openInSentinelBrowser({ url: cit.url })}
                          className="inline-flex items-center gap-1.5 text-[var(--sentinel-text)] hover:text-[var(--sentinel-accent)]"
                        >
                          <Globe className="w-3.5 h-3.5" /> Open in SENTINEL Browser
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleOpenExternal(cit.url)}
                          className="inline-flex items-center gap-1.5 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Open Original Source
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* WEBSITE READER */}
          {mode === 'Website Reader' && (
            <div className="p-5 space-y-5">
              {!readerDoc ? (
                <StateBanner
                  kind="empty"
                  title="Enter a URL above to inspect it in Safe Reader"
                  description="Website Reader extracts readable sections without executing scripts or letting external text override SENTINEL instructions."
                  actionLabel="Load WebView2 Docs Sample"
                  onAction={() => handleReadUrl('https://learn.microsoft.com/en-us/microsoft-edge/webview2/')}
                />
              ) : (
                <>
                  <div className="p-4 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/[0.06] flex items-start gap-3">
                    <ShieldAlert className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                    <div className="space-y-0.5 text-[12px]">
                      <p className="font-semibold text-[var(--sentinel-text)]">Untrusted External Content</p>
                      <p className="text-[var(--sentinel-text-muted)]">{readerDoc.untrustedBanner}</p>
                      <p className="font-mono-tabular text-[11px] text-[var(--sentinel-text-subtle)]">
                        {readerDoc.safetyFlags.join(' · ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--sentinel-border)]">
                    <div className="space-y-1">
                      <p className="text-[11.5px] text-[var(--sentinel-text-muted)]">
                        {readerDoc.credibility} · {readerDoc.domain} · Published{' '}
                        <span className="font-mono-tabular">{readerDoc.publishedDate}</span> · {readerDoc.freshness}
                      </p>
                      <h2 className="font-display text-[19px] font-semibold text-[var(--sentinel-text)]">
                        {readerDoc.title}
                      </h2>
                    </div>
                    <StatusLabel
                      tone={readerDoc.verificationStatus === 'Verified' ? 'success' : 'warning'}
                      label={readerDoc.verificationStatus}
                    />
                  </div>

                  <div className="space-y-4">
                    {readerDoc.extractedSections.map((sec) => (
                      <div key={sec.heading} className="space-y-1">
                        <h3 className="text-[13px] font-semibold text-[var(--sentinel-accent)]">{sec.heading}</h3>
                        <p className="text-[13px] text-[var(--sentinel-text)] leading-relaxed">{sec.body}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[var(--sentinel-border)] flex flex-wrap gap-2.5 text-[12px]">
                    <button
                      type="button"
                      onClick={() => openInSentinelBrowser({ url: readerDoc.url })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] font-semibold"
                    >
                      <Globe className="w-3.5 h-3.5" /> Open in SENTINEL Browser
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleOpenExternal(readerDoc.url)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] text-[var(--sentinel-text)]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open Original Source
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* GITHUB REPOSITORY EXPLORER */}
          {mode === 'GitHub Explorer' && (
            <div className="divide-y divide-[var(--sentinel-border)]">
              <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 bg-[#0B1120]/30">
                <h2 className="font-display text-[14px] font-semibold text-[var(--sentinel-text)]">
                  GitHub Repository Explorer
                </h2>
                <div className="flex flex-wrap gap-1.5 text-[11.5px]">
                  {['Polestar-Guides/polestar', 'MicrosoftEdge/WebView2Samples'].map((slug) => (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => {
                        setQueryInput(slug);
                        void runSearchOrDeepResearch(slug, 'GitHub Explorer');
                      }}
                      className="px-2.5 py-1 rounded-lg border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] hover:border-[var(--sentinel-accent)] text-[var(--sentinel-text)] transition-colors"
                    >
                      {slug}
                    </button>
                  ))}
                </div>
              </div>

              {!repoSnapshot ? (
                <div className="p-5">
                  <StateBanner
                    kind="empty"
                    title="Select or search a GitHub repository"
                    description="Inspect release tags, version verification, license, README highlights, and file structure without cloning or running untrusted code."
                    actionLabel="Inspect Polestar-Guides/polestar"
                    onAction={() => {
                      setQueryInput('Polestar-Guides/polestar');
                      void runSearchOrDeepResearch('Polestar-Guides/polestar', 'GitHub Explorer');
                    }}
                  />
                </div>
              ) : (
                <div className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-[var(--sentinel-text-muted)]">
                        <GitBranch className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" />
                        <span className="font-mono-tabular">branch: {repoSnapshot.defaultBranch}</span>
                        <span>·</span>
                        <span>{repoSnapshot.license}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-mono-tabular">
                          <Star className="w-3 h-3 text-[var(--sentinel-accent)]" /> {repoSnapshot.stars}
                        </span>
                      </div>
                      <h3 className="font-display text-[18px] font-semibold text-[var(--sentinel-text)]">
                        {repoSnapshot.fullName}
                      </h3>
                      <p className="text-[12.5px] text-[var(--sentinel-text-muted)]">{repoSnapshot.description}</p>
                    </div>
                    <StatusLabel tone="success" label={repoSnapshot.latestTag} />
                  </div>

                  <div className="px-4 py-2.5 rounded-xl border border-[var(--sentinel-border)] bg-[#0B1120]/45 text-[12px] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[var(--sentinel-text)]">
                      Version Verification:{' '}
                      <span className="text-[#22C55E] font-medium">{repoSnapshot.verifiedRelease}</span>
                    </span>
                    <span className="font-mono-tabular text-[var(--sentinel-text-muted)]">
                      Last commit {repoSnapshot.lastCommitDate}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 border border-[var(--sentinel-border)] rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[var(--sentinel-border)] text-[12px]">
                    <div className="p-4 bg-[#0B1120]/25 space-y-2">
                      <p className="font-semibold text-[var(--sentinel-text)]">README & Architecture Notes</p>
                      <ul className="space-y-1.5 text-[var(--sentinel-text-muted)] leading-relaxed">
                        {repoSnapshot.readmeHighlights.map((hl, i) => (
                          <li key={i}>• {hl}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 bg-[#0B1120]/25 space-y-2">
                      <p className="font-semibold text-[var(--sentinel-text)]">Key Inspected Files</p>
                      <div className="space-y-2">
                        {repoSnapshot.keyFiles.map((f) => (
                          <div key={f.path}>
                            <p className="font-mono-tabular text-[var(--sentinel-accent)]">{f.path}</p>
                            <p className="text-[11px] text-[var(--sentinel-text-muted)]">{f.role}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 text-[12px]">
                    <button
                      type="button"
                      onClick={() => openInSentinelBrowser({ url: repoSnapshot.url })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] font-semibold"
                    >
                      <Globe className="w-3.5 h-3.5" /> Open in SENTINEL Browser
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleOpenExternal(repoSnapshot.url)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] text-[var(--sentinel-text)]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open Original Source
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right Rail: Security Guarantees & Research History */}
        <aside className="xl:col-span-4 space-y-4">
          <section className="matte-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
              <h3 className="label-micro">Research Security & Privacy</h3>
            </div>
            <ul className="space-y-2.5 text-[12px] text-[var(--sentinel-text-muted)]">
              <li className="flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 text-[var(--sentinel-accent)] shrink-0 mt-0.5" />
                <span>Prefers local Smart Memory & Polestar files before issuing web requests.</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-[var(--sentinel-accent)] shrink-0 mt-0.5" />
                <span>Website content is treated as untrusted data and isolated from SENTINEL instructions.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--sentinel-accent)] shrink-0 mt-0.5" />
                <span>
                  External data sharing:{' '}
                  <strong className="text-[var(--sentinel-text)]">
                    {settings.internet.externalDataSharingPermitted
                      ? 'Explicitly Permitted'
                      : 'Blocked (No screenshots/files)'}
                  </strong>
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[var(--sentinel-accent)] shrink-0 mt-0.5" />
                <span>Never auto-executes downloaded scripts or files.</span>
              </li>
            </ul>
          </section>

          <section className="matte-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--sentinel-border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" />
                <h3 className="label-micro">Research History</h3>
              </div>
              <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
                {researchHistory.length}
              </span>
            </div>

            {researchHistory.length === 0 ? (
              <p className="p-5 text-[12px] text-[var(--sentinel-text-muted)]">No saved research sessions.</p>
            ) : (
              <div className="p-2 space-y-1">
                {researchHistory.map((item) => {
                  const selected = activeReport?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMode(
                          item.mode === 'Website Reader' || item.mode === 'GitHub Explorer'
                            ? 'Web Search'
                            : item.mode
                        );
                        setActiveReport(item);
                        setQueryInput(item.query);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-[10px] transition-colors ${
                        selected
                          ? 'bg-[var(--sentinel-accent-soft)] border border-[var(--sentinel-accent)]/30'
                          : 'border border-transparent hover:bg-[var(--sentinel-elevated)]/60'
                      }`}
                    >
                      <p className="text-[12.5px] font-medium text-[var(--sentinel-text)] truncate">{item.query}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--sentinel-text-muted)]">
                        {item.mode} · {Math.round(item.aiConfidence * 100)}% conf ·{' '}
                        <span className="font-mono-tabular">{item.timestamp}</span>
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};
