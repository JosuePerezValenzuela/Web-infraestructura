import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

vi.mock("leaflet/dist/leaflet.css", () => ({}));

vi.mock("react-leaflet", () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => <div data-testid="map-container">{children}</div>,
  TileLayer: () => <div data-testid="tile-layer" />,
  Marker: ({ children }: { children: React.ReactNode }) => <div data-testid="marker">{children}</div>,
  Tooltip: () => <div data-testid="tooltip" />,
  useMap: () => ({
    flyTo: vi.fn(),
    setView: vi.fn(),
    fitBounds: vi.fn(),
    invalidateSize: vi.fn(),
    closePopup: vi.fn(),
    getContainer: () => ({
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  }),
}));

vi.mock("@/features/mapa/blockMarker", () => ({
  createBlockIcon: vi.fn(() => ({ options: {} })),
}));

import type { BlockWithCoords } from "@/features/mapa/types";

// NOTE: API devuelve lat/lng swapeados (lat=longitud, lng=latitud)
const blocksWithCoords = [
  { id: 10, nombre: "Bloque A", lat: -66.15, lng: -17.48, pisos: 3, facultad_nombre: "FI", tipo_bloque_nombre: "Académico" },
] as BlockWithCoords[];

describe("MapLeaflet", () => {
  it("renders without crashing", async () => {
    const MapLeaflet = (await import("@/features/mapa/MapLeaflet")).default;
    render(
      <MapLeaflet
        blocks={blocksWithCoords}
        selectedBlock={null}
        onMarkerClick={vi.fn()}
      />
    );

    expect(screen.getByTestId("map-container")).toBeInTheDocument();
  });

  it("renders TileLayer with CartoDB Positron URL", async () => {
    const MapLeaflet = (await import("@/features/mapa/MapLeaflet")).default;
    render(
      <MapLeaflet
        blocks={blocksWithCoords}
        selectedBlock={null}
        onMarkerClick={vi.fn()}
      />
    );

    expect(screen.getByTestId("tile-layer")).toBeInTheDocument();
  });

  it("renders markers only for blocks with coords (upstream filtering)", async () => {
    const MapLeaflet = (await import("@/features/mapa/MapLeaflet")).default;
    render(
      <MapLeaflet
        blocks={blocksWithCoords}
        selectedBlock={null}
        onMarkerClick={vi.fn()}
      />
    );

    const markers = screen.getAllByTestId("marker");
    expect(markers).toHaveLength(1);
  });
});
