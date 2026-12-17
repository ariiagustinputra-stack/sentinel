# SENTINEL — Universal Personal AI Desktop Companion (Frontend Prototype)

**Your Computer. Your Games. Your Entertainment. One Intelligence.**

SENTINEL is a lightweight, modular React + TypeScript desktop UI prototype designed for integration with the Python **SENTINEL Core** backend (`D:\proyek\SENTINEL-SIX-FIX`), exported separately at `D:\proyek\Sentinel-UI`.

## Key Features Implemented

- **Desktop Application Shell**: Custom title bar with SENTINEL emblem, native Minimize / Maximize-Restore / Close adapter controls, collapsible sidebar, resolution presets (`Fit`, `1920×1080`, `1366×768`, `Compact`), global search (`Ctrl+K`), keyboard navigation (`Alt+1..0`), Notification Center + toast previews, Windows System Tray menu preview, and persistent Mini Music Player.
- **10 Full Modules**:
  1. `Overview`: Unified command center with hardware telemetry, AI usage budget, capture/OCR/Vision status, quick actions, and recommendations.
  2. `AI Assistant`: Conversation history, 6 modes, composer with file/image/voice/screen-context controls, and granular context sharing panel.
  3. `Computer`: Hardware overview, real-time graphs, process table, SMART storage health (`C:` / `D:`), Windows Diagnostics, and approval-gated AI troubleshooting.
  4. `Gaming`: Polestar-inspired desktop suite (`Home`, `Guides`, `Free Mode`, `Lookup`, `Dungeons`, `Attunements`, `Talents`, `Collectibles`, `Rares`, `Characters`, `Settings`), 3-panel Guide Browser, Live Adaptive Leveling modes, Exception-Driven AI Coach (`CORRECT`, `SUBOPTIMAL`, `INCORRECT`, `INSUFFICIENT_EVIDENCE`), plus independent draggable Floating Quest Guide & Floating Navigation Arrow previews.
  5. `Entertainment`: Local FLAC/MP3/WAV player, library views, smart mood playlists, audio ducking preview, and honestly marked unavailable online integrations.
  6. `Productivity`: Drive D: project tracking, task management, and optional Codex integration panel.
  7. `Live Intelligence`: Capture modes (`OFF`, `OCR ONLY`, `VISION ONLY`, `HYBRID`, `AUTO`), monitor/app scopes, privacy exclusion list, and explicit RAM-only guarantees.
  8. `Smart Memory`: 10 memory categories, search, inline edit, enable/disable, JSON export, and retention controls.
  9. `Activity History`: Multi-filter timeline and Gaming/Productivity/System Health session review.
  10. `Settings`: 10-section preferences panel with Drive D: storage defaults and no frontend API key storage.

## Running Locally

```bash
npm install
npm run dev
```

## Documentation Index

- `docs/codex/CODEX-HANDOVER.md`
- `docs/codex/UI-ARCHITECTURE.md`
- `docs/codex/COMPONENT-MAP.md`
- `docs/codex/BACKEND-ADAPTERS.md`
- `docs/codex/MOCK-DATA-REFERENCE.md`
- `docs/codex/DESIGN-TOKENS.md`
- `docs/codex/POLESTAR-REFERENCE-AUDIT.md`
- `docs/codex/THIRD-PARTY-LICENSES.md`
