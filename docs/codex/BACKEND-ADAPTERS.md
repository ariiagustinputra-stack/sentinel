# Backend Adapters Contract Reference

All backend boundaries live in `src/adapters/contracts.ts`. Replace implementations in `src/adapters/mockAdapter.ts` with IPC / local WebSocket / REST calls to `D:\proyek\SENTINEL-SIX-FIX`.

## Adapter Interfaces

1. `ISystemMonitorAdapter`: `getMetrics()`, `getStorageDrives()`, `getTopProcesses()`, `subscribe(cb)`
2. `IWindowsDiagnosticsAdapter`: `getEvents()`, `getTroubleshootingIssues()`, `approveRemediation(issueId)`
3. `IAIRequestAdapter`: `getStatus()`, `getThreads()`, `sendMessage(...)`, `stopGeneration()`, `testProviderConnection()`
4. `ILiveCaptureAdapter`: `getState()`, `setMode()`, `start()`, `pause()`, `stop()`
5. `IOCRAdapter`: `getStatus()`
6. `IVisionAdapter`: `getStatus()`
7. `IGamingGuideAdapter`: `getGuides()`, `setActiveStep()`, `toggleObjective()`, `getCoachEvaluation()`, `requestAiCorrection()`
8. `INavigationAdapter`: `getWaypointState()` (must only supply real game telemetry when authorized/available)
9. `IMusicPlaybackAdapter`: `getLibrary()`, `play()`, `pause()`, `seek()`, `setVolume()`, `previewAudioDucking()`
10. `ICodexAdapter`: `getStatus()`, `openCodex()`, `requestCodeAudit()`
11. `IMemoryAdapter`: `list()`, `update()`, `remove()`, `exportAll()`
12. `INotificationAdapter`: `list()`, `markRead()`, `dismiss()`, `snooze()`
13. `INativeWindowAdapter`: `minimize()`, `maximizeOrRestore()`, `close()`, `setAlwaysOnTop()`
14. `ISystemTrayAdapter`: `getState()`, `triggerAction()`
15. `IVoiceAdapter`: `getState()`, `simulatePushToTalk()`, `stopSpeaking()`
16. `ISettingsAdapter`: `load()`, `save()`, `getActivityHistory()`, `getProjects()`
17. `IInternetResearchAdapter`: `getOnlineStatus()`, `searchWeb()`, `runDeepResearch()`, `readWebsite()`, `exploreGitHubRepo()`, `cancelResearch()`, `clearCache()`
18. `BrowserAdapter`: `getRuntimeInfo()` (references Microsoft Edge WebView2 as potential desktop host; Codex owns final runtime choice), `navigate()`, `summarizeCurrentPage()`, `verifyPageInformation()`, `openExternalBrowser()`, `requestDownloadApproval()`, `suspendInactiveView()`

## Required Backend Events (Recommended IPC Push Channels)

- `sentinel://telemetry/tick` → updates `SystemMetrics`
- `sentinel://gaming/step-updated` → updates active quest objective counters
- `sentinel://gaming/coach-verdict` → pushes exception-driven Qwen verdict
- `sentinel://notifications/push` → pushes proactive alerts respecting Do Not Disturb
- `sentinel://audio/ducking` → triggers fade down/restore during TTS playback
- `sentinel://internet/research-progress` → streams staged search/verification progress and cancel confirmations
- `sentinel://browser/webview-event` → bridges lazy-loaded desktop WebView lifecycle, download prompts, and external browser handoffs
