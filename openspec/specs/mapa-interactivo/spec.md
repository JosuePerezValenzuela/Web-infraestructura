# Mapa Interactivo Specification

## Purpose

Geographic browser for campus infrastructure at `/dashboard/mapa`. Three-level navigation (campus → block → environment) via Leaflet map, campus badge chips, and sidebar.

## Requirements

### Requirement: Campus Chip Bar

Horizontal Badge row above map, one campus selected at a time. Clicking a chip SHALL select that campus and fetch its blocks. Loading state SHALL show skeleton placeholders.

- GIVEN campuses loaded as chips AND user clicks unselected chip
- THEN chip activates, prior deselects, sidebar switches to block mode, `GET /bloques?campusId=X&activo=true` fires
- GIVEN page just mounted AND `GET /campus` pending
- THEN chip bar shows skeletons

### Requirement: Leaflet Map with Block Markers

CartoDB Positron tiles (`https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png`). Markers SHALL be placed for blocks with both `lat` and `lng` using a custom `divIcon` from `blockMarker.ts` (UMSS blue badge + arrow). Null-coordinate blocks MUST appear in sidebar only, never on map. Blocks at the same coordinate SHALL be grouped into a numbered cluster marker. Clicking a cluster SHALL open a popup listing all blocks at that location. Marker tooltips SHALL render as styled cards with white background, rounded corners, and shadow.

- GIVEN campus selected AND blocks loaded with non-null coords
- THEN marker appears per block using custom `divIcon` from `blockMarker.ts`
- GIVEN 5 blocks, 2 with null coords
- WHEN campus selected
- THEN 3 markers on map, all 5 in sidebar
- GIVEN 3 blocks at the same coordinate
- WHEN map loads
- THEN 1 cluster marker with count "3" appears

### Requirement: Sidebar — Block List Mode

Shows block name, floors, faculty name, block type name. Empty state if no blocks. Error state with retry on API failure.

- GIVEN campus C has 10 blocks AND user selects campus C
- THEN sidebar renders 10 rows with `nombre`, `pisos`, facultad name, tipo_bloque name
- GIVEN campus has 0 blocks
- THEN sidebar shows "No hay bloques en este campus"
- GIVEN `GET /bloques?campusId=X` returns 500
- THEN sidebar shows error with retry

### Requirement: Sidebar — Environment List Mode

Two sections: "Aulas (clases)" and "Otros ambientes". Each entry SHALL show: `nombre`, `codigo`, `piso`, `tipo_ambiente_nombre` badge, `capacidad.total` badge, `capacidad.examen` badge. The `bloque_nombre` SHALL appear as a header in the sidebar. Empty state if no environments.

- GIVEN block has 3 environments (`clases=true`) + 2 (`clases=false`)
- WHEN user clicks block
- THEN "Aulas (clases)" shows 3 entries, "Otros ambientes" shows 2, each with `nombre`, `codigo`, `piso`, `tipo_ambiente_nombre` badge, `capacidad.total` badge, `capacidad.examen` badge
- GIVEN block has 0 environments
- THEN sidebar shows "No hay ambientes en este bloque"
- GIVEN block "BLOQUE A" has 3 environments
- WHEN user clicks block
- THEN sidebar header shows "BLOQUE A" and each entry shows `codigo`, `piso`, `tipo` badge, total badge, examen badge

### Requirement: FlyTo Animation

Map SHALL `flyTo` campus center on chip click (zoom ~15) and block coords on block select (zoom ~17).

- GIVEN campus at `lat=-17.5, lng=-66.2`
- WHEN user clicks chip
- THEN map flies to `[-17.5, -66.2]` at zoom 15
- GIVEN block at `lat=-17.48, lng=-66.15`
- WHEN user clicks block in sidebar
- THEN map flies to `[-17.48, -66.15]` at zoom 17

### Requirement: Back Button

In environment mode, back button SHALL return to block list. Campus stays selected. Map does NOT re-fly.

- GIVEN sidebar shows environments for block B in campus C
- WHEN user clicks back
- THEN sidebar returns to block list for campus C, chip stays active, map unchanged

### Requirement: State Machine

Three states: `IDLE` → `CAMPUS_LOADED` → `BLOCK_SELECTED`. Transitions trigger fetches per table:

| Trigger | Transition | Fetch |
|---------|------------|-------|
| CHIPS_LOADED | IDLE → CAMPUS_LOADED | `GET /campus` |
| CAMPUS_CLICK | IDLE/CAMPUS_LOADED → CAMPUS_LOADED | `GET /bloques?campusId=X` |
| BLOCK_CLICK | CAMPUS_LOADED → BLOCK_SELECTED | `GET /ambientes?bloqueId=Y&clases=true` + `clases=false` (×2) |
| BACK_CLICK | BLOCK_SELECTED → CAMPUS_LOADED | none (cached) |

- GIVEN page at IDLE, campuses loaded → CAMPUS_LOADED
- WHEN user clicks chip → blocks fetched and shown
- WHEN user clicks block → BLOCK_SELECTED, two environment fetches fire
- WHEN back clicked → CAMPUS_LOADED with cached blocks

### Requirement: Nav Entry

"Mapa" nav entry at `/dashboard/mapa` with `Map` icon in the sidebar NAV_GROUPS.

- GIVEN sidebar navigation renders
- THEN "Mapa" entry exists with `Map` icon and href `/dashboard/mapa`
