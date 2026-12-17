# SENTINEL Desktop Frontend — Codex Handover Specification

## 1. Repository & Workspace Topology

- **Core Backend Target**: `D:\proyek\SENTINEL-SIX-FIX` (do not overwrite)
- **Desktop Frontend Export**: `D:\proyek\Sentinel-UI`
- **Production Bundle**: `npm run build` outputs static assets to `dist/` with lazy-loaded module chunks (`OverviewModule`, `AIAssistantModule`, `ComputerModule`, `GamingModule`, `EntertainmentModule`, `ProductivityModule`, `LiveIntelligenceModule`, `SmartMemoryModule`, `InternetIntelligenceModule`, `BrowserModule`, `ActivityHistoryModule`, `SettingsModule`).

---

## 2. Preserved Contract & State Layer (Unmodified)

The visual workstation overhaul kept the entire data, state, and adapter contract layer **100% intact** with zero breaking edits:

| File | Role | Status |
|---|---|---|
| `src/types/sentinel.ts` | Shared TypeScript domain interfaces (`NavSectionId`, `LiveIntelligenceState`, `ResearchReport`, `BrowserTab`, `SentinelSettings`, etc.) | Unmodified |
| `src/context/SentinelContext.tsx` | Application state, keyboard shortcuts (`Ctrl+K`, `Alt+1..0/I/B`), synchronized Live Intelligence indicators, theme & accent tokens | Unmodified |
| `src/adapters/contracts.ts` | Strongly-typed native integration interfaces for SENTINEL Core | Unmodified |
| `src/adapters/mockAdapter.ts` | Simulated prototype adapter implementations | Unmodified |
| `src/data/mockData.ts` | Initial simulated telemetry, guides, tracks, memories, research reports, browser tabs | Unmodified |

---

## 3. Native Host & Adapter Binding Map

Bind real desktop providers from `D:\proyek\SENTINEL-SIX-FIX` by replacing the mock implementations in `src/adapters/mockAdapter.ts` against the interfaces defined in `src/adapters/contracts.ts`:

1. **Window & System Tray (`INativeWindowAdapter`, `ISystemTrayAdapter`)**
   - `DesktopTitleBar.tsx` flush Windows caption controls (`Minimize`, `Maximize/Restore`, `Close`) and `SystemTrayPreview.tsx` actions (`Open`, `Ask Sentinel`, `Gaming Mode`, `Pause Monitoring`, `Do Not Disturb`, `Exit`).
   - Host runtime recommendation: WebView2, Tauri, or PySide/Electron managed by Codex.
2. **Live Intelligence Pipeline (`ILiveCaptureAdapter`, `IOCRAdapter`, `IVisionAdapter`, `IGamingGuideAdapter`, `INavigationAdapter`)**
   - `GamingModule.tsx`, `LiveIntelligenceModule.tsx`, `OverviewModule.tsx`, and `FloatingWindows.tsx` subscribe to the 9 synchronized status states:
     - `Live Intelligence` (`Active` / `Paused` / `Offline`)
     - `Game Detection` (`Connected` / `Not Detected`)
     - `Guide Engine` (`Tracking` / `Updating` / `Waiting for Evidence`)
     - `AI Advisor` (`Standby` / `Analyzing` / `Advising` — Qwen stays `Standby` during normal play and triggers only on route deviations/exceptions)
     - `Processing` (`Local` / `AI Assisted`)
     - `Privacy` (`RAM Only`)
     - `Capture FPS`, `Guide Update Latency`, `AI Request Counter`
   - **Invariant**: RapidOCR is an internal sub-component within Live Intelligence; screenshots and raw OCR frames stay strictly in volatile RAM and are never persisted to disk.
3. **Hardware & Windows Diagnostics (`ISystemMonitorAdapter`, `IWindowsDiagnosticsAdapter`)**
   - Bind `ComputerModule.tsx` and `MiniPlayerBar.tsx` live sensors to WMI / LibreHardwareMonitor / Windows Event Log; keep remediation actions behind explicit user confirmation.
4. **Qwen AI & Secrets (`IAIAdapter`, `ISettingsAdapter`)**
   - `AIAssistantModule.tsx` and `SettingsModule.tsx` (`AI Providers`, `AI Usage`) never store API keys in frontend state or `localStorage`; read keys strictly from Core `.env` / Windows Credential Manager.
5. **Local Audio & Voice (`IMusicPlaybackAdapter`, `IVoiceAdapter`)**
   - `EntertainmentModule.tsx`, `MiniPlayerBar.tsx`, and `FloatingWindows.tsx` (`Voice Assistant`) expect local Drive `D:\Music` playback, audio ducking during TTS, and OS-gated microphone capture.
6. **Internet Intelligence & Integrated Browser (`IInternetResearchAdapter`, `BrowserAdapter`)**
   - `InternetIntelligenceModule.tsx` and `BrowserModule.tsx` enforce local-first lookup before network calls, isolate untrusted DOM/web text from system prompts, block automatic executable execution, and suspend inactive browser tabs. Microsoft Edge WebView2 is documented as a Windows host reference; Codex retains the final runtime selection.

---

## 4. Verification Status

- `npx tsc --noEmit` passes cleanly.
- `npm run build` produces `dist/` cleanly.
- All 12 modules and floating HUD overlays verified in headless Chromium across `1920×1080`, `1600×900`, and `1366×768` (details in `/VISUAL-AUDIT.md`).
- Design token reference updated in `/docs/codex/DESIGN-TOKENS.md` and `/docs/codex/CODEX-HANDOVER.md`.
