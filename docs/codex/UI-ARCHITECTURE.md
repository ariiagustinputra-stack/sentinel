# UI Architecture

## Structural Overview

SENTINEL follows a strict separation between **Desktop Shell**, **Feature Modules**, **Typed Backend Adapter Contracts**, and **Simulated Mock Implementations**:

- `src/App.tsx`: Mounts `SentinelProvider` and `DesktopShell`, lazy-loading all 12 feature modules (including `InternetIntelligenceModule` and `BrowserModule`) via `React.lazy` so inactive modules consume zero runtime render cycles.
- `src/context/SentinelContext.tsx`: Central state store for active module navigation, cross-module research orchestration (`requestInternetResearch`, `openInSentinelBrowser`), queued assistant prompts (`queuedAssistantPrompt`), window presets, floating overlays, notifications, audio simulation, active Polestar guide progress, and settings.
- `src/adapters/contracts.ts`: 18 typed TypeScript interfaces defining every command and subscription boundary for SENTINEL Core.
- `src/adapters/mockAdapter.ts`: Prototype implementations returning simulated data without touching real OS APIs, microphone, screen capture, game memory, or a live browser engine.
- `src/components/shell/`: Persistent chrome (`DesktopTitleBar`, `SidebarNav`, `MiniPlayerBar`, `NotificationCenter`, `SystemTrayPreview`, `FloatingWindows`).
- `src/modules/`: Distinct, purpose-built views for each of the 12 navigation sections.

## Performance Architecture (Target: Ryzen 5 5600GT · GTX 1650M · 16 GB RAM)

- Lazy module code-splitting (`React.lazy` + `Suspense`), suspending `BrowserModule` when inactive so tabs do not consume idle RAM/CPU.
- Lightweight inline SVG charts (`SparklineChart`, `ThermalArcGauge`, `LiveViewChart`, `UsageBar`) instead of heavy canvas/DOM charting libraries.
- Telemetry polling pauses automatically when minimized (`windowMinimized && pauseUiWhenMinimized`) or monitoring is paused.
- Lightweight compositor-only keyframes (`transform` & `opacity` only) on the Overview AI Orb, automatically disabled under reduced-motion preferences.
