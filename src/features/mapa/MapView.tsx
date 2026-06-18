"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useMapaData } from "@/features/mapa/hooks/useMapaData";
import { CampusChips } from "@/features/mapa/CampusChips";
import { FacultyChips } from "@/features/mapa/FacultyChips";
import { SidebarBlocks } from "@/features/mapa/SidebarBlocks";
import { SidebarEnvironments } from "@/features/mapa/SidebarEnvironments";

const MapLeaflet = dynamic(() => import("@/features/mapa/MapLeaflet"), {
  ssr: false,
});

export function MapView() {
  const {
    campuses,
    selectedCampusId,
    selectCampus,
    blocks,
    blocksLoading,
    blocksWithCoords,
    selectedBlockId,
    selectBlock,
    clearBlockSelection,
    aulas,
    otrosAmbientes,
    envsLoading,
    loading,
    error,
    retry,
  } = useMapaData();

  // Derive unique faculties from blocks
  const faculties = useMemo(() => {
    const seen = new Set<number>();
    return blocks
      .filter((b) => {
        if (b.facultad_id === undefined) return false;
        if (seen.has(b.facultad_id)) return false;
        seen.add(b.facultad_id);
        return true;
      })
      .map((b) => ({ id: b.facultad_id!, nombre: b.facultad_nombre }));
  }, [blocks]);

  const [facultyFilterIds, setFacultyFilterIds] = useState<number[]>([]);

  // Apply faculty filter locally
  const filteredBlocks = useMemo(() => {
    if (facultyFilterIds.length === 0) return blocks;
    return blocks.filter((b) => b.facultad_id !== undefined && facultyFilterIds.includes(b.facultad_id));
  }, [blocks, facultyFilterIds]);

  const isBlockSelected = selectedBlockId !== null;

  // Derive selected block coords for map flyTo
  const selectedBlockCoords = useMemo(() => {
    if (selectedBlockId === null) return null;
    const block = blocksWithCoords.find((b) => b.id === selectedBlockId);
    if (!block) return null;
    return { id: block.id, lat: block.lat, lng: block.lng };
  }, [selectedBlockId, blocksWithCoords]);

  // Derive campus center for map flyTo when campus changes
  // NOTE: API devuelve lat/lng swapeados (lat=longitud, lng=latitud)
  const campusCenter = useMemo<[number, number] | null>(() => {
    if (selectedCampusId === null) return null;
    const campus = campuses.find((c) => c.id === selectedCampusId);
    if (campus?.lat != null && campus?.lng != null) return [campus.lng, campus.lat];
    return null;
  }, [selectedCampusId, campuses]);

  return (
    <div className="flex h-[calc(100dvh-9rem)] flex-col gap-2">
      {/* Campus chip bar */}
      <CampusChips
        campuses={campuses}
        selectedId={selectedCampusId}
        onSelect={selectCampus}
        loading={loading}
      />

      {/* Faculty chips — below campus chips, only when blocks loaded */}
      {!blocksLoading && faculties.length > 0 && !isBlockSelected && (
        <FacultyChips
          faculties={faculties}
          selectedIds={facultyFilterIds}
          onFilterChange={setFacultyFilterIds}
        />
      )}

      <div className="flex flex-1 gap-2 overflow-hidden">
        {/* Sidebar — exclusive to blocks or environments */}
        <aside className="w-80 shrink-0 overflow-hidden rounded-lg border">
          {isBlockSelected ? (
            <SidebarEnvironments
              aulas={aulas}
              otrosAmbientes={otrosAmbientes}
              loading={envsLoading}
              onBack={clearBlockSelection}
            />
          ) : (
            <SidebarBlocks
              blocks={filteredBlocks}
              loading={blocksLoading}
              error={error}
              onBlockClick={(block) => selectBlock(block.id)}
              onRetry={retry}
            />
          )}
        </aside>

        {/* Map */}
        <main className="flex-1 overflow-hidden rounded-lg border">
          <MapLeaflet
            blocks={blocksWithCoords}
            selectedBlock={selectedBlockCoords}
            campusCenter={campusCenter}
            onMarkerClick={(blockId) => {
              const block = blocks.find((b) => b.id === blockId);
              if (block) selectBlock(block.id);
            }}
          />
        </main>
      </div>
    </div>
  );
}
