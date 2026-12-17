# Design Tokens

Defined in `src/index.css` via CSS custom properties and Tailwind CSS v4 `@custom-variant dark`.

## Color Palette (Dark Obsidian & Brushed Gold Default)

| Token | Hex / Value | Role |
|---|---|---|
| `--sentinel-navy` | `#0b1120` | Obsidian window frame, title bar (`40px`), sidebar rail, mini-player (`48px`), frosted HUD base |
| `--sentinel-bg` | `#0f172a` | Primary workspace canvas (`16px` outer workspace breathing room) |
| `--sentinel-secondary` | `#131b2e` | Matte charcoal-slate card surface (`12px` radius, `.matte-card`) |
| `--sentinel-elevated` | `#182236` | Elevated matte card, active row, and popover/drawer surfaces (`.matte-card-elevated`) |
| `--sentinel-raised` | `#1e2a42` | Interactive control surface & raised element fill |
| `--sentinel-border` | `rgba(255, 255, 255, 0.06)` | 1px subtle hairline card & divider borders |
| `--sentinel-border-strong` | `rgba(255, 255, 255, 0.13)` | Interactive input/button outlines & modal borders |
| `--sentinel-accent` | `#d4af37` | Brushed champagne gold (active nav highlights, HOMESYNC-style toggles, progress bars, KPI accents) |
| `--sentinel-accent-bright` | `#e5c76b` | Highlighted champagne gold gradient / hover |
| `--sentinel-accent-soft` | `rgba(212, 175, 55, 0.12)` | Subtle active highlight wash |
| `--sentinel-text` | `#f3f4f7` | Primary text |
| `--sentinel-text-muted` | `#9aa5b8` | Secondary text |
| `--sentinel-text-subtle` | `#667289` | Micro-labels (`.label-micro`), quiet metadata & timestamps |
| `--sentinel-success` | `#22c55e` | Nominal / Complete / RAM-Only indicator |
| `--sentinel-warning` | `#f59e0b` | Advisory / Warning / Paused |
| `--sentinel-error` | `#ef4444` | Error / High severity / Offline |
| `--sentinel-info` | `#38bdf8` | Information / CPU & telemetry curve |

## Light Mode & Accent Presets

- `:root` maintains light theme parity (`#e5e8ef` frame, `#f4f6fa` canvas, `#ffffff` secondary surface, `#9a7424` gold accent).
- `[data-accent="azure"]`, `[data-accent="emerald"]`, and `[data-accent="amber"]` dynamically override `--sentinel-accent`, `--sentinel-accent-bright`, and `--sentinel-accent-soft`.

## Typography & Spatial Rhythm

- **Display & Body**: `'Plus Jakarta Sans', 'Segoe UI Variable Display', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif` (`13px` base)
- **Monospace / Tabular**: `'JetBrains Mono', 'Cascadia Code', 'Consolas', ui-monospace, SFMono-Regular, monospace` with `font-variant-numeric: tabular-nums` on all telemetry, metrics, coordinates, FPS/latency, timestamps, and Drive D: paths
- **Micro Labels (`.label-micro`)**: `10px`, `600` weight, uppercase, `0.08em` letter spacing
- **Display Metrics (`.metric-display`)**: `-0.02em` tracking with `tabular-nums`
- **Matte Card & Frosted HUD Discipline**: `16px` (`p-4`) outer workspace padding, `16px` (`gap-4`) grid spacing, `12px` (`rounded-xl`) matte cards with `1px solid rgba(255, 255, 255, 0.06)`, and `backdrop-blur-md` translucent floating HUD overlays (`rgba(11, 17, 32, 0.82)`).
