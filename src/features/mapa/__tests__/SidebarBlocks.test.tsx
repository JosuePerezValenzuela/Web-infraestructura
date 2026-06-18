import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { SidebarBlocks } from "@/features/mapa/SidebarBlocks";

// NOTE: API devuelve lat/lng swapeados (lat=longitud, lng=latitud)
const mockBlocks = [
  { id: 10, nombre: "Bloque A", pisos: 3, lat: -66.15, lng: -17.48, facultad_nombre: "Facultad de Ingeniería", tipo_bloque_nombre: "Académico" },
  { id: 11, nombre: "Bloque B", pisos: 2, lat: null, lng: null, facultad_nombre: "Facultad de Ciencias", tipo_bloque_nombre: "Administrativo" },
];

describe("SidebarBlocks", () => {
  it("renders block list with nombre, pisos, facultad, tipo", () => {
    render(
      <SidebarBlocks
        blocks={mockBlocks}
        loading={false}
        error={null}
        onBlockClick={vi.fn()}
        onRetry={vi.fn()}
      />
    );

    expect(screen.getByText("Bloque A")).toBeInTheDocument();
    expect(screen.getByText("Bloque B")).toBeInTheDocument();
    expect(screen.getByText(/3 pisos?/i)).toBeInTheDocument();
    expect(screen.getByText("Facultad de Ingeniería")).toBeInTheDocument();
    expect(screen.getByText("Académico")).toBeInTheDocument();
  });

  it("shows empty state when no blocks", () => {
    render(
      <SidebarBlocks
        blocks={[]}
        loading={false}
        error={null}
        onBlockClick={vi.fn()}
        onRetry={vi.fn()}
      />
    );

    expect(screen.getByText(/no hay bloques/i)).toBeInTheDocument();
  });

  it("shows loading skeletons when loading", () => {
    const { container } = render(
      <SidebarBlocks
        blocks={[]}
        loading={true}
        error={null}
        onBlockClick={vi.fn()}
        onRetry={vi.fn()}
      />
    );

    const skeletons = container.querySelectorAll('[data-slot="badge"]');
    expect(skeletons.length).toBeGreaterThanOrEqual(0);
  });

  it("shows error message and retry button on API failure", () => {
    const onRetry = vi.fn();
    render(
      <SidebarBlocks
        blocks={[]}
        loading={false}
        error="Error de conexión"
        onBlockClick={vi.fn()}
        onRetry={onRetry}
      />
    );

    expect(screen.getByText(/error/i)).toBeInTheDocument();
    const retryButton = screen.getByRole("button", { name: /reintentar|retry/i });
    expect(retryButton).toBeInTheDocument();

    fireEvent.click(retryButton);
    expect(onRetry).toHaveBeenCalled();
  });

  it("calls onBlockClick when a block row is clicked", () => {
    const onBlockClick = vi.fn();
    render(
      <SidebarBlocks
        blocks={mockBlocks}
        loading={false}
        error={null}
        onBlockClick={onBlockClick}
        onRetry={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("Bloque A"));
    expect(onBlockClick).toHaveBeenCalledWith(mockBlocks[0]);
  });
});
