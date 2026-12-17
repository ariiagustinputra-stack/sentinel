# UI Architecture

## Structural Overview

SENTINEL follows a strict separation between **Desktop Shell**, **Feature Modules**, **Typed Backend Adapter Contracts**, and **Simulated Mock Implementations**:

- `src/App.tsx`: Mounts `SentinelProvider` and `DesktopShell`, lazy-loading all 10 feature modules via `React.lazy` so inactive modules consume zero runtime render cycles.
- `src/context/SentinelContext.tsx`: Central state store for active module navigation, window presets, floating overlays, notifications, audio simulation, active Polestar guide progress, and settings.
- `src/adapters/contracts.ts`: 16 typed TypeScript interfaces defining every command and subscription boundary for SENTINEL Core.
- `src/adapters/mockAdapter.ts`: Prototype implementations returning simulated data without touching real OS APIs, microphone, screen capture, or game memory.
- `src/components/shell/`: Persistent chrome (`DesktopTitleBar`, `SidebarNav`, `MiniPlayerBar`, `NotificationCenter`, `SystemTrayPreview`, `FloatingWindows`).
- `src/modules/`: Standalone views for each of the 10 navigation sections.

## Performance Architecture (Target: Ryzen 5 5600GT · GTX 1650M · 16 GB RAM)

- Lazy module code-splitting (`React.lazy` + `Suspense`).
- Lightweight inline SVG sparklines (`Charts.tsx`) instead of heavy canvas/DOM charting libraries.
- Telemetry polling pauses automatically when minimized (`windowMinimized && pauseUiWhenMinimized`) or monitoring is paused.
- Zero continuous CSS keyframe animations on static indicators.
