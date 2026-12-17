import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Backpack,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  Flame,
  Gamepad2,
  Globe,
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
import { SectionHeader, StatusLabel, ToggleSwitch } from '../components/shared/UiPrimitives';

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
    evidence: 'Step 14/29 tracking · Zone match Westfall · Lv 17 Paladin (Simulated)',
    explanation: 'Local Quest Database + RapidOCR are tracking progress continuously with zero external AI calls.',
    correction: 'Continue south from Sentinel Hill to Moonbrook (44.6, 68.2).',
    confidence: 0.96,
    engineState: 'AI Advisor: Standby · Processing: Local',
  },
  SUBOPTIMAL: {
    currentActivity: 'Grinding solo Defias Trappers north of Jangolode Mine',
    recommendedActivity: 'Group Moonbrook Pillagers with Red Silk Bandanas quest',
    deviation: 'Low quest density sub-zone detected (estimated -32% XP/hr)',
    evidence: 'Visual Change Detection + RapidOCR shows 0 active quest counters updating in last 4m',
    explanation: 'Exception-triggered Qwen analysis detected overlapping objectives 240 yds south.',
    correction: 'Move to Moonbrook outskirts (44.6, 68.2) to double-progress two quests.',
    confidence: 0.87,
    engineState: 'AI Advisor: Advising · Processing: AI Assisted (Qwen Exception)',
  },
  INCORRECT: {
    currentActivity: 'Entering The Deadmines without VanCleef prerequisite chain',
    recommendedActivity: 'Complete The Defias Brotherhood (Step 19) first',
    deviation: 'Missing major dungeon quest turn-in chain',
    evidence: 'Guide Step 14/29 incomplete · Prerequisite Quest ID 166 not flagged',
    explanation: 'Qwen Vision & Reasoning flagged 6,400 missed XP + Tunic of Westfall reward.',
    correction: 'Return to Gryan Stoutmantle at Sentinel Hill (56.3, 47.5) for the Messenger escort.',
    confidence: 0.92,
    engineState: 'AI Advisor: Advising · Processing: AI Assisted (Qwen Exception)',
  },
  INSUFFICIENT_EVIDENCE: {
    currentActivity: 'Game window occluded or Live Intelligence paused',
    recommendedActivity: 'Restore WoW Forever focus for continuous observation',
    deviation: 'Cannot verify in-game objective state',
    evidence: 'Live Intelligence paused or obscured · Waiting for Evidence',
    explanation: 'SENTINEL pauses automatic progression and avoids guessing when live evidence is unavailable.',
    correction: 'Resume Live Intelligence or restore WoW Forever window focus.',
    confidence: 0.34,
    engineState: 'Guide Engine: Waiting for Evidence · AI Advisor: Standby',
  },
};

const ZoneTopographicPreview: React.FC<{ zone: string; coords: string }> = ({ zone, coords }) => (
  <div className="relative h-36 rounded-xl border border-[var(--sentinel-border)] bg-[#080D18] overflow-hidden">
    <svg viewBox="0 0 320 144" className="w-full h-full" aria-hidden="true">
      <g fill="none" stroke="var(--sentinel-accent)" strokeOpacity="0.16" strokeWidth="1">
        <path d="M-10,115 Q80,80 160,110 T330,85" />
        <path d="M-10,80 Q95,40 180,70 T330,50" />
        <path d="M10,40 Q120,12 220,38 T330,18" />
      </g>
      <path
        d="M58,40 C110,46 135,70 178,74 C215,78 238,104 264,110"
        fill="none"
        stroke="var(--sentinel-accent)"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <circle cx="58" cy="40" r="4.5" fill="#22C55E" />
      <circle cx="178" cy="74" r="5.5" fill="var(--sentinel-accent)" />
      <circle cx="178" cy="74" r="10" fill="none" stroke="var(--sentinel-accent)" strokeOpacity="0.4" />
      <circle cx="264" cy="110" r="4.5" fill="#8AB8F0" />
    </svg>
    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px]">
      <span className="font-medium text-[#F3F5F9]">{zone}</span>
      <span className="font-mono-tabular text-[var(--sentinel-accent)]">({coords})</span>
    </div>
  </div>
);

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
    requestInternetResearch,
    liveIntelligenceState,
    gameDetectionState,
    guideEngineState,
    aiAdvisorState,
    setAiAdvisorState,
    processingState,
    guideUpdateLatencyMs,
    aiRequestCount,
    incrementAiRequestCount,
    questSimStatus,
    questSimLog,
    navBearingDeg,
    navDistanceYards,
    simulateQuestAction,
  } = useSentinel();

  const [navTab, setNavTab] = useState<GamingNavTab>('Home');
  const [category, setCategory] = useState<GuideCategory>('All');
  const [factionFilter, setFactionFilter] = useState<'All' | 'Alliance' | 'Horde' | 'Neutral'>('All');
  const [guideSearch, setGuideSearch] = useState('');
  const [selectedBrowserGuideId, setSelectedBrowserGuideId] = useState<string>(activeGuideId);
  const [adaptiveMode, setAdaptiveMode] = useState<'Quest Only Mode' | 'Dungeon Mode' | 'Hybrid Mode'>('Hybrid Mode');
  const [verdict, setVerdict] = useState<CoachVerdict>('CORRECT');
  const [aiPromptInput, setAiPromptInput] = useState('');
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

  const handleRequestAiCorrection = async (customReason?: string) => {
    if (cooldownActive || aiLoading) return;
    setAiLoading(true);
    setAiAdvisorState('Analyzing');
    incrementAiRequestCount();
    const reason = customReason?.trim() || `Route check on ${activeGuide.title}`;
    const res = await mockGamingGuide.requestAiCorrection(reason);
    setAiLoading(false);
    setAiAdvisorState('Advising');
    setAiPromptInput('');
    setCooldownActive(true);
    window.setTimeout(() => setCooldownActive(false), 6000);
    if (res.data) {
      setAiMessage(res.data.message);
      pushToast({
        title: 'AI Advisor · Advising (Simulated)',
        message: res.data.message,
        category: 'Gaming correction',
        priority: 'normal',
      });
    }
  };

  const coachData = VERDICT_SAMPLES[verdict];
  const guidePct = Math.round((activeGuide.completedSteps / activeGuide.totalSteps) * 100);

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Gaming — Polestar RPG Companion"
        subtitle="Continuous adaptive observation + Local Quest DB for World of Warcraft: Forever. Automatic progression & zero memory injection."
        simulated
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFloatingGuide((g) => ({ ...g, visible: !g.visible }))}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[12px] font-medium transition-colors ${
                floatingGuide.visible
                  ? 'border-[var(--sentinel-accent)]/45 bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                  : 'border-[var(--sentinel-border-strong)] bg-[var(--sentinel-secondary)] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{floatingGuide.visible ? 'Hide Quest Overlay' : 'Open Quest Overlay'}</span>
            </button>
            <button
              type="button"
              onClick={() => setFloatingArrow((a) => ({ ...a, visible: !a.visible }))}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[12px] font-medium transition-colors ${
                floatingArrow.visible
                  ? 'border-[var(--sentinel-accent)]/45 bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                  : 'border-[var(--sentinel-border-strong)] bg-[var(--sentinel-secondary)] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{floatingArrow.visible ? 'Hide Nav Arrow' : 'Open Nav Arrow'}</span>
            </button>
          </div>
        }
      />

      {/* Synchronized 9-Indicator Telemetry Strip inside Matte Card */}
      <section className="matte-card px-4 py-3 grid grid-cols-3 sm:grid-cols-5 xl:grid-cols-9 gap-3 text-[11px]">
        <div>
          <p className="label-micro">Live Intel</p>
          <p className={`mt-0.5 font-mono-tabular font-semibold ${liveIntelligenceState === 'Active' ? 'text-[#22C55E]' : liveIntelligenceState === 'Paused' ? 'text-[#F59E0B]' : 'text-[#EF4444]'}`}>
            {liveIntelligenceState} (Sim)
          </p>
        </div>
        <div>
          <p className="label-micro">Game Detect</p>
          <p className={`mt-0.5 font-mono-tabular font-semibold ${gameDetectionState === 'Connected' ? 'text-[#22C55E]' : 'text-[var(--sentinel-text-muted)]'}`}>
            {gameDetectionState} (Sim)
          </p>
        </div>
        <div>
          <p className="label-micro">Guide Engine</p>
          <p className={`mt-0.5 font-mono-tabular font-semibold ${guideEngineState === 'Tracking' ? 'text-[#22C55E]' : guideEngineState === 'Updating' ? 'text-[var(--sentinel-accent)]' : 'text-[#F59E0B]'}`}>
            {guideEngineState} (Sim)
          </p>
        </div>
        <div>
          <p className="label-micro">AI Advisor</p>
          <p className={`mt-0.5 font-mono-tabular font-semibold ${aiAdvisorState === 'Standby' ? 'text-[var(--sentinel-text)]' : 'text-[var(--sentinel-accent)]'}`}>
            {aiAdvisorState} (Sim)
          </p>
        </div>
        <div>
          <p className="label-micro">Processing</p>
          <p className="mt-0.5 font-mono-tabular font-semibold text-[var(--sentinel-text)]">{processingState} (Sim)</p>
        </div>
        <div>
          <p className="label-micro">Privacy</p>
          <p className="mt-0.5 font-mono-tabular font-semibold text-[#22C55E]">RAM Only</p>
        </div>
        <div>
          <p className="label-micro">Capture FPS</p>
          <p className="mt-0.5 font-mono-tabular font-semibold text-[var(--sentinel-text)]">
            {liveIntelligenceState === 'Active' ? `${settings.liveCapture.captureFps} FPS` : '0 FPS'} (Sim)
          </p>
        </div>
        <div>
          <p className="label-micro">Latency</p>
          <p className="mt-0.5 font-mono-tabular font-semibold text-[var(--sentinel-text)]">
            {liveIntelligenceState === 'Active' ? `${guideUpdateLatencyMs} ms` : '—'} (Sim)
          </p>
        </div>
        <div>
          <p className="label-micro">AI Req</p>
          <p className="mt-0.5 font-mono-tabular font-semibold text-[var(--sentinel-text)]">{aiRequestCount} (Sim)</p>
        </div>
      </section>

      {/* 3-Column Master-Detail Bento */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Character Sheet + Polestar Menu */}
        <aside className="xl:col-span-3 matte-card overflow-hidden">
          <div className="p-5 border-b border-[var(--sentinel-border)] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl border border-[var(--sentinel-accent)]/35 bg-[#0B1120] flex items-center justify-center shrink-0">
                <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
                  <path d="M18 4L29 9V17C29 24 24 29 18 32C12 29 7 24 7 17V9L18 4Z" fill="var(--sentinel-accent)" fillOpacity="0.16" stroke="var(--sentinel-accent)" strokeWidth="1.4" />
                  <path d="M18 9V25M13 15H23" stroke="var(--sentinel-accent)" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="label-micro">Character</p>
                <h2 className="font-display text-[15px] font-semibold text-[var(--sentinel-text)] truncate">
                  {selectedCharacter}
                </h2>
                <p className="text-[11.5px] text-[var(--sentinel-accent)] truncate">
                  {selectedCharacter === 'Aldric' ? 'Lv 17 Human Paladin' : 'Lv 24 Night Elf Hunter'}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-[12px]">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[var(--sentinel-text-muted)]">Route Progress</span>
                  <span className="font-mono-tabular text-[var(--sentinel-accent)]">{guidePct}%</span>
                </div>
                <UsageBar value={activeGuide.completedSteps} max={activeGuide.totalSteps} />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--sentinel-border)]">
                <span className="text-[var(--sentinel-text-muted)]">XP / Hour</span>
                <span className="font-mono-tabular text-[var(--sentinel-text)]">{activeGuide.xpPerHourEstimate}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--sentinel-text-muted)]">Performance</span>
                <span className="font-mono-tabular text-[#22C55E]">
                  {metrics.fps ?? '—'} FPS · {metrics.cpuPercent}% CPU
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[var(--sentinel-text-muted)]">Gaming Mode</span>
                <ToggleSwitch checked={gamingMode} onChange={setGamingMode} label="Toggle Gaming Mode" />
              </div>
            </div>
          </div>

          <nav className="p-2.5 space-y-0.5">
            {GAMING_NAV.map((item) => {
              const Icon = item.icon;
              const active = navTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setNavTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-[10px] text-[12px] font-medium transition-colors border ${
                    active
                      ? 'bg-[var(--sentinel-accent-soft)] border-[var(--sentinel-accent)]/25 text-[var(--sentinel-accent)]'
                      : 'border-transparent text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)] hover:bg-[var(--sentinel-elevated)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.id}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-55" />
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Center: Active Route + Inspector Content */}
        <section className="xl:col-span-6 matte-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--sentinel-border)] bg-[#0B1120]/40 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[var(--sentinel-accent)] truncate">
                Active Route · {activeGuide.title}
              </p>
              <p className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)] truncate">
                Auto-Progression · Step {currentStep.stepNumber}/{activeGuide.totalSteps} · {currentStep.zone} · {questSimStatus}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={activeStepIndex === 0}
                onClick={() => setActiveStepIndex(Math.max(0, activeStepIndex - 1))}
                className="p-1.5 rounded-lg border border-[var(--sentinel-border)] disabled:opacity-30 hover:border-[var(--sentinel-accent)]"
                aria-label="Manual step override back"
                title="Manual step override"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={activeStepIndex >= activeGuide.steps.length - 1}
                onClick={() => setActiveStepIndex(Math.min(activeGuide.steps.length - 1, activeStepIndex + 1))}
                className="p-1.5 rounded-lg border border-[var(--sentinel-border)] disabled:opacity-30 hover:border-[var(--sentinel-accent)]"
                aria-label="Manual step override forward"
                title="Manual step override"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setNavTab('Guides')}
                className="ml-1 px-3 py-1.5 rounded-lg bg-[var(--sentinel-elevated)] border border-[var(--sentinel-border)] text-[11.5px] font-medium text-[var(--sentinel-text)] hover:text-[var(--sentinel-accent)]"
              >
                Browse Guides
              </button>
            </div>
          </div>

          <div className="divide-y divide-[var(--sentinel-border)]">
            {navTab === 'Home' && (
              <>
                <div className="p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-[16px] font-semibold text-[#8AB8F0]">{currentStep.focusNpc}</h3>
                      <p className="text-[12px] text-[var(--sentinel-text-muted)]">
                        {currentStep.focusRole} · <span className="font-mono-tabular">({currentStep.coords})</span>
                      </p>
                    </div>
                    <StatusLabel
                      tone={guideEngineState === 'Tracking' ? 'success' : guideEngineState === 'Updating' ? 'info' : 'warning'}
                      label={`Guide: ${guideEngineState} (Sim)`}
                    />
                  </div>

                  <div className="divide-y divide-[var(--sentinel-border)] border border-[var(--sentinel-border)] rounded-xl overflow-hidden bg-[#0B1120]/45">
                    {currentStep.objectives
                      .filter((o) => !o.completed)
                      .map((obj) => (
                        <button
                          key={obj.id}
                          type="button"
                          onClick={() => toggleObjectiveComplete(activeGuide.id, currentStep.stepNumber, obj.id)}
                          className="w-full flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[var(--sentinel-elevated)] text-left text-[12.5px] transition-colors"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className="w-3.5 h-3.5 rounded-sm border border-[var(--sentinel-accent)]/70 shrink-0" />
                            <span className="font-medium text-[var(--sentinel-text)] truncate">
                              {obj.text}{' '}
                              {obj.questId ? (
                                <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-subtle)]">
                                  #{obj.questId}
                                </span>
                              ) : null}
                            </span>
                          </span>
                          <span className="font-mono-tabular text-[11.5px] font-semibold text-[var(--sentinel-accent)] shrink-0">
                            {obj.current}/{obj.required}
                          </span>
                        </button>
                      ))}
                  </div>

                  {currentStep.objectives.filter((o) => o.completed).length > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setDoneExpanded(!doneExpanded)}
                        className="text-[11.5px] text-[#22C55E] inline-flex items-center gap-1 hover:underline"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {currentStep.objectives.filter((o) => o.completed).length} objectives done
                      </button>
                      {doneExpanded && (
                        <div className="mt-1 space-y-0.5 pl-3">
                          {currentStep.objectives
                            .filter((o) => o.completed)
                            .map((o) => (
                              <p key={o.id} className="text-[11.5px] text-[var(--sentinel-text-muted)] line-through">
                                {o.text}
                              </p>
                            ))}
                        </div>
                      )}
                    </div>
                  )}

                  {currentStep.whileHere.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-[var(--sentinel-elevated)] border border-[var(--sentinel-border)] space-y-1.5">
                      <p className="label-micro text-[var(--sentinel-accent)]">
                        While you’re here
                      </p>
                      {currentStep.whileHere.map((wh) => (
                        <div key={wh.id} className="flex items-center justify-between text-[12px] text-[var(--sentinel-text-muted)]">
                          <span>{wh.text}</span>
                          <span className="font-mono-tabular text-[var(--sentinel-text)]">
                            {wh.current}/{wh.required}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Simulated Live Observation Controls */}
                <div className="p-5 space-y-3 bg-[#0B1120]/25">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-[var(--sentinel-text)]">
                      Simulated Live Observation (Backend Not Connected)
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-subtle)]">
                      Continuous auto-progression
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => simulateQuestAction('increment')}
                      className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[11.5px] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
                    >
                      +1 Objective Delta
                    </button>
                    <button
                      type="button"
                      onClick={() => simulateQuestAction('complete')}
                      className="px-3 py-1.5 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[11.5px] font-semibold hover:bg-[var(--sentinel-accent-bright)]"
                    >
                      Complete Step (Auto-Advance)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVerdict('INCORRECT');
                        simulateQuestAction('deviate');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[#F59E0B]/45 text-[11.5px] text-[#F59E0B] hover:bg-[#F59E0B]/10"
                    >
                      Trigger Exception (Qwen)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVerdict('CORRECT');
                        simulateQuestAction('recover');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] text-[11.5px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                    >
                      Resolve (Standby)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVerdict('CORRECT');
                        setAiMessage(null);
                        simulateQuestAction('reset');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] text-[11.5px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]"
                    >
                      Reset
                    </button>
                  </div>
                  {questSimLog[0] && (
                    <p className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)] truncate">
                      [{questSimLog[0].timestamp}] {questSimLog[0].event} — {questSimLog[0].detail}
                    </p>
                  )}
                </div>

                {/* Adaptive Route Mode */}
                <div className="p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12.5px] font-medium text-[var(--sentinel-text)]">Adaptive Route Mode</span>
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B1120]/55 border border-[var(--sentinel-border)]">
                      {(['Quest Only Mode', 'Dungeon Mode', 'Hybrid Mode'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setAdaptiveMode(m)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                            adaptiveMode === m
                              ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)]'
                              : 'text-[var(--sentinel-text-muted)]'
                          }`}
                        >
                          {m.replace(' Mode', '')}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="text-[12px] text-[var(--sentinel-text-muted)] flex items-center gap-2">
                    <Backpack className="w-3.5 h-3.5 text-[var(--sentinel-accent)] shrink-0" />
                    <span>{currentStep.travelLeg ?? 'Train Retribution Aura next Stormwind visit · Keep 4 bag slots free'}</span>
                  </p>
                </div>

                {/* Exception-Driven AI Advisor */}
                <div className="p-5 space-y-3 bg-[#0B1120]/25">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-[13.5px] font-semibold text-[var(--sentinel-text)]">
                        SENTINEL AI Advisor (Qwen)
                      </h3>
                      <p className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
                        {coachData.engineState} · {aiAdvisorState} ({aiRequestCount} req · Sim)
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(['CORRECT', 'SUBOPTIMAL', 'INCORRECT', 'INSUFFICIENT_EVIDENCE'] as CoachVerdict[]).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => {
                            setVerdict(v);
                            if (v === 'CORRECT' || v === 'INSUFFICIENT_EVIDENCE') {
                              setAiAdvisorState('Standby');
                            } else {
                              setAiAdvisorState('Advising');
                              incrementAiRequestCount();
                            }
                          }}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-mono-tabular border ${
                            verdict === v
                              ? 'border-[var(--sentinel-accent)]/50 bg-[var(--sentinel-accent-soft)] text-[var(--sentinel-accent)]'
                              : 'border-[var(--sentinel-border)] text-[var(--sentinel-text-muted)]'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[var(--sentinel-elevated)] border border-[var(--sentinel-accent)]/25 space-y-1.5 text-[12px]">
                    <p className="text-[var(--sentinel-text)] leading-relaxed">{coachData.explanation}</p>
                    <p className="text-[var(--sentinel-accent)] font-medium">{coachData.correction}</p>
                    <p className="text-[11px] font-mono-tabular text-[var(--sentinel-text-subtle)]">
                      Evidence: {coachData.evidence} · {Math.round(coachData.confidence * 100)}% conf
                    </p>
                  </div>

                  {aiMessage && (
                    <div className="p-3.5 rounded-xl border border-[var(--sentinel-accent)]/40 bg-[var(--sentinel-accent-soft)] text-[12px] text-[var(--sentinel-text)]">
                      {aiMessage}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleRequestAiCorrection(aiPromptInput);
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--sentinel-border-strong)] bg-[#0B1120]/60"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[var(--sentinel-accent)] shrink-0" />
                    <input
                      type="text"
                      value={aiPromptInput}
                      onChange={(e) => setAiPromptInput(e.target.value)}
                      placeholder={
                        cooldownActive
                          ? 'Rate-limit cooldown active…'
                          : 'Ask coach or request exception-driven Qwen review…'
                      }
                      className="flex-1 min-w-0 bg-transparent text-[12px] text-[var(--sentinel-text)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        requestInternetResearch({
                          query: `${activeGuide.zone} ${currentStep.focusNpc} Polestar guide`,
                          mode: 'Web Search',
                          originModule: 'gaming',
                        })
                      }
                      className="px-2.5 py-1 rounded-lg border border-[var(--sentinel-border)] text-[11px] text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-accent)] inline-flex items-center gap-1 shrink-0"
                    >
                      <Globe className="w-3 h-3" /> Web
                    </button>
                    <button
                      type="submit"
                      disabled={cooldownActive || aiLoading}
                      className="px-3 py-1 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[11.5px] font-semibold disabled:opacity-40 inline-flex items-center gap-1 shrink-0"
                    >
                      <span>{aiLoading ? 'Checking…' : 'Ask Coach'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              </>
            )}

            {/* GUIDES */}
            {navTab === 'Guides' && (
              <div className="p-5 space-y-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--sentinel-text-muted)]" />
                    <input
                      type="text"
                      value={guideSearch}
                      onChange={(e) => setGuideSearch(e.target.value)}
                      placeholder="Search Polestar guides, zones…"
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/60 text-[12px]"
                    />
                  </div>
                  {(['All', 'Alliance', 'Horde', 'Neutral'] as const).map((fac) => (
                    <button
                      key={fac}
                      type="button"
                      onClick={() => setFactionFilter(fac)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-medium ${
                        factionFilter === fac
                          ? 'bg-[var(--sentinel-elevated)] text-[var(--sentinel-accent)]'
                          : 'text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                      }`}
                    >
                      {fac}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {GUIDE_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                        category === cat
                          ? 'bg-[var(--sentinel-accent)] text-[#0B1120]'
                          : 'bg-[#0B1120]/50 text-[var(--sentinel-text-muted)] hover:text-[var(--sentinel-text)]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-[var(--sentinel-border)] divide-y divide-[var(--sentinel-border)] max-h-[340px] overflow-y-auto bg-[#0B1120]/35">
                  {filteredGuides.map((g) => {
                    const selected = g.id === browserGuide.id;
                    return (
                      <div
                        key={g.id}
                        onClick={() => setSelectedBrowserGuideId(g.id)}
                        onDoubleClick={() => {
                          setActiveGuideId(g.id);
                          setActiveStepIndex(0);
                          setNavTab('Home');
                        }}
                        className={`px-4 py-3 cursor-pointer transition-colors ${
                          selected
                            ? 'bg-[var(--sentinel-accent-soft)]'
                            : 'hover:bg-[var(--sentinel-elevated)]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className={`text-[12.5px] font-semibold truncate ${selected ? 'text-[var(--sentinel-accent)]' : 'text-[var(--sentinel-text)]'}`}>
                              {g.title}
                            </p>
                            <p className="text-[11px] font-mono-tabular text-[var(--sentinel-text-muted)]">
                              Lv {g.levelRange} · {g.faction} · {g.zone}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-muted)]">
                              {g.completedSteps}/{g.totalSteps}
                            </span>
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
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-4 rounded-xl border border-[var(--sentinel-border)] bg-[var(--sentinel-elevated)] flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-[var(--sentinel-text)]">{browserGuide.title}</p>
                    <p className="text-[11.5px] text-[var(--sentinel-text-muted)] mt-0.5">{browserGuide.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveGuideId(browserGuide.id);
                      setActiveStepIndex(0);
                      setFloatingGuide((g) => ({ ...g, visible: true }));
                      setNavTab('Home');
                    }}
                    className="px-4 py-2 rounded-lg bg-[var(--sentinel-accent)] text-[#0B1120] text-[12px] font-semibold shrink-0"
                  >
                    {browserGuide.id === activeGuideId ? 'Continue Route' : 'Load Guide'}
                  </button>
                </div>
              </div>
            )}

            {/* FREE MODE */}
            {navTab === 'Free Mode' && (
              <div className="p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-semibold text-[var(--sentinel-text)]">
                    Free Mode — Dynamic Quest Log Routing
                  </h3>
                  <StatusLabel tone="info" label="Simulated Quest Log" />
                </div>
                <div className="rounded-xl border border-[var(--sentinel-border)] divide-y divide-[var(--sentinel-border)] text-[12px] bg-[#0B1120]/35">
                  {[
                    { quest: 'The People’s Militia (Part 2)', zone: 'Moonbrook · 44.6, 68.2', status: '9/15 Defias Pillagers', priority: 'Next Stop' },
                    { quest: 'Red Silk Bandanas', zone: 'Moonbrook · 43.8, 69.5', status: '11/15 Bandanas', priority: 'Co-located' },
                    { quest: 'Poor Old Blanchy', zone: 'Westfall Farms · 54.2, 34.1', status: '5/8 Oats', priority: 'Return Route' },
                  ].map((item) => (
                    <div key={item.quest} className="px-4 py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="label-micro text-[var(--sentinel-accent)]">{item.priority}</p>
                        <p className="font-semibold text-[var(--sentinel-text)] mt-0.5">{item.quest}</p>
                        <p className="text-[var(--sentinel-text-muted)]">{item.zone}</p>
                      </div>
                      <span className="font-mono-tabular text-[var(--sentinel-text)] shrink-0">{item.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* LOOKUP */}
            {navTab === 'Lookup' && (
              <div className="p-5 space-y-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--sentinel-accent)]" />
                    <input
                      type="text"
                      value={lookupQuery}
                      onChange={(e) => setLookupQuery(e.target.value)}
                      placeholder="Lookup quests, NPCs, items, mounts, spells…"
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[var(--sentinel-border)] bg-[#0B1120]/60 text-[12px]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      requestInternetResearch({
                        query: 'Polestar-Guides/polestar',
                        mode: 'GitHub Explorer',
                        originModule: 'gaming',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--sentinel-border-strong)] bg-[var(--sentinel-elevated)] text-[12px] text-[var(--sentinel-text)] hover:border-[var(--sentinel-accent)]"
                  >
                    <Globe className="w-3.5 h-3.5 text-[var(--sentinel-accent)]" /> Polestar GitHub
                  </button>
                </div>
                <div className="rounded-xl border border-[var(--sentinel-border)] divide-y divide-[var(--sentinel-border)] text-[12px] bg-[#0B1120]/35">
                  {[
                    { kind: 'Mount', name: 'Swift White Steed', detail: 'Lv 60 Riding · Stormwind Stable', zone: 'Stormwind' },
                    { kind: 'Quest', name: 'The Defias Brotherhood (#166)', detail: 'VanCleef turn-in prerequisite', zone: 'Westfall' },
                    { kind: 'NPC', name: 'Gryan Stoutmantle', detail: 'People’s Militia Commander', zone: '56.3, 47.5' },
                    { kind: 'Item', name: 'Swiftness Potion', detail: 'Alchemy (60) · +50% speed for 15s', zone: 'Consumable' },
                  ]
                    .filter(
                      (row) =>
                        !lookupQuery.trim() ||
                        row.name.toLowerCase().includes(lookupQuery.toLowerCase()) ||
                        row.detail.toLowerCase().includes(lookupQuery.toLowerCase())
                    )
                    .map((row) => (
                      <div key={row.name} className="px-4 py-3 flex items-center justify-between gap-4">
                        <div>
                          <p className="font-medium text-[var(--sentinel-text)]">
                            <span className="text-[var(--sentinel-accent)]">{row.kind}</span> · {row.name}
                          </p>
                          <p className="text-[11.5px] text-[var(--sentinel-text-muted)]">{row.detail}</p>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-[var(--sentinel-text-muted)]">{row.zone}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* DUNGEONS */}
            {navTab === 'Dungeons' && (
              <div className="p-5 space-y-3.5">
                <h3 className="text-[14px] font-semibold text-[var(--sentinel-text)]">Dungeon Journal</h3>
                <div className="rounded-xl border border-[var(--sentinel-border)] divide-y divide-[var(--sentinel-border)] text-[12px] bg-[#0B1120]/35">
                  {[
                    { name: 'The Deadmines', level: '17–21', zone: 'Westfall', quests: '5 quests ready' },
                    { name: 'Shadowfang Keep', level: '22–26', zone: 'Silverpine', quests: '3 quests available' },
                    { name: 'Wailing Caverns', level: '17–24', zone: 'Barrens', quests: '4 neutral quests' },
                    { name: 'Scarlet Monastery', level: '32–42', zone: 'Tirisfal', quests: 'Armory & Cathedral' },
                  ].map((d) => (
                    <div key={d.name} className="px-4 py-3 flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-[#A385FF]">{d.name}</span>
                        <p className="text-[11.5px] text-[var(--sentinel-text-muted)]">{d.zone} · {d.quests}</p>
                      </div>
                      <span className="font-mono-tabular text-[var(--sentinel-text-muted)]">Lv {d.level}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ATTUNEMENTS */}
            {navTab === 'Attunements' && (
              <div className="p-5 space-y-3.5 text-[12px]">
                <h3 className="text-[14px] font-semibold text-[var(--sentinel-text)]">Attunements</h3>
                <div className="rounded-xl border border-[var(--sentinel-border)] divide-y divide-[var(--sentinel-border)] bg-[#0B1120]/35">
                  {[
                    { name: 'Onyxia’s Lair (Alliance)', step: 'Requires Lv 55+', progress: 0 },
                    { name: 'Molten Core — Attunement to the Core', step: 'Requires BRD (Lv 55+)', progress: 0 },
                    { name: 'Scholomance Skeleton Key', step: 'Requires WPL chain (Lv 55+)', progress: 0 },
                  ].map((att) => (
                    <div key={att.name} className="px-4 py-3 flex justify-between">
                      <div>
                        <p className="font-semibold text-[var(--sentinel-text)]">{att.name}</p>
                        <p className="text-[var(--sentinel-text-muted)]">{att.step}</p>
                      </div>
                      <span className="font-mono-tabular text-[var(--sentinel-text-muted)]">{att.progress}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TALENTS */}
            {navTab === 'Talents' && (
              <div className="p-5 space-y-3.5 text-[12px]">
                <h3 className="text-[14px] font-semibold text-[var(--sentinel-text)]">
                  Paladin Talent Roadmap (Retribution)
                </h3>
                <div className="space-y-2.5">
                  <div className="p-3.5 rounded-xl border border-[var(--sentinel-border)] bg-[#0B1120]/35">
                    <p className="font-semibold text-[var(--sentinel-accent)]">Lv 10–14 · 5/5 Benediction</p>
                    <p className="text-[var(--sentinel-text-muted)]">Reduces mana cost of Seal and Judgement spells.</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-[var(--sentinel-accent)]/40 bg-[var(--sentinel-accent-soft)]">
                    <p className="font-semibold text-[var(--sentinel-accent)]">Lv 15–19 · 2/2 Improved Judgement · 3/3 Deflection</p>
                    <p className="text-[var(--sentinel-text)]">Current leveling bracket focus.</p>
                  </div>
                </div>
              </div>
            )}

            {/* COLLECTIBLES */}
            {navTab === 'Collectibles' && (
              <div className="p-5 space-y-3 text-[12px]">
                <h3 className="text-[14px] font-semibold text-[var(--sentinel-text)]">Collectibles</h3>
                <div className="rounded-xl border border-[var(--sentinel-border)] divide-y divide-[var(--sentinel-border)] bg-[#0B1120]/35">
                  {[
                    { name: 'Mechanical Squirrel', source: 'Engineering (75)', owned: true },
                    { name: 'Warhorse (Class Mount)', source: 'Lv 40 Trainer Quest', owned: false },
                    { name: 'Deathcharger’s Reins', source: 'Stratholme', owned: false },
                  ].map((c) => (
                    <div key={c.name} className="px-4 py-3 flex justify-between">
                      <span>{c.name} · <span className="text-[var(--sentinel-text-muted)]">{c.source}</span></span>
                      <span className={c.owned ? 'text-[#22C55E]' : 'text-[var(--sentinel-text-muted)]'}>
                        {c.owned ? 'Collected' : 'Pending'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* RARES */}
            {navTab === 'Rares' && (
              <div className="p-5 space-y-3 text-[12px]">
                <h3 className="text-[14px] font-semibold text-[var(--sentinel-text)]">Westfall Rare Spawns</h3>
                <div className="rounded-xl border border-[var(--sentinel-border)] divide-y divide-[var(--sentinel-border)] bg-[#0B1120]/35">
                  {[
                    { name: 'Vultros (26 Rare)', coords: '46.2, 62.0', note: 'Patrols Moonbrook skyridge' },
                    { name: 'Sergeant Brashclaw (18 Rare)', coords: '37.4, 31.8', note: 'Coastal gnoll camp' },
                  ].map((r) => (
                    <div key={r.name} className="px-4 py-3 flex justify-between">
                      <div>
                        <p className="font-medium text-[#FF8052]">{r.name}</p>
                        <p className="text-[var(--sentinel-text-muted)]">{r.note}</p>
                      </div>
                      <span className="font-mono-tabular text-[var(--sentinel-accent)]">{r.coords}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CHARACTERS */}
            {navTab === 'Characters' && (
              <div className="p-5 space-y-3.5 text-[12px]">
                <h3 className="text-[14px] font-semibold text-[var(--sentinel-text)]">Character Profiles</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { name: 'Aldric', cls: 'Human Paladin · Lv 17', zone: 'Westfall (14/29)' },
                    { name: 'Kaelen', cls: 'Night Elf Hunter · Lv 24', zone: 'Riverglades (11/34)' },
                  ].map((ch) => (
                    <button
                      key={ch.name}
                      type="button"
                      onClick={() => setSelectedCharacter(ch.name)}
                      className={`p-3.5 rounded-xl border text-left transition-colors ${
                        selectedCharacter === ch.name
                          ? 'border-[var(--sentinel-accent)]/50 bg-[var(--sentinel-accent-soft)]'
                          : 'border-[var(--sentinel-border)] bg-[#0B1120]/40 hover:bg-[var(--sentinel-elevated)]'
                      }`}
                    >
                      <p className="font-semibold text-[var(--sentinel-text)]">{ch.name}</p>
                      <p className="text-[var(--sentinel-text-muted)]">{ch.cls}</p>
                      <p className="text-[11px] font-mono-tabular text-[var(--sentinel-accent)] mt-1">{ch.zone}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* GAMING SETTINGS */}
            {navTab === 'Settings' && (
              <div className="p-5 space-y-3.5 text-[12px]">
                <h3 className="text-[14px] font-semibold text-[var(--sentinel-text)]">Overlay & Guide Settings</h3>
                <div className="rounded-xl border border-[var(--sentinel-border)] divide-y divide-[var(--sentinel-border)] bg-[#0B1120]/35">
                  <div className="px-4 py-3 flex items-center justify-between">
                    <span>Floating Quest Window</span>
                    <ToggleSwitch
                      checked={floatingGuide.visible}
                      onChange={(v) => setFloatingGuide((g) => ({ ...g, visible: v }))}
                      label="Toggle Quest Window"
                    />
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between">
                    <span>Floating Navigation Arrow</span>
                    <ToggleSwitch
                      checked={floatingArrow.visible}
                      onChange={(v) => setFloatingArrow((a) => ({ ...a, visible: v }))}
                      label="Toggle Nav Arrow"
                    />
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between">
                    <span>Auto-enable Gaming Mode on launch</span>
                    <ToggleSwitch
                      checked={settings.gaming.autoGamingMode}
                      onChange={(v) =>
                        updateSettings({ ...settings, gaming: { ...settings.gaming, autoGamingMode: v } })
                      }
                      label="Auto gaming mode"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right: Adaptive Navigation & Nearby NPCs */}
        <aside className="xl:col-span-3 space-y-4">
          <section className="matte-card p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="label-micro">Adaptive Navigation</h3>
              <span className="font-mono-tabular text-[11px] text-[var(--sentinel-accent)]">
                {gameDetectionState === 'Connected' ? `${navDistanceYards} yds · ${navBearingDeg}°` : 'Not Detected'}
              </span>
            </div>

            <ZoneTopographicPreview zone={currentStep.zone} coords={currentStep.coords} />

            <p className="text-[12px] text-[var(--sentinel-text-muted)] leading-relaxed">
              {currentStep.authorTip}
            </p>
          </section>

          <section className="matte-card overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--sentinel-border)] bg-[#0B1120]/45 flex items-center justify-between">
              <p className="label-micro">Nearby NPCs</p>
              <span className="text-[10.5px] font-mono-tabular text-[var(--sentinel-text-subtle)]">Westfall Hub</span>
            </div>

            <div className="divide-y divide-[var(--sentinel-border)]">
              {[
                { name: currentStep.focusNpc, role: 'Focus Target', coords: currentStep.coords, accent: '#8AB8F0' },
                { name: 'Quartermaster Lewis', role: 'Vendor & Repair', coords: '57.0, 47.2', accent: '#D4AF37' },
                { name: 'Captain Grayson', role: 'Next Route Leg', coords: '30.0, 86.0', accent: '#9AA5B8' },
              ].map((npc) => (
                <div
                  key={npc.name}
                  className="px-4 py-3 flex items-center justify-between gap-2 text-[12px]"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate" style={{ color: npc.accent }}>
                      {npc.name}
                    </p>
                    <p className="text-[11px] text-[var(--sentinel-text-muted)]">{npc.role}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[var(--sentinel-text-muted)] shrink-0">
                    <MapPin className="w-3 h-3 text-[var(--sentinel-accent)]" /> {npc.coords}
                  </span>
                </div>
              ))}
            </div>

            <div className="px-4 py-3 border-t border-[var(--sentinel-border)] bg-[#0B1120]/35 flex items-start gap-2 text-[11px] text-[var(--sentinel-text-muted)]">
              <Shield className="w-3.5 h-3.5 text-[#22C55E] shrink-0 mt-0.5" />
              <span>Guidance only. No input automation, memory reading, or code injection.</span>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
