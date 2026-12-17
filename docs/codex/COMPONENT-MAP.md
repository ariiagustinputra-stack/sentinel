# Component Map

| Layer | File | Responsibility | Backend Bound? |
|---|---|---|---|
| Shell | `src/components/shell/DesktopTitleBar.tsx` | Custom window chrome, search trigger, resolution presets, tray/notifications, window controls | Window controls (`INativeWindowAdapter`) |
| Shell | `src/components/shell/SidebarNav.tsx` | Collapsible grouped 12-section nav + online/browser status + floating toggles | Frontend state |
| Shell | `src/components/shell/MiniPlayerBar.tsx` | Persistent Spotify-inspired audio bar, seek, volume, ducking indicator | `IMusicPlaybackAdapter` |
| Shell | `src/components/shell/NotificationCenter.tsx` | Notification drawer, filters, DND, toast queue | `INotificationAdapter` |
| Shell | `src/components/shell/SystemTrayPreview.tsx` | Windows tray menu preview & 7 tray status indicators | `ISystemTrayAdapter` |
| Shell | `src/components/shell/FloatingWindows.tsx` | Draggable Polestar Waypoint Dial, Quest Guide, Voice preview, Global Search | `INavigationAdapter`, `IGamingGuideAdapter`, `IVoiceAdapter` |
| Shared | `src/components/shared/SentinelLogo.tsx` | Precision aperture-compass SENTINEL vector emblem | Pure UI |
| Shared | `src/components/shared/Charts.tsx` | Lightweight SVG sparklines, thermal arc gauge, live telemetry chart & usage bars | Pure UI |
| Shared | `src/components/shared/UiPrimitives.tsx` | `Panel`, `SectionHeader`, `StatusLabel`, `StateBanner`, `ToggleSwitch` | Pure UI |
| Module | `src/modules/OverviewModule.tsx` | AI Companion hero, animated orb & context constellation, quick actions, Drive D: projects, hardware summary | `ISystemMonitorAdapter`, `IAIRequestAdapter` |
| Module | `src/modules/AIAssistantModule.tsx` | Spacious 3-zone conversation workspace, thread search, 6 modes, context inspector | `IAIRequestAdapter` |
| Module | `src/modules/ComputerModule.tsx` | Thermal arc dial + live hardware telemetry view, Storage, Diagnostics, Approval-gated Troubleshooting | `ISystemMonitorAdapter`, `IWindowsDiagnosticsAdapter` |
| Module | `src/modules/GamingModule.tsx` | 3-column RPG companion (character sheet + 11 tabs, mission focus + Coach, topographic zone map + nearby NPCs) | `IGamingGuideAdapter`, `INavigationAdapter` |
| Module | `src/modules/EntertainmentModule.tsx` | 3-column Spotify-style local audio player, custom SVG covers, library, ducking, unavailable online stubs | `IMusicPlaybackAdapter` |
| Module | `src/modules/ProductivityModule.tsx` | Drive D: projects, tasks, optional Codex bridge | `ICodexAdapter`, `ISettingsAdapter` |
| Module | `src/modules/LiveIntelligenceModule.tsx` | Capture mode selector, exclusions, RAM-only privacy controls | `ILiveCaptureAdapter`, `IOCRAdapter`, `IVisionAdapter` |
| Module | `src/modules/SmartMemoryModule.tsx` | 10-category memory inspection, edit, delete, JSON export | `IMemoryAdapter` |
| Module | `src/modules/InternetIntelligenceModule.tsx` | Web Search, Deep Research, sanitized Website Reader, GitHub Explorer, citations & verification split | `IInternetResearchAdapter` |
| Module | `src/modules/BrowserModule.tsx` | Lazy-loaded Chromium-style browser, multi-tabs, private mode, bookmarks, history, downloads, AI research sidebar | `BrowserAdapter`, `IInternetResearchAdapter` |
| Module | `src/modules/ActivityHistoryModule.tsx` | Multi-filter timeline & session review | `ISettingsAdapter` |
| Module | `src/modules/SettingsModule.tsx` | 11-tab configuration (including Internet access, providers, domains, downloads, cache, Drive D: defaults) | `ISettingsAdapter`, `IInternetResearchAdapter` |
