# Design: Interactive Campus Map

## Technical Approach

Single-page orchestrator at `/dashboard/mapa` — `MapView` owns a 3-state machine (`IDLE → CAMPUS_LOADED → BLOCK_SELECTED`), passes data/callbacks to presentational children. Leaflet map is dynamically imported (`ssr: false`). Data fetching is on-demand via `apiFetch` in three phases: campuses → blocks → environments. No URL-driven state (out of scope per spec).

## Architecture Decisions

| Option | Tradeoffs | Decision |
|--------|-----------|----------|
| State machine in `MapView` vs URL search params | URL adds shareability but complexity. Single-page browsing does not need it. | **MapView `useState` machine** — simpler, matches spec scope |
| Three-phase fetch vs preload all | Preload wastes bandwidth (users may only browse 1 campus). | **On-demand via `useMapaData` hook** — next campus fetched optimistically only when chip clicked |
| Sidebar as ScrollArea vs native overflow | shadcn ScrollArea gives consistent scrollbar across OS/browsers. | **ScrollArea** — install via `pnpm dlx shadcn@latest add scroll-area` |
| Reuse `markerIcon.ts` vs new block variant | Blocks and campuses use same default Leaflet icon. No semantic distinction needed yet. | **Reuse `markerIcon.ts`** — add block-specific variant only if design requires it |
| Nav entry: `Map` icon from lucide-react | `Map` icon exists in lucide-react. Fits spatial browsing concept. | **Use `Map` from lucide-react** — consistent with existing nav pattern |

## State Machine

```
IDLE ──CAMPUS_SELECTED──→ CAMPUS_LOADED ──BLOCK_CLICK──→ BLOCK_SELECTED
                          │     ↑                              │
                          │     └────── BACK_CLICK ────────────┘
                          │                          (cached blocks)
                          │
                          └── FACULTY_FILTER
                          (local filter, no transition)
```

| Trigger | Transition | Action |
|---------|------------|--------|
| CAMPUS_SELECTED | IDLE → CAMPUS_LOADED | `GET /campus` → first-campus blocks |
| CAMPUS_CLICK | CAMPUS_LOADED → CAMPUS_LOADED | `GET /bloques?campusId=X&activo=true` → extract unique faculties → show all |
| FACULTY_FILTER | CAMPUS_LOADED (stay) | Local `.filter()` blocks by `facultad_id` — no API call |
| BLOCK_CLICK | CAMPUS_LOADED → BLOCK_SELECTED | `GET /ambientes?bloqueId=Y&clases=true` + `clases=false` (×2) |
| BACK_CLICK | BLOCK_SELECTED → CAMPUS_LOADED | Restore cached block list, faculty filter preserved |

## Data Flow

```
MapView (state machine)
  │
  ├── useMapaData (custom hook)
  │     ├── GET /campus?activo=true          → Campus[]
  │     ├── GET /bloques?campusId=X&activo=true → Block[]
  │     └── GET /ambientes?bloqueId=Y&clases={true|false} → Environment[]
  │
  ├── CampusChips
  │     props: campuses[], selectedId, onSelect
  │
  ├── SidebarBlocks / SidebarEnvironments
  │     props: items[], loading, error, onBlockClick / onBack
  │
  └── MapLeaflet (next/dynamic, ssr: false)
        props: blocks[], selectedBlock, onMarkerClick
        children: TileLayer, Markers
```

Errors from `apiFetch` → `notify.error({ title, description })` + sidebar shows retry button. Null-coordinate blocks appear in sidebar but skip marker render.

## Component Tree

```
src/app/dashboard/mapa/page.tsx        ← Route (Suspense wrapper)
└── src/features/mapa/MapView.tsx      ← 'use client', state machine
    ├── CampusChips.tsx                ← Badge row (shadcn Badge)
    ├── FacultyChips.tsx               ← Badge row, extracted from blocks (local)
    ├── SidebarBlocks.tsx              ← ScrollArea, block list (filtered by faculty)
    │   └── SidebarEnvironments.tsx    ← ScrollArea, two sections
    └── MapLeaflet.tsx                 ← dynamic(() => import(...), { ssr: false })
        └── react-leaflet MapContainer
            ├── TileLayer (CartoDB Positron)
            └── Marker[] (one per block with coords)
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `src/app/dashboard/mapa/page.tsx` | Create | Route page, Suspense wrapper |
| `src/features/mapa/MapView.tsx` | Create | State machine orchestrator |
| `src/features/mapa/MapLeaflet.tsx` | Create | Leaflet map (dynamic import target) |
| `src/features/mapa/CampusChips.tsx` | Create | Badge row for campus switching |
| `src/features/mapa/FacultyChips.tsx` | Create | Badge row for faculty filter (derived from blocks, local filtering) |
| `src/features/mapa/SidebarBlocks.tsx` | Create | Block list panel |
| `src/features/mapa/SidebarEnvironments.tsx` | Create | Environment list panel |
| `src/features/mapa/hooks/useMapaData.ts` | Create | Custom hook with three-phase fetch |
| `src/features/mapa/types.ts` | Create | MapaCampus, MapaBlock, MapaEnvironment types |
| `src/components/ui/scroll-area.tsx` | Create | `pnpm dlx shadcn@latest add scroll-area` |
| `src/config/nav.ts` | Modify | Add `Mapa` entry with `Map` icon |
| `src/features/campus/markerIcon.ts` | Read-only | Reuse for block markers |

## Interfaces / Contracts

```typescript
// src/features/mapa/types.ts
export type MapaCampus = { id: number; codigo: string; nombre: string; lat: number; lng: number };
export type MapaBlock = {
  id: number; nombre: string; pisos: number;
  lat: number | null; lng: number | null;
  facultad_nombre: string; tipo_bloque_nombre: string;
};
export type MapaEnvironment = {
  id: number; nombre: string; piso: number;
  capacidad_total: number; capacidad_examen: number;
  clases: boolean;
};

// MapState
export type MapState = 'IDLE' | 'CAMPUS_LOADED' | 'BLOCK_SELECTED';
```

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Unit | State machine transitions | Pure function tests — given state + trigger, expect new state |
| Unit | `useMapaData` hook | Mock `apiFetch`, test three phases, error + loading states |
| Unit | Null-coordinate filtering | Given block list with null lat/lng, expect correct marker count |
| Component | Sidebar render (blocks / envs) | `@testing-library/react` — render with mock data, check presence of "Aulas" / "Otros" sections |
| Component | Error + retry states | Mock failed `apiFetch`, assert `notify.error` called + retry button |
| E2E | Full navigation flow | Playwright — navigate to `/dashboard/mapa`, click chip, click block, verify sidebar switches, verify back |

## Migration / Rollout

No migration required. New feature standalone — no existing data or routes affected. `Mapa` entry in nav is additive.

## Open Questions

- [x] Confirm `GET /bloques?campusId=X&activo=true` returns `lat`, `lng` fields (nullable) and `facultad_nombre`, `tipo_bloque_nombre` — ✅ confirmed from user response
- [ ] Confirm `GET /ambientes?bloqueId=Y&clases=true` returns `capacidad_total`, `capacidad_examen` directly (vs nested JSON)
- [x] Auto-select first campus on page load — first campus from `GET /campus` is selected by default
- [x] Block markers — custom design (L.circleMarker or L.divIcon), NOT default Leaflet blue marker. Must be friendly and informative.
- [x] Faculty chips below campus chips — extracted locally from `GET /bloques` response (unique `facultad_id` + `facultad_nombre`). Multi-select filter. "Todas" = show all blocks. Local filtering, zero extra API calls.
