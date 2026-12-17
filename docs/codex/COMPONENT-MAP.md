# Component Map

| Layer | File | Responsibility | Backend Bound? |
|---|---|---|---|
| Shell | `src/components/shell/DesktopTitleBar.tsx` | Custom window chrome, search trigger, resolution presets, tray/notifications, window controls | Window controls (`INativeWindowAdapter`) |
| Shell | `src/components/shell/SidebarNav.tsx` | Collapsible 10-section nav + floating preview toggles | Frontend state |
| Shell | `src/components/shell/MiniPlayerBar.tsx` | Persistent audio bar, seek, volume, ducking indicator | `IMusicPlaybackAdapter` |
| Shell | `src/components/shell/NotificationCenter.tsx` | Notification drawer, filters, DND, toast queue | `INotificationAdapter` |
| Shell | `src/components/shell/SystemTrayPreview.tsx` | Windows tray menu preview & 7 tray status indicators | `ISystemTrayAdapter` |
| Shell | `src/components/shell/FloatingWindows.tsx` | Draggable Navigation Arrow, Quest Guide, Voice preview, Global Search | `INavigationAdapter`, `IGamingGuideAdapter`, `IVoiceAdapter` |
| Shared | `src/components/shared/Charts.tsx` | Lightweight SVG sparklines & usage bars | Pure UI |
| Shared | `src/components/shared/UiPrimitives.tsx` | `Panel`, `SectionHeader`, `StatusLabel`, `StateBanner`, `ToggleSwitch` | Pure UI |
| Module | `src/modules/OverviewModule.tsx` | Command center KPIs, pipeline status, quick actions | `ISystemMonitorAdapter`, `IAIRequestAdapter` |
| Module | `src/modules/AIAssistantModule.tsx` | Multi-mode chat, thread history, shared context toggles | `IAIRequestAdapter` |
| Module | `src/modules/ComputerModule.tsx` | System, Performance, Storage, Diagnostics, Approval-gated Troubleshooting | `ISystemMonitorAdapter`, `IWindowsDiagnosticsAdapter` |
| Module | `src/modules/GamingModule.tsx` | Polestar 11-tab suite, 3-panel Guide Browser, Coach verdicts | `IGamingGuideAdapter`, `INavigationAdapter` |
| Module | `src/modules/EntertainmentModule.tsx` | Local audio player, library, ducking, unavailable online stubs | `IMusicPlaybackAdapter` |
| Module | `src/modules/ProductivityModule.tsx` | Drive D: projects, tasks, optional Codex bridge | `ICodexAdapter`, `ISettingsAdapter` |
| Module | `src/modules/LiveIntelligenceModule.tsx` | Capture mode selector, exclusions, RAM-only privacy controls | `ILiveCaptureAdapter`, `IOCRAdapter`, `IVisionAdapter` |
| Module | `src/modules/SmartMemoryModule.tsx` | 10-category memory inspection, edit, delete, JSON export | `IMemoryAdapter` |
| Module | `src/modules/ActivityHistoryModule.tsx` | Multi-filter timeline & session review | `ISettingsAdapter` |
| Module | `src/modules/SettingsModule.tsx` | 10-tab configuration (Drive D: defaults, no key storage) | `ISettingsAdapter` |
