# Proposal: Interactive Campus Map

## Intent

Visual map-based interface (`/dashboard/mapa`) to explore campus infrastructure geographically. Replaces CRUD-table-only experience with spatial browsing of campuses, blocks, and environments.

## Scope

### In Scope
- New `/dashboard/mapa` route with full-page layout
- Left sidebar (ScrollArea) — switches between block list and environment list modes
- Leaflet map (CartoDB Positron tiles) with campus/block markers
- Campus chip bar (Badge row) for quick campus switching
- Three-level navigation: campus → block → environments (split by `clases`)
- State machine (`IDLE → CAMPUS_LOADED → BLOCK_SELECTED`) in `MapView`
- Dynamic import for Leaflet (`next/dynamic`, `ssr: false`)
- Nav entry in sidebar

### Out of Scope
- Marker clustering (defer until perf issues arise)
- URL-driven state / shareable URLs
- Mobile-specific layout
- Editing or CRUD via the map
- Search/filter inside sidebar lists

## Capabilities

### New Capabilities
- `mapa-interactivo`: Interactive campus map with Leaflet, campus chips, and multi-level sidebar navigation

### Modified Capabilities
None — standalone feature, no existing specs affected.

## Approach

Single page orchestrator (Approach 1 from exploration):
1. `MapView` owns state machine, passes callbacks to children
2. `useMapaData` hook fetches in three phases via `apiFetch`
3. `CampusChips` renders Badge row for campus switching
4. `SidebarBlocks` / `SidebarEnvironments` render ScrollArea panels
5. `MapLeaflet` (dynamic import, ssr: false) shows markers, flyTo/fitBounds
6. Reuse `markerIcon.ts`; add block-specific variant if needed

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `src/app/dashboard/mapa/page.tsx` | New | Route page with Suspense |
| `src/features/mapa/MapView.tsx` | New | State machine orchestrator |
| `src/features/mapa/MapLeaflet.tsx` | New | Leaflet map (dynamic import) |
| `src/features/mapa/CampusChips.tsx` | New | Badge row for campus selection |
| `src/features/mapa/SidebarBlocks.tsx` | New | Block list panel |
| `src/features/mapa/SidebarEnvironments.tsx` | New | Environment list panel |
| `src/features/mapa/hooks/useMapaData.ts` | New | Data fetching hook |
| `src/features/mapa/types.ts` | New | Shared types |
| `src/components/ui/scroll-area.tsx` | New | shadcn add scroll-area |
| `src/config/nav.ts` | Modified | Add Mapa nav entry |
| `src/features/campus/markerIcon.ts` | Read | Reuse existing icon factory |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Block lat/lng null | Medium | Skip null coords + toast warning |
| Leaflet SSR crash | High | Dynamic import with ssr:false |
| Missing ScrollArea | Medium | shadcn add scroll-area |

## Rollback Plan

1. Delete `src/app/dashboard/mapa/`
2. Delete `src/features/mapa/`
3. Revert `src/config/nav.ts` — remove Mapa entry
4. No DB/API changes to revert

## Dependencies

- `@radix-ui/react-scroll-area` (via `pnpm dlx shadcn@latest add scroll-area`)
- `react-leaflet` ^5.0.0, `leaflet` ^1.9.4 (already installed)

## Success Criteria

- [ ] `/dashboard/mapa` loads with map + sidebar + campus chips
- [ ] Click campus chip → flyTo campus center + sidebar shows blocks
- [ ] Click block (sidebar or marker) → flyTo block + sidebar shows environments split by `clases`
- [ ] Back button in sidebar → returns to block list
- [ ] All API calls show loading skeletons while fetching
- [ ] `pnpm lint` passes with zero errors
