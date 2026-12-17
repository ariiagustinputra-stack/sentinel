import React, { Suspense, lazy } from 'react';
import { SentinelProvider, useSentinel } from './context/SentinelContext';
import { DesktopTitleBar } from './components/shell/DesktopTitleBar';
import { SidebarNav } from './components/shell/SidebarNav';
import { MiniPlayerBar } from './components/shell/MiniPlayerBar';
import { NotificationCenter } from './components/shell/NotificationCenter';
import { SystemTrayPreview } from './components/shell/SystemTrayPreview';
import { FloatingWindows } from './components/shell/FloatingWindows';
import { StateBanner } from './components/shared/UiPrimitives';

const OverviewModule = lazy(() =>
  import('./modules/OverviewModule').then((m) => ({ default: m.OverviewModule }))
);
const AIAssistantModule = lazy(() =>
  import('./modules/AIAssistantModule').then((m) => ({ default: m.AIAssistantModule }))
);
const ComputerModule = lazy(() =>
  import('./modules/ComputerModule').then((m) => ({ default: m.ComputerModule }))
);
const GamingModule = lazy(() =>
  import('./modules/GamingModule').then((m) => ({ default: m.GamingModule }))
);
const EntertainmentModule = lazy(() =>
  import('./modules/EntertainmentModule').then((m) => ({ default: m.EntertainmentModule }))
);
const ProductivityModule = lazy(() =>
  import('./modules/ProductivityModule').then((m) => ({ default: m.ProductivityModule }))
);
const LiveIntelligenceModule = lazy(() =>
  import('./modules/LiveIntelligenceModule').then((m) => ({ default: m.LiveIntelligenceModule }))
);
const SmartMemoryModule = lazy(() =>
  import('./modules/SmartMemoryModule').then((m) => ({ default: m.SmartMemoryModule }))
);
const ActivityHistoryModule = lazy(() =>
  import('./modules/ActivityHistoryModule').then((m) => ({ default: m.ActivityHistoryModule }))
);
const SettingsModule = lazy(() =>
  import('./modules/SettingsModule').then((m) => ({ default: m.SettingsModule }))
);
const InternetIntelligenceModule = lazy(() =>
  import('./modules/InternetIntelligenceModule').then((m) => ({ default: m.InternetIntelligenceModule }))
);
const BrowserModule = lazy(() =>
  import('./modules/BrowserModule').then((m) => ({ default: m.BrowserModule }))
);

const DesktopShell: React.FC = () => {
  const { activeSection, viewportMode, windowMaximized } = useSentinel();

  const frameClass =
    viewportMode === 'compact'
      ? 'max-w-[960px] h-[720px] mx-auto my-auto border border-[var(--sentinel-border-strong)] shadow-2xl'
      : viewportMode === '1280x720'
      ? 'max-w-[1280px] h-[720px] mx-auto my-auto border border-[var(--sentinel-border-strong)] shadow-2xl'
      : viewportMode === '1366x768'
      ? 'max-w-[1366px] h-[768px] mx-auto my-auto border border-[var(--sentinel-border-strong)] shadow-2xl'
      : viewportMode === '2560x1440' && !windowMaximized
      ? 'max-w-[2560px] h-full mx-auto border-x border-[var(--sentinel-border)]'
      : viewportMode === '1920x1080' && !windowMaximized
      ? 'max-w-[1920px] h-full mx-auto border-x border-[var(--sentinel-border)]'
      : 'w-full h-full';

  const renderActiveModule = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewModule />;
      case 'assistant':
        return <AIAssistantModule />;
      case 'computer':
        return <ComputerModule />;
      case 'gaming':
        return <GamingModule />;
      case 'entertainment':
        return <EntertainmentModule />;
      case 'productivity':
        return <ProductivityModule />;
      case 'live-intelligence':
        return <LiveIntelligenceModule />;
      case 'memory':
        return <SmartMemoryModule />;
      case 'history':
        return <ActivityHistoryModule />;
      case 'internet-intelligence':
        return <InternetIntelligenceModule />;
      case 'browser':
        return <BrowserModule />;
      case 'settings':
        return <SettingsModule />;
      default:
        return <OverviewModule />;
    }
  };

  return (
    <div className="w-full h-screen flex items-center justify-center bg-[var(--sentinel-navy)] overflow-hidden">
      <div className={`w-full flex flex-col bg-[var(--sentinel-bg)] overflow-hidden ${frameClass}`}>
        <DesktopTitleBar />

        <div className="flex-1 min-h-0 flex overflow-hidden">
          <SidebarNav />
          <main className="flex-1 min-w-0 min-h-0 overflow-y-auto p-4 bg-[var(--sentinel-bg)]">
            <Suspense
              fallback={
                <div className="p-2">
                  <StateBanner
                    kind="loading"
                    title="Loading workspace…"
                    description="Lazy-loading active workstation module."
                  />
                </div>
              }
            >
              {renderActiveModule()}
            </Suspense>
          </main>
        </div>

        <MiniPlayerBar />
      </div>

      <NotificationCenter />
      <SystemTrayPreview />
      <FloatingWindows />
    </div>
  );
};

export default function App() {
  return (
    <SentinelProvider>
      <DesktopShell />
    </SentinelProvider>
  );
}
