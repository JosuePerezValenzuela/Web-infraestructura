"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";
import type { MapaCampus, MapaBlock, MapaEnvironment, BlockWithCoords } from "@/features/mapa/types";

type PaginatedResponse<T> = {
  items: T[];
  meta: { total: number; page: number; take: number; hasNextPage?: boolean; hasPreviousPage?: boolean };
};

export function useMapaData() {
  const [campuses, setCampuses] = useState<MapaCampus[]>([]);
  const [selectedCampusId, setSelectedCampusId] = useState<number | null>(null);
  const [blocks, setBlocks] = useState<MapaBlock[]>([]);
  const [blocksLoading, setBlocksLoading] = useState(false);
  const [selectedBlockId, setSelectedBlockId] = useState<number | null>(null);
  const [aulas, setAulas] = useState<MapaEnvironment[]>([]);
  const [otrosAmbientes, setOtrosAmbientes] = useState<MapaEnvironment[]>([]);
  const [envsLoading, setEnvsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchedRef = useRef(false);

  const blocksWithCoords = useMemo((): BlockWithCoords[] => {
    return (blocks ?? [])
      .filter(
        (b): b is MapaBlock & { lat: number; lng: number } =>
          b.lat !== null && b.lng !== null
      )
      .map((b) => ({
        ...b,
        lat: b.lng,  // API devuelve lat con valor de longitud, lng con valor de latitud
        lng: b.lat,
      }));
  }, [blocks]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<PaginatedResponse<MapaCampus>>("/campus?activo=true");
      const items = data.items ?? [];
      setCampuses(items);
      if (items.length > 0) {
        setSelectedCampusId(items[0].id);
      }
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "message" in err
          ? (err as { message: string }).message
          : "Error desconocido";
      setError(message);
      notify.error({
        title: "No se pudieron cargar los datos",
        description: message,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      fetchData();
    }
  }, [fetchData]);

  const selectCampus = useCallback((campusId: number) => {
    setSelectedCampusId(campusId);
    setSelectedBlockId(null);
    setAulas([]);
    setOtrosAmbientes([]);
  }, []);

  const fetchBlocks = useCallback(async (campusId: number) => {
    setBlocksLoading(true);
    try {
      const data = await apiFetch<PaginatedResponse<MapaBlock>>(
        `/bloques?page=1&limit=1000&campusId=${campusId}&activo=true&orderBy=nombre&orderDir=asc`
      );
      setBlocks(data.items ?? []);
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "message" in err
          ? (err as { message: string }).message
          : "Error desconocido";
      setError(message);
      notify.error({
        title: "No se pudieron cargar los bloques",
        description: message,
      });
    } finally {
      setBlocksLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedCampusId !== null) {
      fetchBlocks(selectedCampusId);
    }
  }, [selectedCampusId, fetchBlocks]);

  const selectBlock = useCallback(async (blockId: number) => {
    setSelectedBlockId(blockId);
    setEnvsLoading(true);
    try {
      const [aulasRes, otrosRes] = await Promise.all([
        apiFetch<PaginatedResponse<MapaEnvironment>>(
          `/ambientes?page=1&limit=1000&bloqueId=${blockId}&activo=true&orderBy=nombre&orderDir=asc&clases=true`
        ),
        apiFetch<PaginatedResponse<MapaEnvironment>>(
          `/ambientes?page=1&limit=1000&bloqueId=${blockId}&activo=true&orderBy=nombre&orderDir=asc&clases=false`
        ),
      ]);
      setAulas(aulasRes.items ?? []);
      setOtrosAmbientes(otrosRes.items ?? []);
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "message" in err
          ? (err as { message: string }).message
          : "Error desconocido";
      notify.error({
        title: "No se pudieron cargar los ambientes",
        description: message,
      });
    } finally {
      setEnvsLoading(false);
    }
  }, []);

  const clearBlockSelection = useCallback(() => {
    setSelectedBlockId(null);
    setAulas([]);
    setOtrosAmbientes([]);
  }, []);

  return {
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
    retry: fetchData,
  };
}
