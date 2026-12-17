# Codex Handover Guide

## Integration Target

- **Existing Core Backend**: `D:\proyek\SENTINEL-SIX-FIX` (do not overwrite)
- **Exported Frontend Location**: `D:\proyek\Sentinel-UI`

## Frontend-Only Controls vs. Backend-Required Controls

### Frontend-Only (Complete in React)
- Sidebar collapse, viewport resolution preview (`1920×1080`, `1366×768`, `Compact`), dark/light/accent themes, reduced motion, font size.
- Client-side search (`Ctrl+K`), table/timeline filtering, floating preview drag/opacity/lock positioning, UI tab switching.

### Requires Real SENTINEL Core / Desktop Host Binding
- **Native Window & System Tray**: `INativeWindowAdapter`, `ISystemTrayAdapter` (choose WebView2, Tauri, or PySide/Electron host).
- **Hardware & Windows Diagnostics**: WMI/LibreHardwareMonitor/Event Log providers in `ISystemMonitorAdapter` and `IWindowsDiagnosticsAdapter`.
- **Live Capture, OCR, Vision**: RAM-only frame pipeline in `ILiveCaptureAdapter`, `IOCRAdapter`, `IVisionAdapter` (gated by OS/user consent).
- **Qwen AI & Secrets**: Provider API keys stored strictly in Core `.env` / Windows Credential Manager, never in frontend `localStorage`.
- **Polestar Route Engine**: Local quest evaluation & live coordinate bridge (`IGamingGuideAdapter`, `INavigationAdapter`).
- **Audio & Voice**: Local audio decoding (`D:\Music`), audio ducking mixer, and local TTS/STT (`IMusicPlaybackAdapter`, `IVoiceAdapter`).

## Privacy & Security Constraints

- Never store raw screenshots or raw OCR transcripts to disk.
- Never auto-activate screen capture or microphone on startup.
- Never automate gameplay inputs, read protected game memory, or inject code.
- Never execute Windows system remediations without explicit user approval.
