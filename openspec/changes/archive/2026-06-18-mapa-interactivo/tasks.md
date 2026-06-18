# Tasks: Interactive Campus Map

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~550-700 |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | PR 1 (Foundation + Data) → PR 2 (Components + Map) → PR 3 (Route + Integration + Cleanup) |
| Delivery strategy | ask-always |
| Chain strategy | pending |

Decision needed before apply: No
Chained PRs recommended: Yes
Chain strategy: size-exception (single PR, within D2 800-line budget)
400-line budget risk: Medium

### Suggested Work Units

| Unit | Goal | Likely PR | Notes |
|------|------|-----------|-------|
| 1 | Foundation + Data Layer — types, scroll-area, nav, useMapaData hook with tests | PR 1 | Base branch: main. ~150-200 lines. Standalone. |
| 2 | Core Components + Map — MapView, CampusChips, SidebarBlocks, SidebarEnvironments, MapLeaflet with custom markers + tests | PR 2 | Base: main. ~350-400 lines. Depends on PR 1 types. |
| 3 | Route page + Integration + E2E + Cleanup | PR 3 | Base: main. ~100-120 lines. Connects everything. |

## Phase 1: Foundation (TDD)

- [x] 1.1 Write type tests — MapaCampus, MapaBlock, MapaEnvironment, MapState shape & validation
- [x] 1.2 Create `src/features/mapa/types.ts` — shared types from design
- [x] 1.3 Run `pnpm dlx shadcn@latest add scroll-area` → creates `src/components/ui/scroll-area.tsx`
- [x] 1.4 Modify `src/config/nav.ts` — add `Mapa` entry with `Map` icon, href `/dashboard/mapa`

## Phase 2: Data Layer (TDD)

- [x] 2.1 Write hook tests — `useMapaData` three-phase fetch, loading states, error + retry, null-coord filtering
- [x] 2.2 Create `src/features/mapa/hooks/useMapaData.ts` — custom hook using `apiFetch` with campus/blocks/environments
- [x] 2.3 Verify `notify.error()` called on API failure + retry callback exposed

## Phase 3: Core Components (TDD)

- [x] 3.1 Write tests — CampusChips renders Badge row, highlights selected, shows skeleton on loading
- [x] 3.2 Create `src/features/mapa/CampusChips.tsx` — Badge row with `selectedId`/`onSelect`/`loading` props
- [x] 3.3 Write tests — FacultyChips renders unique faculties extracted from blocks, multi-select, "Todas" default
- [x] 3.4 Create `src/features/mapa/FacultyChips.tsx` — Badge row for faculty filter, extracted locally from blocks, multi-select with "Todas" default
- [x] 3.5 Write tests — SidebarBlocks renders block list filtered by faculty, empty state ("No hay bloques"), error + retry button
- [x] 3.6 Create `src/features/mapa/SidebarBlocks.tsx` — ScrollArea list, receives pre-filtered blocks (filtered by MapView)
- [x] 3.7 Write tests — SidebarEnvironments renders "Aulas (clases)" and "Otros ambientes" sections, empty state
- [x] 3.8 Create `src/features/mapa/SidebarEnvironments.tsx` — two-section ScrollArea, back button
- [x] 3.9 Write tests — MapView state machine transitions (IDLE→CAMPUS_LOADED→BLOCK_SELECTED→back)
- [x] 3.10 Create `src/features/mapa/MapView.tsx` — 'use client', state machine, faculty filter state, block filtering logic, wires children

## Phase 4: Map Integration (TDD)

- [x] 4.1 Write tests — custom block marker factory produces `L.circleMarker` with UMSS blue (#003770)
- [x] 4.2 Create `src/features/mapa/blockMarker.ts` — circleMarker factory with fillColor #003770, opacity, friendly sizing
- [x] 4.3 Write tests — MapLeaflet renders markers only for blocks with non-null coords, calls `flyTo` on marker click
- [x] 4.4 Create `src/features/mapa/MapLeaflet.tsx` — dynamic import target, CartoDB Positron tiles, circleMarker markers

## Phase 5: Route & Integration

- [x] 5.1 Create `src/app/dashboard/mapa/page.tsx` — Suspense wrapper, renders MapView
- [x] 5.2 Verify campus auto-selects first campus from `GET /campus` on page load
- [x] 5.3 Verify full flow: chip click → sidebar blocks → block click → sidebar envs → back → block list
- [x] 5.4 Verify blocks with null coords appear in sidebar but NOT on map

## Phase 6: Cleanup & Verify

- [x] 6.1 Run `pnpm lint` — fix all warnings/errors
- [x] 6.2 Run full test suite — all unit + integration + component tests pass
- [x] 6.3 Verify build passes (`pnpm build` or equivalent)
