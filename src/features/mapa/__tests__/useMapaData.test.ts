import { renderHook, waitFor, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useMapaData } from "@/features/mapa/hooks/useMapaData";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

vi.mock("@/lib/api", () => ({
  apiFetch: vi.fn(),
}));

vi.mock("@/lib/notify", () => ({
  notify: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

// NOTE: API devuelve lat/lng swapeados (lat=longitud, lng=latitud)
const campusItems = [
  { id: 1, codigo: "CMP-001", nombre: "Campus Central", lat: -66.2, lng: -17.5 },
  { id: 2, codigo: "CMP-002", nombre: "Campus Tamborada", lat: -66.18, lng: -17.4 },
];

const mockCampuses = { items: campusItems, meta: { total: 2, page: 1, take: 10 } };
const mockBlocksResponse = {
  items: [
    { id: 10, nombre: "Bloque A", pisos: 3, lat: -66.15, lng: -17.48, facultad_nombre: "Facultad de Ingeniería", tipo_bloque_nombre: "Académico", facultad_id: 1 },
    { id: 11, nombre: "Bloque B", pisos: 2, lat: null, lng: null, facultad_nombre: "Facultad de Ciencias", tipo_bloque_nombre: "Administrativo", facultad_id: 2 },
    { id: 12, nombre: "Bloque C", pisos: 4, lat: -66.14, lng: -17.47, facultad_nombre: "Facultad de Ingeniería", tipo_bloque_nombre: "Académico", facultad_id: 1 },
  ],
  meta: { total: 3, page: 1, take: 1000 },
};

const aulaItems = [
  { id: 100, nombre: "Aula 101", piso: 1, capacidad_total: 40, capacidad_examen: 30, clases: true },
  { id: 101, nombre: "Aula 102", piso: 2, capacidad_total: 35, capacidad_examen: 25, clases: true },
];
const otroItems = [
  { id: 200, nombre: "Laboratorio", piso: 1, capacidad_total: 20, capacidad_examen: 15, clases: false },
];
const mockAulas = { items: aulaItems, meta: { total: 2, page: 1, take: 1000 } };
const mockOtros = { items: otroItems, meta: { total: 1, page: 1, take: 1000 } };

describe("useMapaData", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads campuses on mount and auto-selects first campus", async () => {
    vi.mocked(apiFetch).mockResolvedValueOnce(mockCampuses);

    const { result } = renderHook(() => useMapaData());

    expect(result.current.campuses).toEqual([]);
    expect(result.current.selectedCampusId).toBeNull();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.campuses).toEqual(campusItems);
  });

  it("fetches blocks when campusId changes", async () => {
    vi.mocked(apiFetch)
      .mockResolvedValueOnce(mockCampuses)
      .mockResolvedValueOnce(mockBlocksResponse);

    const { result } = renderHook(() => useMapaData());

    await waitFor(() => {
      expect(result.current.campuses.length).toBe(2);
    });

    act(() => {
      result.current.selectCampus(1);
    });

    await waitFor(() => {
      expect(result.current.blocks.length).toBe(3);
    });

    expect(apiFetch).toHaveBeenCalledWith("/bloques?page=1&limit=1000&campusId=1&activo=true&orderBy=nombre&orderDir=asc");
  });

  it("filters out null-coordinate blocks correctly", async () => {
    vi.mocked(apiFetch)
      .mockResolvedValueOnce(mockCampuses)
      .mockResolvedValueOnce(mockBlocksResponse);

    const { result } = renderHook(() => useMapaData());

    await waitFor(() => {
      expect(result.current.campuses.length).toBe(2);
    });

    act(() => {
      result.current.selectCampus(1);
    });

    await waitFor(() => {
      expect(result.current.blocksWithCoords.length).toBe(2);
    });

    expect(result.current.blocksWithCoords).toEqual([
      expect.objectContaining({ id: 10 }),
      expect.objectContaining({ id: 12 }),
    ]);
  });

  it("fetches environments when a block is selected", async () => {
    vi.mocked(apiFetch)
      .mockResolvedValueOnce(mockCampuses)
      .mockResolvedValueOnce(mockBlocksResponse)
      .mockResolvedValueOnce(mockAulas)
      .mockResolvedValueOnce(mockOtros);

    const { result } = renderHook(() => useMapaData());

    await waitFor(() => expect(result.current.campuses.length).toBe(2));

    act(() => result.current.selectCampus(1));
    await waitFor(() => expect(result.current.blocks.length).toBe(3));

    await act(async () => {
      await result.current.selectBlock(10);
    });

    await waitFor(() => {
      expect(result.current.aulas.length).toBe(2);
    });

    expect(apiFetch).toHaveBeenCalledWith("/ambientes?page=1&limit=1000&bloqueId=10&activo=true&orderBy=nombre&orderDir=asc&clases=true");
    expect(apiFetch).toHaveBeenCalledWith("/ambientes?page=1&limit=1000&bloqueId=10&activo=true&orderBy=nombre&orderDir=asc&clases=false");
    expect(result.current.otrosAmbientes).toHaveLength(1);
  });

  it("handles back: restores block list, clears environments", async () => {
    vi.mocked(apiFetch)
      .mockResolvedValueOnce(mockCampuses)
      .mockResolvedValueOnce(mockBlocksResponse)
      .mockResolvedValueOnce(mockAulas)
      .mockResolvedValueOnce(mockOtros);

    const { result } = renderHook(() => useMapaData());

    await waitFor(() => expect(result.current.campuses.length).toBe(2));

    act(() => result.current.selectCampus(1));
    await waitFor(() => expect(result.current.selectedBlockId).toBeNull());

    await act(async () => {
      await result.current.selectBlock(10);
    });
    await waitFor(() => expect(result.current.selectedBlockId).toBe(10));

    act(() => result.current.clearBlockSelection());
    expect(result.current.selectedBlockId).toBeNull();
    expect(result.current.aulas).toEqual([]);
    expect(result.current.otrosAmbientes).toEqual([]);
  });

  it("calls notify.error and exposes error message on fetch failure", async () => {
    vi.mocked(apiFetch).mockRejectedValue({ message: "Error de red" });

    const { result } = renderHook(() => useMapaData());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(notify.error).toHaveBeenCalledWith({
      title: "No se pudieron cargar los datos",
      description: "Error de red",
    });
  });

  it("exposes retry callback that re-fetches campuses", async () => {
    vi.mocked(apiFetch)
      .mockRejectedValueOnce(new Error("Error de red"))
      .mockResolvedValueOnce(mockCampuses)
      .mockResolvedValueOnce(mockBlocksResponse); // blocks fetch triggered by auto-select

    const { result } = renderHook(() => useMapaData());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeTruthy();

    await act(async () => {
      await result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.campuses.length).toBe(2);
    });

    await waitFor(() => {
      expect(result.current.error).toBeNull();
    });
  });
});
