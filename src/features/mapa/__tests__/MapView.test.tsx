import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MapView } from "@/features/mapa/MapView";
import { apiFetch } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  apiFetch: vi.fn(),
}));

vi.mock("@/lib/notify", () => ({
  notify: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

vi.mock("@/features/mapa/MapLeaflet", () => ({
  default: function MockMapLeaflet() {
    return <div data-testid="mock-map">Mapa</div>;
  },
}));

// NOTE: API devuelve lat/lng swapeados (lat=longitud, lng=latitud)
const campusItems = [
  { id: 1, codigo: "CMP-001", nombre: "Campus Central", lat: -66.2, lng: -17.5 },
  { id: 2, codigo: "CMP-002", nombre: "Campus Tamborada", lat: -66.18, lng: -17.4 },
];
const mockCampuses = { items: campusItems, meta: { total: 2, page: 1, take: 10 } };

const blockItems = [
  { id: 10, nombre: "Bloque A", pisos: 3, lat: -66.15, lng: -17.48, facultad_nombre: "Facultad de Ingeniería", tipo_bloque_nombre: "Académico", facultad_id: 1 },
  { id: 11, nombre: "Bloque B", pisos: 2, lat: null, lng: null, facultad_nombre: "Facultad de Ciencias", tipo_bloque_nombre: "Administrativo", facultad_id: 2 },
  { id: 12, nombre: "Bloque C", pisos: 4, lat: -66.14, lng: -17.47, facultad_nombre: "Facultad de Ingeniería", tipo_bloque_nombre: "Académico", facultad_id: 1 },
];
const mockBlocks = { items: blockItems, meta: { total: 3, page: 1, take: 1000 } };

const mockAulas = { items: [{ id: 100, codigo: "A101", nombre: "Aula 101", piso: 1, capacidad: { total: 40, examen: 30 }, tipo_ambiente_nombre: "Aula", bloque_nombre: "Bloque A", clases: true }], meta: { total: 1, page: 1, take: 1000 } };
const mockOtros = { items: [{ id: 200, codigo: "LAB01", nombre: "Lab. Refrigeración", piso: 1, capacidad: { total: 20, examen: 15 }, tipo_ambiente_nombre: "Laboratorio", bloque_nombre: "Bloque A", clases: false }], meta: { total: 1, page: 1, take: 1000 } };

describe("MapView state machine", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders CampusChips and loads campuses on mount (IDLE → CAMPUS_LOADED)", async () => {
    vi.mocked(apiFetch)
      .mockResolvedValueOnce(mockCampuses)
      .mockResolvedValueOnce(mockBlocks);

    render(<MapView />);

    await waitFor(() => {
      expect(screen.getByText("Campus Central")).toBeInTheDocument();
    });

    expect(screen.getByText("Campus Tamborada")).toBeInTheDocument();
  });

  it("selects first campus automatically on page load", async () => {
    vi.mocked(apiFetch)
      .mockResolvedValueOnce(mockCampuses)
      .mockResolvedValueOnce(mockBlocks);

    render(<MapView />);

    await waitFor(() => {
      expect(screen.getByText("Bloque A")).toBeInTheDocument();
    });

    expect(apiFetch).toHaveBeenCalledWith("/bloques?page=1&limit=1000&campusId=1&activo=true&orderBy=nombre&orderDir=asc");
  });

  it("shows block list after campus selection (CAMPUS_LOADED state)", async () => {
    vi.mocked(apiFetch)
      .mockResolvedValueOnce(mockCampuses)
      .mockResolvedValueOnce(mockBlocks);

    render(<MapView />);

    await waitFor(() => {
      expect(screen.getByText("Bloque A")).toBeInTheDocument();
    });

    expect(screen.getByText("Bloque C")).toBeInTheDocument();
  });

  it("shows environment sections when block is clicked (BLOCK_SELECTED state)", async () => {
    vi.mocked(apiFetch)
      .mockResolvedValueOnce(mockCampuses)
      .mockResolvedValueOnce(mockBlocks)
      .mockResolvedValueOnce(mockAulas)
      .mockResolvedValueOnce(mockOtros);

    render(<MapView />);

    await waitFor(() => {
      expect(screen.getByText("Bloque A")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("Bloque A"));

    await waitFor(() => {
      expect(screen.getByText(/aulas.*clases/i)).toBeInTheDocument();
    });

    expect(screen.getByText("Aula 101")).toBeInTheDocument();
  });

  it("returns to block list on back button (BLOCK_SELECTED → CAMPUS_LOADED)", async () => {
    vi.mocked(apiFetch)
      .mockResolvedValueOnce(mockCampuses)
      .mockResolvedValueOnce(mockBlocks)
      .mockResolvedValueOnce(mockAulas)
      .mockResolvedValueOnce(mockOtros);

    render(<MapView />);

    await waitFor(() => {
      expect(screen.getByText("Bloque A")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("Bloque A"));

    await waitFor(() => {
      expect(screen.getByText("Aula 101")).toBeInTheDocument();
    });

    const backButton = screen.getByRole("button", { name: /volver|back|atrás/i });
    fireEvent.click(backButton);

    await waitFor(() => {
      expect(screen.getByText("Bloque A")).toBeInTheDocument();
    });

    expect(screen.queryByText("Aula 101")).not.toBeInTheDocument();
  });
});
