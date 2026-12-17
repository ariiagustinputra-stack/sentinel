import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Backpack,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  Flame,
  Gamepad2,
  Hammer,
  KeyRound,
  Layers,
  MapPin,
  Navigation,
  Search,
  Shield,
  Skull,
  Sparkles,
  Star,
  Sword,
  Users,
  Wrench,
} from 'lucide-react';
import { mockGamingGuide } from '../adapters/mockAdapter';
import { useSentinel } from '../context/SentinelContext';
import type { CoachVerdict, GamingNavTab, GuideCategory } from '../types/sentinel';
import { UsageBar } from '../components/shared/Charts';
import { Panel, SectionHeader, StatusLabel, ToggleSwitch } from '../components/shared/UiPrimitives';

const GAMING_NAV: { id: GamingNavTab; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'Home', icon: Gamepad2 },
  { id: 'Guides', icon: BookOpen },
  { id: 'Free Mode', icon: Compass },
  { id: 'Lookup', icon: Search },
  { id: 'Dungeons', icon: Skull },
  { id: 'Attunements', icon: KeyRound },
  { id: 'Talents', icon: Sword },
  { id: 'Collectibles', icon: Crown },
  { id: 'Rares', icon: Flame },
  { id: 'Characters', icon: Users },
  { id: 'Settings', icon: Wrench },
];

const GUIDE_CATEGORIES: GuideCategory[] = [
  'All',
  'Leveling',
  'Class',
  'Professions',
  'Reputation',
  'Exploration',
  'Legacy',
  'Collectibles',
  'Miscellaneous',
  'Favorites',
];

const VERDICT_SAMPLES: Record<
  CoachVerdict,
  {
    currentActivity: string;
    recommendedActivity: string;
    deviation: string;
    evidence: string;
    explanation: string;
    correction: string;
    confidence: number;
    engineState: string;
  }
> = {
  CORRECT: {
    currentActivity: 'Questing in Westfall · Sentinel Hill / Moonbrook',
    recommendedActivity: 'Complete The People’s Militia (Part 2) & Red Silk Bandanas',
    deviation: 'None detected on local route',
    evidence: 'Step 14/29 active · Zone match Westfall · Lv 17 Paladin',
    explanation: 'Local Guide Engine is tracking progress cleanly with zero external AI calls.',
    correction: 'Continue south from Sentinel Hill to Moonbrook (44.6, 68.2).',
    confidence: 0.96,
    engineState: 'Local Guide Engine active · Local evaluation',
  },
  SUBOPTIMAL: {
    currentActivity: 'Grinding solo Defias Trappers north of Jangolode Mine',
    recommendedActivity: 'Group Moonbrook Pillagers with Red Silk Bandanas quest',
    deviation: 'Low quest density sub-zone detected (estimated -32% XP/hr)',
    evidence: 'OCR region shows 0 active quest counters updating in last 4m',
    explanation: 'Exception-triggered review found overlapping objectives 240 yds south.',
    correction: 'Move to Moonbrook outskirts (44.6, 68.2) to double-progress two quests.',
    confidence: 0.87,
    engineState: 'AI correction available · Exception-driven Qwen',
  },
  INCORRECT: {
    currentActivity: 'Entering The Deadmines without VanCleef prerequisite chain',
    recommendedActivity: 'Complete The Defias Brotherhood (Step 19) first',
    deviation: 'Missing major dungeon quest turn-in chain',
    evidence: 'Guide Step 14/29 incomplete · Prerequisite Quest ID 166 not flagged',
    explanation: 'Entering now misses 6,400 XP + Tunic of Westfall reward.',
    correction: 'Return to Gryan Stoutmantle at Sentinel Hill (56.3, 47.5) for the Messenger escort.',
    confidence: 0.92,
    engineState: 'AI correction available · High confidence',
  },
  INSUFFICIENT_EVIDENCE: {
    currentActivity: 'Game window occluded or paused',
    recommendedActivity: 'Resume WoW Forever focus or confirm current step manually',
    deviation: 'Cannot verify in-game objective state',
    evidence: 'Live Capture paused / OCR standby',
    explanation: 'SENTINEL avoids guessing when screen context is unavailable.',
    correction: 'Grant Live Intelligence permission or advance step manually.',
    confidence: 0.34,
    engineState: 'Insufficient evidence · Rate limit cooldown ready',
  },
};

export const GamingModule: React.FC = () => {
  const {
    guides,
    activeGuideId,
    setActiveGuideId,
    activeStepIndex,
    setActiveStepIndex,
    toggleGuideFavorite,
    toggleObjectiveComplete,
    floatingArrow,
    setFloatingArrow,
    floatingGuide,
    setFloatingGuide,
    gamingMode,
    setGamingMode,
    metrics,
    settings,
    updateSettings,
    pushToast,
  } = useSentinel();

  const [navTab, setNavTab] = useState<GamingNavTab>('Guides');
  const [category, setCategory] = useState<GuideCategory>('All');
  const [factionFilter, setFactionFilter] = useState<'All' | 'Alliance' | 'Horde' | 'Neutral'>('All');
  const [guideSearch, setGuideSearch] = useState('');
  const [selectedBrowserGuideId, setSelectedBrowserGuideId] = useState<string>(activeGuideId);
  const [adaptiveMode, setAdaptiveMode] = useState<'Quest Only Mode' | 'Dungeon Mode' | 'Hybrid Mode'>('Hybrid Mode');
  const [verdict, setVerdict] = useState<CoachVerdict>('CORRECT');
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [cooldownActive, setCooldownActive] = useState(false);
  const [lookupQuery, setLookupQuery] = useState('swift');
  const [doneExpanded, setDoneExpanded] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState('Aldric');

  const activeGuide = guides.find((g) => g.id === activeGuideId) ?? guides[0];
  const currentStep = activeGuide.steps[activeStepIndex] ?? activeGuide.steps[0];
  const browserGuide = guides.find((g) => g.id === selectedBrowserGuideId) ?? activeGuide;

  const filteredGuides = useMemo(() => {
    const q = guideSearch.trim().toLowerCase();
    return guides.filter((g) => {
      if (category === 'Favorites' && !g.favorite) return false;
      if (category !== 'All' && category !== 'Favorites' && g.category !== category) return false;
      if (factionFilter !== 'All' && g.faction !== factionFilter) return false;
      if (q && !g.title.toLowerCase().includes(q) && !g.zone.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [guides, category, factionFilter, guideSearch]);

  const handleRequestAiCorrection = async () => {
    if (cooldownActive || aiLoading) return;
    setAiLoading(true);
    const res = await mockGamingGuide.requestAiCorrection(`User requested review on ${activeGuide.title}`);
    setAiLoading(false);
    setCooldownActive(true);
    window.setTimeout(() => setCooldownActive(false), 6000);
    if (res.data) {
      setAiMessage(res.data.message);
      pushToast({
        title: 'AI Coach Guidance (Simulated)',
        message: res.data.message,
        category: 'Gaming correction',
        priority: 'normal',
      });
    }
  };

  const coachData = VERDICT_SAMPLES[verdict];

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Gaming — Polestar Companion Suite"
        subtitle="External desktop adaptation inspired by Polestar for World of Warcraft: Forever. Guidance only — no input automation or memory injection."
        simulated
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFloatingGuide((g) => ({ ...g, visible: !g.visible }))}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                floatingGuide.visible
                  ? 'border-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                  : 'border-[var(--sentinel-border)] text-[var(--sentinel-text)] hover:border-[var(--sentinel-border-strong)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{floatingGuide.visible ? 'Hide Quest Window' : 'Open Quest Window'}</span>
            </button>
            <button
              type="button"
              onClick={() => setFloatingArrow((a) => ({ ...a, visible: !a.visible }))}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                floatingArrow.visible
                  ? 'border-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                  : 'border-[var(--sentinel-border)] text-[var(--sentinel-text)] hover:border-[var(--sentinel-border-strong)]'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{floatingArrow.visible ? 'Hide Nav Arrow' : 'Open Nav Arrow'}</span>
            </button>
          </div>
        }
      />

      {/* Polestar Hub Rail + Main Gaming Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left Polestar Section Rail */}
        <Panel className="xl:col-span-2 p-2 flex xl:flex-col gap-1 overflow-x-auto">
          {GAMING_NAV.map((item) => {
            const Icon = item.icon;
            const active = navTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setNavTab(item.id)}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)]'
                    : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-bg)]/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.id}</span>
              </button>
            );
          })}
        </Panel>

        {/* Main Content Area */}
        <div className="xl:col-span-10 space-y-4">
          {/* Top Compact Status Strip: Current Objective + Performance + Engine */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Active Objective Focus (Polestar "one person at a time") */}
            <Panel className="lg:col-span-2 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--sentinel-border)]">
                <div className="min-w-0">
                  <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                    Active Route · {activeGuide.title}
                  </p>
                  <h2 className="text-sm font-semibold text-[#94BCEB] truncate">
                    {currentStep.focusNpc} — <span className="font-normal text-[var(--sentinel-text-muted)]">{currentStep.focusRole}</span>
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    disabled={activeStepIndex === 0}
                    onClick={() => setActiveStepIndex(Math.max(0, activeStepIndex - 1))}
                    className="p-1 rounded border border-[var(--sentinel-border)] disabled:opacity-30"
                    aria-label="Previous step"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-tabular px-2 text-[var(--sentinel-text)]">
                    Step {currentStep.stepNumber} / {activeGuide.totalSteps}
                  </span>
                  <button
                    type="button"
                    disabled={activeStepIndex >= activeGuide.steps.length - 1}
                    onClick={() => setActiveStepIndex(Math.min(activeGuide.steps.length - 1, activeStepIndex + 1))}
                    className="p-1 rounded border border-[var(--sentinel-border)] disabled:opacity-30"
                    aria-label="Next step"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  {currentStep.objectives.filter((o) => !o.completed).map((obj) => (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => toggleObjectiveComplete(activeGuide.id, currentStep.stepNumber, obj.id)}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40 hover:border-[var(--sentinel-accent)] text-left text-xs"
                    >
                      <span className="truncate text-[var(--sentinel-text)]">
                        {obj.text} {obj.questId ? <span className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)]">#{obj.questId}</span> : null}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[var(--sentinel-accent)] shrink-0">
                        {obj.current}/{obj.required}
                      </span>
                    </button>
                  ))}

                  {currentStep.objectives.filter((o) => o.completed).length > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setDoneExpanded(!doneExpanded)}
                        className="text-[11px] text-[#22C55E] inline-flex items-center gap-1 hover:underline"
                      >
                        <Check className="w-3 h-3" />
                        {currentStep.objectives.filter((o) => o.completed).length} done
                      </button>
                      {doneExpanded && (
                        <div className="mt-1 space-y-1 pl-2">
                          {currentStep.objectives
                            .filter((o) => o.completed)
                            .map((o) => (
                              <p key={o.id} className="text-[11px] text-[var(--sentinel-text-muted)] line-through">
                                {o.text}
                              </p>
                            ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2 text-xs border-t sm:border-t-0 sm:border-l border-[var(--sentinel-border)] pt-2 sm:pt-0 sm:pl-3">
                  <div className="flex justify-between">
                    <span className="text-[var(--sentinel-text-muted)]">Target Location</span>
                    <span className="font-mono-tabular text-[var(--sentinel-text)]">
                      {currentStep.zone} ({currentStep.coords})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--sentinel-text-muted)]">Distance</span>
                    <span className="text-[var(--sentinel-text-muted)]">Awaiting live coord bridge</span>
                  </div>
                  <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                    Tip: {currentStep.authorTip}
                  </p>
                  {currentStep.whileHere.length > 0 && (
                    <p className="text-[11px] text-[var(--sentinel-accent)]">
                      While you’re here: {currentStep.whileHere[0].text} ({currentStep.whileHere[0].current}/
                      {currentStep.whileHere[0].required})
                    </p>
                  )}
                </div>
              </div>
            </Panel>

            {/* Gaming Performance & Compliance */}
            <Panel className="p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-semibold text-[var(--sentinel-text)]">Gaming Performance</span>
                <ToggleSwitch checked={gamingMode} onChange={setGamingMode} label="Toggle Gaming Mode" />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 font-mono-tabular">
                <div className="p-2 rounded bg-[var(--sentinel-bg)]/50 border border-[var(--sentinel-border)]">
                  <p className="text-[10px] text-[var(--sentinel-text-muted)]">FPS (Sim)</p>
                  <p className="text-sm font-semibold text-[#22C55E]">{metrics.fps ?? '—'} FPS</p>
                </div>
                <div className="p-2 rounded bg-[var(--sentinel-bg)]/50 border border-[var(--sentinel-border)]">
                  <p className="text-[10px] text-[var(--sentinel-text-muted)]">CPU / GPU</p>
                  <p className="text-sm font-semibold text-[var(--sentinel-text)]">
                    {metrics.cpuPercent}% / {metrics.gpuPercent}%
                  </p>
                </div>
                <div className="p-2 rounded bg-[var(--sentinel-bg)]/50 border border-[var(--sentinel-border)]">
                  <p className="text-[10px] text-[var(--sentinel-text-muted)]">Temps</p>
                  <p className="text-sm font-semibold text-[var(--sentinel-text)]">
                    {metrics.cpuTempC}° / {metrics.gpuTempC}°C
                  </p>
                </div>
                <div className="p-2 rounded bg-[var(--sentinel-bg)]/50 border border-[var(--sentinel-border)]">
                  <p className="text-[10px] text-[var(--sentinel-text-muted)]">RAM</p>
                  <p className="text-sm font-semibold text-[var(--sentinel-text)]">
                    {metrics.ramUsedGb}/{metrics.ramTotalGb}G
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-[var(--sentinel-text-muted)] flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                Guidance only · No input automation or memory reading
              </p>
            </Panel>
          </div>

          {/* HOME TAB: Polestar Resume Card + Live Adaptive Routing + Exception-Driven AI Coach */}
          {navTab === 'Home' && (
            <div className="space-y-4">
              {/* Live Adaptive Leveling Guide Panel */}
              <Panel className="p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--sentinel-border)]">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
                      Live Adaptive Leveling Guide
                    </h3>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                      Route planning, quest chain recovery, and logistics calculated by SENTINEL Core.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-md bg-[var(--sentinel-bg)] border border-[var(--sentinel-border)]">
                    {(['Quest Only Mode', 'Dungeon Mode', 'Hybrid Mode'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setAdaptiveMode(m)}
                        className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                          adaptiveMode === m
                            ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)]'
                            : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40 space-y-1">
                    <p className="font-medium text-[var(--sentinel-text)]">Route Efficiency ({adaptiveMode})</p>
                    <p className="font-mono-tabular text-[var(--sentinel-accent)]">{activeGuide.xpPerHourEstimate}</p>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                      Objective grouping: 3 overlapping Moonbrook quests · Dynamic rerouting ready
                    </p>
                  </div>
                  <div className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40 space-y-1">
                    <p className="font-medium text-[var(--sentinel-text)]">Training, Vendor & Repair</p>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                      Train: Retribution Aura (Rank 1) at Stormwind Cathedral next visit
                    </p>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                      Vendor/Repair: Quartermaster Lewis · Sentinel Hill (57.0, 47.2)
                    </p>
                  </div>
                  <div className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40 space-y-1">
                    <p className="font-medium text-[var(--sentinel-text)] flex items-center gap-1.5">
                      <Backpack className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Travel & Inventory
                    </p>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                      {currentStep.travelLeg ?? 'On foot in Westfall · Hearthstone bound Sentinel Hill'}
                    </p>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                      Keep 4 bag slots free for Red Silk Bandanas & Oats
                    </p>
                  </div>
                </div>
              </Panel>

              {/* Exception-Driven Gaming Coach */}
              <Panel className="p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--sentinel-border)]">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
                      Gaming Coach & Exception-Driven AI
                    </h3>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">
                      {coachData.engineState} · OCR monitoring standby
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['CORRECT', 'SUBOPTIMAL', 'INCORRECT', 'INSUFFICIENT_EVIDENCE'] as CoachVerdict[]).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setVerdict(v)}
                        className={`px-2 py-1 rounded text-[11px] font-mono-tabular border transition-colors ${
                          verdict === v
                            ? 'border-[var(--sentinel-accent)] bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                            : 'border-[var(--sentinel-border)] text-[var(--sentinel-text-muted)]'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-2">
                    <p><span className="text-[var(--sentinel-text-muted)]">Current Activity:</span> {coachData.currentActivity}</p>
                    <p><span className="text-[var(--sentinel-text-muted)]">Recommended:</span> {coachData.recommendedActivity}</p>
                    <p><span className="text-[var(--sentinel-text-muted)]">Detected Deviation:</span> {coachData.deviation}</p>
                    <p><span className="text-[var(--sentinel-text-muted)]">Evidence:</span> {coachData.evidence}</p>
                  </div>
                  <div className="space-y-2">
                    <p><span className="text-[var(--sentinel-text-muted)]">Explanation:</span> {coachData.explanation}</p>
                    <p><span className="text-[var(--sentinel-text-muted)]">Recommended Correction:</span> <span className="text-[var(--sentinel-accent)]">{coachData.correction}</span></p>
                    <p className="font-mono-tabular"><span className="text-[var(--sentinel-text-muted)]">Confidence:</span> {Math.round(coachData.confidence * 100)}%</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--sentinel-border)] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-[var(--sentinel-text-muted)]">
                    {cooldownActive ? 'Rate limit cooldown active (6s)' : 'Zero idle AI requests · Qwen requested only on exception'}
                  </span>
                  <button
                    type="button"
                    disabled={cooldownActive || aiLoading}
                    onClick={() => void handleRequestAiCorrection()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--sentinel-accent)] text-[#0B1120] text-xs font-semibold disabled:opacity-40"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{aiLoading ? 'Requesting…' : cooldownActive ? 'Cooldown Active' : 'Request Qwen Correction'}</span>
                  </button>
                </div>

                {aiMessage && (
                  <div className="p-2.5 rounded border border-[var(--sentinel-accent)]/40 bg-[var(--sentinel-accent-soft)] text-xs text-[var(--sentinel-text)]">
                    {aiMessage}
                  </div>
                )}
              </Panel>
            </div>
          )}

          {/* GUIDES TAB: Polestar 3-Panel Guide Browser (Left Categories, Middle List, Right Details) */}
          {navTab === 'Guides' && (
            <Panel className="grid grid-cols-1 lg:grid-cols-12 min-h-[480px] overflow-hidden">
              {/* Left Pane: Categories & Filters (Polestar sidebar) */}
              <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-[var(--sentinel-border)] p-3 space-y-3 bg-[var(--sentinel-bg)]/40">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[var(--sentinel-text-muted)]" />
                  <input
                    type="text"
                    value={guideSearch}
                    onChange={(e) => setGuideSearch(e.target.value)}
                    placeholder="Search guides, zones…"
                    className="w-full pl-8 pr-2.5 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-secondary)] text-xs text-[var(--sentinel-text)] focus:outline-none focus:border-[var(--sentinel-accent)]"
                  />
                </div>

                <div className="flex items-center gap-1">
                  {(['All', 'Alliance', 'Horde', 'Neutral'] as const).map((fac) => (
                    <button
                      key={fac}
                      type="button"
                      onClick={() => setFactionFilter(fac)}
                      className={`flex-1 py-1 rounded text-[11px] transition-colors ${
                        factionFilter === fac
                          ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)] font-medium'
                          : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                      }`}
                    >
                      {fac}
                    </button>
                  ))}
                </div>

                <div className="space-y-0.5">
                  {GUIDE_CATEGORIES.map((cat) => {
                    const count =
                      cat === 'All'
                        ? guides.length
                        : cat === 'Favorites'
                        ? guides.filter((g) => g.favorite).length
                        : guides.filter((g) => g.category === cat).length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors ${
                          category === cat
                            ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-text)] font-medium'
                            : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                        }`}
                      >
                        <span>{cat}</span>
                        <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-subtle)]">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Middle Pane: Available Guides */}
              <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[var(--sentinel-border)] p-3 space-y-2 overflow-y-auto max-h-[520px]">
                <div className="flex items-center justify-between px-1 pb-1">
                  <span className="text-xs font-medium text-[var(--sentinel-text-muted)]">
                    {filteredGuides.length} guides
                  </span>
                  <span className="text-[11px] text-[var(--sentinel-text-subtle)]">Double-click or Load to activate</span>
                </div>

                {filteredGuides.length === 0 ? (
                  <p className="py-12 text-center text-xs text-[var(--sentinel-text-muted)]">
                    No guides match your filters.
                  </p>
                ) : (
                  filteredGuides.map((g) => {
                    const selected = g.id === browserGuide.id;
                    const pct = Math.round((g.completedSteps / g.totalSteps) * 100);
                    return (
                      <div
                        key={g.id}
                        onClick={() => setSelectedBrowserGuideId(g.id)}
                        onDoubleClick={() => {
                          setActiveGuideId(g.id);
                          setActiveStepIndex(0);
                        }}
                        className={`p-3 rounded-md border cursor-pointer transition-colors ${
                          selected
                            ? 'border-[var(--sentinel-accent)] bg-[var(--sentinel-elevated)]'
                            : 'border-[var(--sentinel-border)] hover:border-[var(--sentinel-border-strong)] bg-[var(--sentinel-bg)]/30'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[var(--sentinel-text)] truncate">{g.title}</p>
                            <p className="mt-0.5 text-[11px] text-[var(--sentinel-text-muted)]">
                              Lv {g.levelRange} · {g.faction} · {g.zone}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleGuideFavorite(g.id);
                            }}
                            aria-label="Toggle favorite"
                            className="p-1 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-accent)]"
                          >
                            <Star className={`w-3.5 h-3.5 ${g.favorite ? 'fill-[var(--sentinel-accent)] text-[var(--sentinel-accent)]' : ''}`} />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1">
                            <UsageBar value={g.completedSteps} max={g.totalSteps} height={4} />
                          </div>
                          <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-muted)]">
                            {pct}%
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Right Pane: Selected Guide Details (Polestar detail pane) */}
              <div className="lg:col-span-4 p-4 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-[11px] text-[var(--sentinel-accent)]">
                      {browserGuide.category} · Lv {browserGuide.levelRange} · {browserGuide.faction}
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold text-[var(--sentinel-text)]">
                      {browserGuide.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[var(--sentinel-text-muted)] leading-relaxed">
                      {browserGuide.summary}
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs border-t border-b border-[var(--sentinel-border)] py-3">
                    <div className="flex justify-between">
                      <span className="text-[var(--sentinel-text-muted)]">Zone</span>
                      <span className="text-[var(--sentinel-text)]">{browserGuide.zone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--sentinel-text-muted)]">Steps</span>
                      <span className="font-mono-tabular text-[var(--sentinel-text)]">
                        {browserGuide.completedSteps} / {browserGuide.totalSteps}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--sentinel-text-muted)]">Pace Estimate</span>
                      <span className="font-mono-tabular text-[var(--sentinel-text)]">{browserGuide.xpPerHourEstimate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--sentinel-text-muted)]">Primary NPC</span>
                      <span className="text-[#94BCEB]">{browserGuide.steps[0]?.focusNpc}</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[var(--sentinel-text)] mb-1.5">Preview Objectives</p>
                    <div className="space-y-1">
                      {(browserGuide.steps[0]?.objectives ?? []).slice(0, 3).map((obj) => (
                        <div key={obj.id} className="flex items-center justify-between text-xs text-[var(--sentinel-text-muted)]">
                          <span className="truncate">{obj.text}</span>
                          <span className="font-mono-tabular text-[11px]">{obj.location}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveGuideId(browserGuide.id);
                      setActiveStepIndex(0);
                      setFloatingGuide((g) => ({ ...g, visible: true }));
                      pushToast({
                        title: 'Guide Loaded',
                        message: `${browserGuide.title} active in Quest Overlay.`,
                        category: 'Quest recommendation',
                        priority: 'low',
                      });
                    }}
                    className="flex-1 px-3 py-2 rounded-md bg-[var(--sentinel-accent)] text-[#0B1120] text-xs font-semibold hover:opacity-90"
                  >
                    {browserGuide.id === activeGuideId ? 'Continue Guide' : 'Load Guide'}
                  </button>
                </div>
              </div>
            </Panel>
          )}

          {/* FREE MODE TAB */}
          {navTab === 'Free Mode' && (
            <Panel className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--sentinel-text)]">
                    Free Mode — Dynamic Quest Log Routing
                  </h3>
                  <p className="text-xs text-[var(--sentinel-text-muted)]">
                    Turns your active quest log into an on-the-fly Polestar travel order without locking to a linear guide.
                  </p>
                </div>
                <StatusLabel tone="info" label="Simulated Quest Log Cluster" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {[
                  { quest: 'The People’s Militia (Part 2)', zone: 'Moonbrook · 44.6, 68.2', status: '9/15 Defias Pillagers', priority: 'Next Stop' },
                  { quest: 'Red Silk Bandanas', zone: 'Moonbrook · 43.8, 69.5', status: '11/15 Bandanas', priority: 'Co-located' },
                  { quest: 'Poor Old Blanchy', zone: 'Westfall Farms · 54.2, 34.1', status: '5/8 Oats', priority: 'On Return Route' },
                ].map((item) => (
                  <div key={item.quest} className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40 space-y-1">
                    <p className="text-[11px] text-[var(--sentinel-accent)]">{item.priority}</p>
                    <p className="font-semibold text-[var(--sentinel-text)]">{item.quest}</p>
                    <p className="text-[var(--sentinel-text-muted)]">{item.zone}</p>
                    <p className="font-mono-tabular text-[11px] text-[var(--sentinel-text-muted)]">{item.status}</p>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {/* LOOKUP TAB */}
          {navTab === 'Lookup' && (
            <Panel className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-[var(--sentinel-accent)]" />
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="Lookup quests, NPCs, items, mounts, spells (e.g. swift, defias, van)…"
                  className="flex-1 px-3 py-1.5 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)] text-xs text-[var(--sentinel-text)]"
                />
              </div>
              <div className="divide-y divide-[var(--sentinel-border)] text-xs">
                {[
                  { kind: 'Mount', name: 'Swift White Steed', detail: 'Lv 60 Riding · Stormwind Stable · 900g', zone: 'Stormwind' },
                  { kind: 'Quest', name: 'The Defias Brotherhood (#166)', detail: 'Pre-requisite for VanCleef head turn-in', zone: 'Westfall' },
                  { kind: 'NPC', name: 'Gryan Stoutmantle', detail: 'Commander of the People’s Militia', zone: 'Sentinel Hill (56.3, 47.5)' },
                  { kind: 'Item', name: 'Swiftness Potion', detail: 'Alchemy (60) · +50% run speed for 15s', zone: 'Consumable' },
                ]
                  .filter(
                    (row) =>
                      !lookupQuery.trim() ||
                      row.name.toLowerCase().includes(lookupQuery.toLowerCase()) ||
                      row.detail.toLowerCase().includes(lookupQuery.toLowerCase())
                  )
                  .map((row) => (
                    <div key={row.name} className="py-2.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-medium text-[var(--sentinel-text)]">
                          <span className="text-[var(--sentinel-accent)]">{row.kind}</span> · {row.name}
                        </p>
                        <p className="text-[11px] text-[var(--sentinel-text-muted)]">{row.detail}</p>
                      </div>
                      <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-muted)]">{row.zone}</span>
                    </div>
                  ))}
              </div>
            </Panel>
          )}

          {/* DUNGEONS TAB */}
          {navTab === 'Dungeons' && (
            <Panel className="p-4 space-y-3">
              <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
                Dungeon Journal & Quest Prep
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {[
                  { name: 'The Deadmines', level: '17–21', zone: 'Westfall (Moonbrook)', quests: '5 quests ready (1 missing prereq)', bossCount: 6 },
                  { name: 'Shadowfang Keep', level: '22–26', zone: 'Silverpine Forest', quests: '3 quests available (incl. Paladin hammer)', bossCount: 6 },
                  { name: 'Wailing Caverns', level: '17–24', zone: 'Northern Barrens', quests: '4 neutral quests', bossCount: 7 },
                  { name: 'Scarlet Monastery', level: '32–42', zone: 'Tirisfal Glades', quests: 'Armory & Cathedral Wings', bossCount: 4 },
                ].map((d) => (
                  <div key={d.name} className="p-3 rounded border border-[var(--sentinel-border)] bg-[var(--sentinel-bg)]/40 space-y-1">
                    <div className="flex justify-between">
                      <span className="font-semibold text-[#A385FF]">{d.name}</span>
                      <span className="font-mono-tabular text-[var(--sentinel-text-muted)]">Lv {d.level}</span>
                    </div>
                    <p className="text-[var(--sentinel-text-muted)]">{d.zone} · {d.bossCount} bosses</p>
                    <p className="text-[var(--sentinel-text)]">{d.quests}</p>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {/* ATTUNEMENTS TAB */}
          {navTab === 'Attunements' && (
            <Panel className="p-4 space-y-3 text-xs">
              <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">Raid & Key Attunements</h3>
              {[
                { name: 'Onyxia’s Lair (Alliance)', step: 'Not started (Requires Lv 55+)', progress: 0 },
                { name: 'Molten Core — Attunement to the Core', step: 'Requires Blackrock Depths (Lv 55+)', progress: 0 },
                { name: 'Scholomance Skeleton Key', step: 'Requires Western Plaguelands chain (Lv 55+)', progress: 0 },
              ].map((att) => (
                <div key={att.name} className="p-3 rounded border border-[var(--sentinel-border)] flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-[var(--sentinel-text)]">{att.name}</p>
                    <p className="text-[var(--sentinel-text-muted)]">{att.step}</p>
                  </div>
                  <span className="font-mono-tabular text-[var(--sentinel-text-muted)]">{att.progress}%</span>
                </div>
              ))}
            </Panel>
          )}

          {/* TALENTS TAB */}
          {navTab === 'Talents' && (
            <Panel className="p-4 space-y-3 text-xs">
              <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
                Leveling Talent Roadmap — Paladin (Retribution / Benediction)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded border border-[var(--sentinel-border)]">
                  <p className="font-semibold text-[var(--sentinel-accent)]">Lv 10–14 · Tier 1</p>
                  <p className="mt-1 text-[var(--sentinel-text-muted)]">5/5 Benediction (Reduces Seal/Judgement mana cost)</p>
                </div>
                <div className="p-3 rounded border border-[var(--sentinel-border)]">
                  <p className="font-semibold text-[var(--sentinel-accent)]">Lv 15–19 · Tier 2 (Current)</p>
                  <p className="mt-1 text-[var(--sentinel-text-muted)]">2/2 Improved Judgement · 3/3 Deflection</p>
                </div>
                <div className="p-3 rounded border border-[var(--sentinel-border)]">
                  <p className="font-semibold text-[var(--sentinel-text)]">Lv 20 · Capstone</p>
                  <p className="mt-1 text-[var(--sentinel-text-muted)]">1/1 Seal of Command + Pursuit of Justice</p>
                </div>
              </div>
            </Panel>
          )}

          {/* COLLECTIBLES TAB */}
          {navTab === 'Collectibles' && (
            <Panel className="p-4 space-y-2 text-xs">
              <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">Mounts, Pets & Toys Tracker</h3>
              <div className="divide-y divide-[var(--sentinel-border)]">
                {[
                  { name: 'Mechanical Squirrel', kind: 'Companion Pet', source: 'Engineering (75) · Schematic', owned: true },
                  { name: 'Warhorse (Paladin Class Mount)', kind: 'Mount', source: 'Lv 40 Trainer Quest', owned: false },
                  { name: 'Deathcharger’s Reins', kind: 'Rare Mount', source: 'Stratholme · Baron Rivendare', owned: false },
                ].map((c) => (
                  <div key={c.name} className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-[var(--sentinel-text)]">{c.name}</p>
                      <p className="text-[11px] text-[var(--sentinel-text-muted)]">{c.kind} · {c.source}</p>
                    </div>
                    <span className={c.owned ? 'text-[#22C55E]' : 'text-[var(--sentinel-text-muted)]'}>
                      {c.owned ? 'Collected' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {/* RARES TAB */}
          {navTab === 'Rares' && (
            <Panel className="p-4 space-y-2 text-xs">
              <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
                Zone Rare Spawns & Treasures — Westfall
              </h3>
              <div className="divide-y divide-[var(--sentinel-border)]">
                {[
                  { name: 'Vultros', level: '26 Rare', coords: '46.2, 62.0', note: 'Patrols Moonbrook skyridge · Drops Talons of Vultros' },
                  { name: 'Sergeant Brashclaw', level: '18 Rare', coords: '37.4, 31.8', note: 'Coastal gnoll camp · Drops Brashclaw’s Chopper' },
                  { name: 'Brainwashed Noble', level: '19 Rare', coords: '42.4, 71.2', note: 'Inside Deadmines entrance tunnel' },
                ].map((r) => (
                  <div key={r.name} className="py-2.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-[#FF8052]">{r.name} <span className="text-[var(--sentinel-text-muted)] font-normal">({r.level})</span></p>
                      <p className="text-[11px] text-[var(--sentinel-text-muted)]">{r.note}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[var(--sentinel-text)]">
                      <MapPin className="w-3 h-3 text-[var(--sentinel-accent)]" /> {r.coords}
                    </span>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {/* CHARACTERS TAB */}
          {navTab === 'Characters' && (
            <Panel className="p-4 space-y-3 text-xs">
              <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
                Character Profiles & Route Progress
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { name: 'Aldric', cls: 'Human Paladin · Lv 17', zone: 'Westfall (Step 14/29)', gold: '4g 22s' },
                  { name: 'Kaelen', cls: 'Night Elf Hunter · Lv 24', zone: 'Riverglades (Step 11/34)', gold: '11g 85s' },
                ].map((ch) => (
                  <button
                    key={ch.name}
                    type="button"
                    onClick={() => setSelectedCharacter(ch.name)}
                    className={`p-3 rounded border text-left transition-colors ${
                      selectedCharacter === ch.name
                        ? 'border-[var(--sentinel-accent)] bg-[var(--sentinel-elevated)]'
                        : 'border-[var(--sentinel-border)]'
                    }`}
                  >
                    <div className="flex justify-between">
                      <span className="font-semibold text-[var(--sentinel-text)]">{ch.name}</span>
                      <span className="font-mono-tabular text-[var(--sentinel-accent)]">{ch.gold}</span>
                    </div>
                    <p className="mt-1 text-[var(--sentinel-text-muted)]">{ch.cls}</p>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">{ch.zone}</p>
                  </button>
                ))}
              </div>
            </Panel>
          )}

          {/* GAMING SETTINGS TAB */}
          {navTab === 'Settings' && (
            <Panel className="p-4 space-y-3 text-xs">
              <h3 className="font-display text-sm font-semibold text-[var(--sentinel-text)]">
                Polestar Overlay & Guidance Settings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-2.5 rounded border border-[var(--sentinel-border)]">
                  <span>Show Floating Quest Window</span>
                  <ToggleSwitch
                    checked={floatingGuide.visible}
                    onChange={(v) => setFloatingGuide((g) => ({ ...g, visible: v }))}
                    label="Show floating quest window"
                  />
                </div>
                <div className="flex items-center justify-between p-2.5 rounded border border-[var(--sentinel-border)]">
                  <span>Show Floating Navigation Arrow</span>
                  <ToggleSwitch
                    checked={floatingArrow.visible}
                    onChange={(v) => setFloatingArrow((a) => ({ ...a, visible: v }))}
                    label="Show navigation arrow"
                  />
                </div>
                <div className="flex items-center justify-between p-2.5 rounded border border-[var(--sentinel-border)]">
                  <span>Auto-enable Gaming Mode on launch</span>
                  <ToggleSwitch
                    checked={settings.gaming.autoGamingMode}
                    onChange={(v) =>
                      updateSettings({ ...settings, gaming: { ...settings.gaming, autoGamingMode: v } })
                    }
                    label="Auto gaming mode"
                  />
                </div>
                <div className="flex items-center justify-between p-2.5 rounded border border-[var(--sentinel-border)]">
                  <span>Quest Overlay Opacity ({floatingGuide.opacity}%)</span>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    value={floatingGuide.opacity}
                    onChange={(e) =>
                      setFloatingGuide((g) => ({ ...g, opacity: Number(e.target.value) }))
                    }
                    className="w-28 accent-[var(--sentinel-accent)]"
                  />
                </div>
              </div>
              <div className="pt-2 flex items-center gap-2 text-[11px] text-[var(--sentinel-text-muted)]">
                <AlertTriangle className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" />
                <span>Polestar reference adaptation only. No game memory reading or input macros.</span>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
};
