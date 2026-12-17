# Mock Data Reference

All simulated datasets reside in `src/data/mockData.ts` and are served through `src/adapters/mockAdapter.ts`. Every screen using simulated data explicitly labels it (`· Simulated prototype data`).

| Dataset | Export Name | Purpose |
|---|---|---|
| Hardware Telemetry | `INITIAL_SYSTEM_METRICS` | Simulates Ryzen 5 5600GT, GTX 1650M, 16 GB RAM, and Windows 11 24H2 metrics |
| Storage Drives | `MOCK_STORAGE_DRIVES` | Simulates Drive C: (OS NVMe) and Drive D: (Projects/Games/Media NVMe) SMART health |
| Processes | `MOCK_PROCESSES` | Sample foreground & companion process list |
| Windows Diagnostics | `MOCK_DIAGNOSTIC_EVENTS`, `MOCK_TROUBLESHOOTING_ISSUES` | Event log entries & approval-gated remediation candidates |
| AI Threads | `MOCK_CONVERSATION_THREADS` | Sample chat threads across Gaming Coach, Computer Expert, Coding Assistant |
| Polestar Routes | `MOCK_POLESTAR_GUIDES` | Sample Westfall, Riverglades, Shen'dralas, Paladin, Engineering, Reputation, Exploration, Legacy, Collectibles, Misc routes |
| Music Library | `MOCK_MUSIC_TRACKS` | Local FLAC/MP3/WAV entries under `D:\Music` |
| Productivity | `MOCK_PROJECTS` | Sample projects on `D:\proyek\SENTINEL-SIX-FIX` and `D:\proyek\Sentinel-UI` |
| Smart Memory | `MOCK_MEMORIES` | 10-category personal memory records |
| Activity History | `MOCK_ACTIVITY_HISTORY` | Timeline events across System, Gaming, Entertainment, Projects |
| Notifications | `MOCK_NOTIFICATIONS` | Proactive notification samples |
| Internet Research | `MOCK_RESEARCH_REPORTS`, `MOCK_READER_DOCS`, `MOCK_GITHUB_REPOS` | Simulated web search/deep research citations, sanitized reader docs, and GitHub repo snapshots |
| Integrated Browser | `MOCK_BROWSER_TABS`, `MOCK_BOOKMARKS`, `MOCK_BROWSER_HISTORY`, `MOCK_DOWNLOADS` | Simulated Chromium-style browser tabs, bookmarks, history, and download guard entries |
| Default Settings | `DEFAULT_SETTINGS` | Drive D: default directories, Internet privacy/domain/download defaults, Super Optimal profile, Dark/Gold tokens |
