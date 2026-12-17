# Polestar Reference Audit

## Inspected Sources

Cloned and inspected from `https://github.com/Polestar-Guides/polestar` (`next` branch):

- `LICENSE` (GPL-3.0 + attribution notes)
- `README.md` and `docs/DESIGN.md` ("The Guiding-Star Instrument")
- `docs/SKINS-API.md` and `docs/preview/` (`options-packs.svg`, `picker-packs.svg`)
- `addon/Polestar/UI/UI.xml`
- `addon/Polestar/UI/Picker.lua` (Hub rail + 3-pane layout: 230px sidebar, middle guide list, 372px right details pane; categories: Leveling, Class, Professions, Reputation, Exploration, Legacy, Collectibles, Miscellaneous, Favorites)
- `addon/Polestar/UI/GuideFrame.lua` ("One person at a time" NPC focus, step navigator `Prev | Step / Total | Next | Skip`, collapsible `✓ N done` rows, `While you're here` panel, compact mode, opacity controls)
- `addon/Polestar/Theme/House.lua` & `Theme.lua` (Night/Dusk/Graphite navy grounds, Polestar gold accent, 1px hairlines, subject color hierarchy for NPCs, quests, items, dungeons, rares)
- `addon/Polestar/Nav/Arrow.lua` (Floating directional waypoint arrow, distance/label/ETA, movable lock/unlock, opacity)

## Adaptation & Licensing Compliance

- **Not a WoW Addon**: Adapted solely as a visual UX pattern for an external Windows desktop companion (`SENTINEL`).
- **No Copied Assets or Code**: Zero Lua/XML code, SVG textures, fonts, or proprietary art assets were copied from Polestar. All UI components and SVG emblems in `SENTINEL` are original TypeScript/React implementations.
- **No Automation**: Preserves guidance-only UX with zero input automation, memory reading, or injection.
