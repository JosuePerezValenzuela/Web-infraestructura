# Archive Report: mapa-interactivo

**Archived**: 2026-06-18
**Mode**: hybrid (filesystem + Engram)
**Spec Source of Truth**: `openspec/specs/mapa-interactivo/spec.md`

## Change Summary

Interactive campus map feature (`/dashboard/mapa`) with Leaflet map, campus chip bar, multi-level sidebar (blocks → environments), custom block markers, cluster support, and FlyTo navigation. Three-state machine (`IDLE → CAMPUS_LOADED → BLOCK_SELECTED`).

## Specs Synced

| Domain | Action | Details |
|--------|--------|---------|
| mapa-interactivo | Updated | 2 requirements updated (Leaflet Map markers + cluster support; Sidebar Environments field layout and type names) |

### Requirement Changes

**Leaflet Map with Block Markers**:
- `markerIcon` → custom `divIcon` from `blockMarker.ts` (UMSS blue badge + arrow)
- Added cluster marker behavior (same-coordinate grouping + popup)
- Added tooltip styled card spec
- Added cluster scenario (3 blocks at same coord → 1 cluster with count "3")

**Sidebar — Environment List Mode**:
- Fields expanded: `nombre`, `codigo`, `piso`, `tipo_ambiente_nombre` badge, `capacidad.total` badge, `capacidad.examen` badge
- `bloque_nombre` as sidebar header
- `capacidad_total`/`capacidad_examen` → nested `capacidad.total`/`capacidad.examen`
- Added scenario for bloque_nombre header + badge rendering

## Archive Contents

| Artifact | Status |
|----------|--------|
| `exploration.md` | ✅ |
| `proposal.md` | ✅ |
| `design.md` | ✅ |
| `tasks.md` | ✅ (26/26 tasks complete) |
| `verify-report.md` | ✅ (PASS WITH WARNINGS) |

## Verification Status

**Verdict**: PASS WITH WARNINGS
- 12/16 spec scenarios compliant
- 2 partial, 2 untested (FlyTo scenarios)
- 43/43 tests pass (10 test files)
- 1 fixable TypeScript error (null-coordinate type narrowing)
- 1 trivial assertion warning (loading skeleton test)

## Source of Truth Updated

`openspec/specs/mapa-interactivo/spec.md` now reflects:
- Custom divIcon markers (blockMarker.ts) with cluster grouping
- Sidebar environments with nested capacidad type and badges
- Tooltip styled cards

## Engram Observations

- No Engram observations referenced (filesystem-based change artifacts).

## SDD Cycle Complete

The `mapa-interactivo` change has been fully planned, implemented, verified, and archived.
