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

const DesktopShell: React.FC = () => {
  const { activeSection, viewportMode, windowMaximized } = useSentinel();

  const frameClass =
    viewportMode === 'compact'
      ? 'max-w-[960px] h-[720px] mx-auto my-auto border border-[var(--sentinel-border-strong)] rounded-lg shadow-2xl'
      : viewportMode === '1366x768'
      ? 'max-w-[1366px] h-[768px] mx-auto my-auto border border-[var(--sentinel-border-strong)] rounded-lg shadow-2xl'
      : viewportMode === '1920x1080' && !windowMaximized
      ? 'max-w-[1920px] h-full mx-auto border border-[var(--sentinel-border)]'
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
          <main className="flex-1 min-w-0 overflow-y-auto p-5 lg:p-6">
            <div className="max-w-[1440px] mx-auto">
              <Suspense
                fallback={
                  <StateBanner
                    kind="loading"
                    title="Loading module…"
                    description="Lazy-loading active workspace view to preserve memory."
                  />
                }
              >
                {renderActiveModule()}
              </Suspense>
            </div>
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
