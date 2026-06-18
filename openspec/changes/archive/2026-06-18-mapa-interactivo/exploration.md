# Exploration: Interactive Campus Map (`mapa-interactivo`)

## Current State

The codebase has a Next.js 15 (App Router) + React 19 dashboard with institutional CRUD for Campus, Blocks, Environments, and Classifiers. A simple Leaflet map (`MapPicker.tsx`) exists for picking a single coordinate when creating/editing a Campus — it uses OSM tiles, a single Marker, and the `'use client'` directive directly. The data layer uses `apiFetch` from `src/lib/api.ts` with custom response types per page.

## Affected Areas

### New files to create

- `src/features/mapa/types.ts` — shared types for map feature (CampusMap, BlockMap, EnvironmentMap)
- `src/features/mapa/hooks/useMapaData.ts` — data fetching hook (campus list, blocks by campus, environments by block+class flag)
- `src/features/mapa/CampusChips.tsx` — clickable Badge row for campus selection
- `src/features/mapa/SidebarBlocks.tsx` — block list panel for selected campus
- `src/features/mapa/SidebarEnvironments.tsx` — environment list panel for selected block
- `src/features/mapa/MapLeaflet.tsx` — Leaflet map (Markers, TileLayer, FlyTo, fitBounds) — wrapped with dynamic import
- `src/features/mapa/MapView.tsx` — orchestrator component: state machine + layout + dynamic import of MapLeaflet + sidebar + chips
- `src/app/dashboard/mapa/page.tsx` — route page (client component, Suspense wrapper)

### Existing files to read/use

- `src/lib/api.ts` — `apiFetch<T>(path, options)` for all data fetching
- `src/features/campus/markerIcon.ts` — existing custom Leaflet icon
- `src/features/campus/list/columns.tsx` — `CampusRow` type (id, codigo, nombre, lat, lng, activo)
- `src/features/blocks/list/columns.tsx` — `BlockRow` type, `resolveRelatedLabel` pattern
- `src/features/environments/schema.ts` — environment validation (capacidad_total, capacidad_examen, clases, piso)
- `src/features/environments/list/columns.tsx` — `EnvironmentRow` type, capacity parsing
- `src/components/ui/badge.tsx` — for campus chips
- `src/components/ui/button.tsx` — for back button
- `src/components/ui/skeleton.tsx` — loading states
- `src/config/nav.ts` — needs entry for `/dashboard/mapa`
- `public/leaflet/` — existing marker icon assets

### Components that may need creation or addition

- `src/components/ui/scroll-area.tsx` — needed for sidebar lists (not yet in the project)

## Approaches

### Approach 1: Single page orchestrator (recommended)

A single `MapView` client component manages state (`selectedCampus`, `selectedBlock`, `sidebarMode`) and passes props down to child components. The Leaflet map is dynamically imported with `{ ssr: false }`. Data fetching is a custom hook that calls `apiFetch` with the required query params.

**Flow**:
1. `mapa/page.tsx` → Suspense → `MapView`
2. `MapView` → `useMapaData` (fetches campuses on mount)
3. `MapView` renders `CampusChips`, dynamic `<MapLeaflet>`, and sidebar
4. State changes trigger new data fetches (blocks → environments)

**Pros**:
- Single source of truth for state (React state in MapView)
- Clear separation of concerns via child components
- Follows existing patterns in the codebase (page → client component pattern)
- Easy to test each component in isolation
- Natural fit with React hooks for data fetching

**Cons**:
- MapView could become large if not extracted well
- Need careful memoization to avoid re-renders on map interactions

**Effort**: Medium

### Approach 2: URL-driven state (search params)

Use `useSearchParams` to store `campusId`, `blockId`, and `sidebarMode` in the URL. Components read from URL params and update via `useRouter.push`.

**Pros**:
- Shareable/bookmarkable state
- Follows pattern used in list pages (e.g., `bloques/list/page.tsx`)
- Back button works naturally

**Cons**:
- Leaflet map interactions (FlyTo) would cause URL updates, creating a complex dependency cycle
- URL-as-state for transient UI (sidebar mode) is over-engineering
- More boilerplate for reading/writing search params than needed
- Not aligned with the user's described flow (they want FlyTo animation, not URL-driven navigation)

**Effort**: Medium-High

### Recommendation

**Approach 1 (Single page orchestrator)** is the right choice. The map is a self-contained interactive tool — it doesn't need URL-driven state. State lives in `MapView` as a clean state machine:

```
IDLE → CAMPUS_LOADED → BLOCK_SELECTED
```

with transitions: `selectCampus(id)`, `selectBlock(id)`, `backToBlocks()`.

## Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Block lat/lng may be null | Medium | Skip markers for blocks without coords, show toast warning |
| CartoDB tiles fail behind VPN | Low | Tiles are publicly accessible; fallback to OSM if needed |
| No ScrollArea component in project | Medium | Add `@radix-ui/react-scroll-area` and create `scroll-area.tsx` (shadcn) OR use CSS overflow-y: auto |
| Leaflet SSR crash | High | MUST use `next/dynamic(() => import('./MapLeaflet'), { ssr: false })` |
| Campus has many blocks (50+) | Low-Medium | Leaflet handles this fine; consider marker clustering only if perf issues arise |
| `react-leaflet` version compatibility | Low | Already using react-leaflet ^5.0.0 with leaflet ^1.9.4 |
| Sequential API calls on block select | Medium | Show skeleton/loading state in sidebar while environments load |
| Missing `scroll-area` from shadcn/ui | Low | Install `@radix-ui/react-scroll-area` and create the component manually |

## Ready for Proposal

**Yes**. The exploration is complete. All code patterns exist in the project for reference. The main technical decisions are:
1. Dynamic import for Leaflet (mandatory)
2. State machine in `MapView` (recommended)
3. `ScrollArea` component needs creation
4. Marker icon for blocks (reuse existing or create new block-specific icon)
5. Add nav entry for `/dashboard/mapa`

The orchestrator should proceed to `sdd-propose` with the full scope defined above.
