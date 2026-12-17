# Design Tokens

Defined in `src/index.css` via CSS custom properties and Tailwind CSS v4 `@custom-variant dark`.

## Color Palette (Dark Default)

| Token | Hex | Role |
|---|---|---|
| `--sentinel-navy` | `#0B1120` | Deep navy window frame, title bar, sidebar, mini-player |
| `--sentinel-bg` | `#0F172A` | Primary workspace canvas |
| `--sentinel-secondary` | `#151E2E` | Structural panel & card background |
| `--sentinel-elevated` | `#1C2638` | Active tab, hover, popover, and modal surfaces |
| `--sentinel-accent` | `#D4AF37` | SENTINEL Gold accent (primary CTAs, active indicators) |
| `--sentinel-text` | `#F1F5F9` | Primary text |
| `--sentinel-text-muted` | `#94A3B8` | Secondary text |
| `--sentinel-success` | `#22C55E` | Nominal / Complete |
| `--sentinel-warning` | `#F59E0B` | Advisory / Warning |
| `--sentinel-error` | `#EF4444` | Error / High severity |
| `--sentinel-info` | `#38BDF8` | Information / AI telemetry |

## Typography

- **Display**: `Outfit` (section headers, KPI numerals, wordmark)
- **Body**: `Plus Jakarta Sans` (dense desktop UI copy)
- **Monospace / Tabular**: `JetBrains Mono` with `font-variant-numeric: tabular-nums` (metrics, coordinates, timestamps, paths)
